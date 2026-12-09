// Notifications to your phones (Web Push), for "thinking of you" and other
// little nudges. Each phone that says yes gives us a private address to send
// to; Apple (or Google) delivers the message. The message is encrypted so only
// that phone can read it, and the keys that prove the message comes from this
// app are made here the first time and kept in the private database.
//
// Standards: RFC 8291 (message encryption), RFC 8188 (aes128gcm) and
// RFC 8292 (VAPID, the "this app" signature).

import { type Body, HttpError, type People, type Slot, other } from './util';

const enc = new TextEncoder();

const b64u = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64u = (s: string) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const concat = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) {
    out.set(p, i);
    i += p.length;
  }
  return out;
};

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, bytes: number) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, bytes * 8));
}

export interface PushSub {
  endpoint: string;
  p256dh: string;
  auth: string;
}

/** encrypt one message for one phone (RFC 8291, a single aes128gcm record) */
export async function encryptPayload(sub: PushSub, payload: Uint8Array) {
  const uaPublic = unb64u(sub.p256dh);
  const authSecret = unb64u(sub.auth);
  const local = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])) as CryptoKeyPair;
  const asPublic = new Uint8Array((await crypto.subtle.exportKey('raw', local.publicKey)) as ArrayBuffer);
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey } as unknown as SubtleCryptoDeriveKeyAlgorithm, local.privateKey, 256));
  const ikm = await hkdf(authSecret, shared, concat(enc.encode('WebPush: info\0'), uaPublic, asPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  // the message, then 0x02: "this is the last (and only) record"
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, concat(payload, new Uint8Array([2]))));
  const header = new Uint8Array(16 + 4 + 1 + asPublic.length);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096);
  header[20] = asPublic.length;
  header.set(asPublic, 21);
  return concat(header, cipher);
}

interface Vapid {
  publicKey: string;
  privateJwk: JsonWebKey;
}

/** the signature that tells Apple/Google this message comes from our app (RFC 8292) */
export async function vapidHeader(vapid: Vapid, endpoint: string, subject: string) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const key = await crypto.subtle.importKey('jwk', vapid.privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(`${head}.${body}`));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${vapid.publicKey}`;
}

export interface Note {
  title: string;
  body: string;
  /** which part of the app to open when tapped, e.g. "/?at=lighthouse-inside" */
  url?: string;
  /** notifications with the same tag replace each other instead of piling up */
  tag?: string;
}

export class Push {
  private vapid: Vapid | null = null;

  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  private async keys(): Promise<Vapid> {
    if (this.vapid) return this.vapid;
    const row = this.sql.exec(`SELECT value FROM meta WHERE key = 'vapid'`).toArray()[0];
    if (row) return (this.vapid = JSON.parse(row.value as string));
    const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair;
    const vapid: Vapid = {
      publicKey: b64u((await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer),
      privateJwk: (await crypto.subtle.exportKey('jwk', pair.privateKey)) as JsonWebKey,
    };
    this.sql.exec(`INSERT OR IGNORE INTO meta (key, value) VALUES ('vapid', ?)`, JSON.stringify(vapid));
    // if two phones asked at once, use whichever was saved first
    return (this.vapid = JSON.parse(this.sql.exec(`SELECT value FROM meta WHERE key = 'vapid'`).one().value as string));
  }

  async get(me: Slot) {
    return { key: (await this.keys()).publicKey, ...this.state(me) };
  }

  private state(me: Slot) {
    const count = (s: Slot) => Number(this.sql.exec(`SELECT COUNT(*) AS n FROM push_subs WHERE slot = ?`, s).one().n);
    return { people: this.people(), mine: count(me), theirs: count(other(me)) };
  }

  async post(path: string, me: Slot, body: Body, origin: string) {
    switch (path) {
      case '/subscribe': {
        const s = body.sub as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | undefined;
        const endpoint = typeof s?.endpoint === 'string' ? s.endpoint : '';
        const p256dh = typeof s?.keys?.p256dh === 'string' ? s.keys.p256dh : '';
        const auth = typeof s?.keys?.auth === 'string' ? s.keys.auth : '';
        if (!knownPushHost(endpoint) || endpoint.length > 1000 || !p256dh || !auth || p256dh.length > 200 || auth.length > 100)
          throw new HttpError(400, 'Bad subscription');
        this.sql.exec(
          `INSERT OR REPLACE INTO push_subs (endpoint, slot, p256dh, auth, created) VALUES (?, ?, ?, ?, ?)`,
          endpoint, me, p256dh, auth, Date.now(),
        );
        // a handful of phones and browsers each is plenty: let the oldest go
        this.sql.exec(
          `DELETE FROM push_subs WHERE slot = ? AND endpoint NOT IN (SELECT endpoint FROM push_subs WHERE slot = ? ORDER BY created DESC LIMIT 5)`,
          me, me,
        );
        break;
      }
      case '/unsubscribe':
        if (typeof body.endpoint === 'string') this.sql.exec(`DELETE FROM push_subs WHERE endpoint = ? AND slot = ?`, body.endpoint, me);
        break;
      case '/test':
        // the iPhone adds "from <app name>" under the title by itself, so the title says what happened
        await this.send(me, { title: '💛 Notifications are on', body: "You'll get a little ping whenever something is waiting for you.", tag: 'test' }, origin);
        break;
      default:
        throw new HttpError(404, 'Not found');
    }
    return this.get(me);
  }

  /** send a note to every phone of one person; returns how many phones got it */
  async send(to: Slot, note: Note, origin: string) {
    const subs = this.sql.exec(`SELECT endpoint, p256dh, auth FROM push_subs WHERE slot = ?`, to).toArray() as unknown as PushSub[];
    if (!subs.length) return 0;
    const vapid = await this.keys();
    const payload = enc.encode(JSON.stringify(note));
    const results = await Promise.all(
      subs.map(async (sub) => {
        let body: Uint8Array;
        try {
          body = await encryptPayload(sub, payload);
        } catch (e) {
          // its keys can't be used: it would fail every time, so forget it
          console.warn('push keys unusable', e);
          this.sql.exec(`DELETE FROM push_subs WHERE endpoint = ?`, sub.endpoint);
          return false;
        }
        if (!knownPushHost(sub.endpoint)) return false;
        try {
          const res = await fetch(sub.endpoint, {
            method: 'POST',
            headers: {
              Authorization: await vapidHeader(vapid, sub.endpoint, origin),
              'Content-Encoding': 'aes128gcm',
              'Content-Type': 'application/octet-stream',
              TTL: String(24 * 3600),
              Urgency: 'normal',
              ...(note.tag ? { Topic: note.tag.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32) || 'note' } : {}),
            },
            body,
          });
          // the phone turned notifications off or the app was removed: forget it
          if (res.status === 404 || res.status === 410) this.sql.exec(`DELETE FROM push_subs WHERE endpoint = ?`, sub.endpoint);
          else if (!res.ok) console.warn('push failed', res.status, await res.text().catch(() => ''));
          return res.ok;
        } catch (e) {
          console.warn('push error', e);
          return false;
        }
      }),
    );
    return results.filter(Boolean).length;
  }
}

/** only the phone makers' own push services (Apple, Google, Mozilla, Microsoft) get our notes */
function knownPushHost(endpoint: string) {
  let u: URL;
  try {
    u = new URL(endpoint);
  } catch {
    return false;
  }
  if (u.protocol !== 'https:') return false;
  const h = u.hostname;
  return (
    h === 'push.apple.com' || h.endsWith('.push.apple.com') ||
    h === 'fcm.googleapis.com' || h === 'android.googleapis.com' ||
    h.endsWith('.push.services.mozilla.com') ||
    h.endsWith('.notify.windows.com')
  );
}
