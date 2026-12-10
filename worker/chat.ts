// A little chat for the two of you, and who's in the app right now.
// Each open app says "I'm here" every few seconds; someone counts as here
// while their last hello is fresh. Old messages beyond the newest few hundred go.

import type { Look } from '../src/shared/avatar';
import { type Body, HttpError, other, type People, type Slot, text } from './util';

/** a hello this recent means you're in the app */
export const HERE_MS = 40_000;
const KEEP = 500;

export class Chat {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
    private looks: () => Partial<Record<Slot, Look | null>>,
  ) {}

  private val(key: string) {
    return (this.sql.exec(`SELECT value FROM meta WHERE key = ?`, key).toArray()[0]?.value as string | undefined) ?? null;
  }
  private set(key: string, value: string) {
    this.sql.exec(`INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)`, key, value);
  }

  /** remember that this one is in the app now */
  hello(me: Slot) {
    this.set(`here:${me}`, String(Date.now()));
  }
  /** is this one in the app right now? */
  here(s: Slot) {
    return Date.now() - Number(this.val(`here:${s}`) ?? 0) < HERE_MS;
  }

  /** the little status every open app asks for: is the other one here, and anything unread */
  status(me: Slot) {
    this.hello(me);
    const them = other(me);
    const read = Number(this.val(`chat-read:${me}`) ?? 0);
    const unread = Number(this.sql.exec(`SELECT COUNT(*) AS n FROM chat WHERE slot = ? AND id > ?`, them, read).toArray()[0]?.n ?? 0);
    const last = this.sql.exec(`SELECT id, text FROM chat WHERE slot = ? ORDER BY id DESC LIMIT 1`, them).toArray()[0];
    return {
      people: this.people(),
      looks: this.looks(),
      here: this.here(them),
      seen: Number(this.val(`here:${them}`) ?? 0) || null,
      unread,
      last: last ? { id: Number(last.id), text: String(last.text).slice(0, 80) } : null,
    };
  }

  get(me: Slot, after: number) {
    const rows = after > 0
      ? this.sql.exec(`SELECT id, slot, text, at FROM chat WHERE id > ? ORDER BY id LIMIT 200`, after).toArray()
      : this.sql.exec(`SELECT * FROM (SELECT id, slot, text, at FROM chat ORDER BY id DESC LIMIT 80) ORDER BY id`).toArray();
    const messages = rows.map((r) => ({ id: Number(r.id), by: r.slot as Slot, text: String(r.text), at: Number(r.at) }));
    // what you've opened counts as read
    const top = Number(this.sql.exec(`SELECT MAX(id) AS n FROM chat`).toArray()[0]?.n ?? 0);
    this.set(`chat-read:${me}`, String(top));
    return {
      ...this.status(me),
      unread: 0,
      messages,
      theirRead: Number(this.val(`chat-read:${other(me)}`) ?? 0),
    };
  }

  post(path: string, me: Slot, body: Body) {
    if (path !== '/send') throw new HttpError(404, 'Not found');
    const t = text(body.text, 1000, 'a message');
    this.sql.exec(`INSERT INTO chat (slot, text, at) VALUES (?, ?, ?)`, me, t, Date.now());
    this.sql.exec(`DELETE FROM chat WHERE id NOT IN (SELECT id FROM chat ORDER BY id DESC LIMIT ${KEEP})`);
    return this.get(me, Math.max(0, Math.floor(Number(body.after) || 0)));
  }
}
