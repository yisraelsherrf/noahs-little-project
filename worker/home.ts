// The beach house's newer corners: the time-capsule bottle (notes sealed
// until a day you choose), the kitchen's recipes to try, the photo wall
// upstairs, and the little dog who lives there.

import { dayNumber } from '../src/shared/stories';
import { type Body, HttpError, int, isRealDay, line, type People, type Slot, text } from './util';

const MAX_PHOTO = 900_000;
const MAX_PHOTOS = 300;

export class Home {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get(me: Slot, day: string) {
    return this.state(me, day);
  }

  post(path: string, me: Slot, body: Body, day: string) {
    switch (path) {
      // ---------- the bottle ----------
      case '/capsule': {
        const title = line(body.title, 60, 'a name for the bottle');
        const openOn = String(body.openOn ?? '');
        if (!isRealDay(openOn)) throw new HttpError(400, 'Pick a day to open it');
        if (dayNumber(openOn) <= dayNumber(day)) throw new HttpError(400, 'Pick a day after today');
        if (dayNumber(openOn) > dayNumber(day) + 366 * 30) throw new HttpError(400, "That's very far away!");
        if (Number(this.sql.exec(`SELECT COUNT(*) n FROM capsules`).one().n) >= 40) throw new HttpError(400, 'The shelf is full of bottles!');
        this.sql.exec(`INSERT INTO capsules (title, open_on, created_by, created) VALUES (?, ?, ?, ?)`, title, openOn, me, Date.now());
        break;
      }
      case '/capsule-note': {
        const c = this.capsule(int(body.id));
        if (c.opened_at != null || dayNumber(day) >= dayNumber(String(c.open_on))) throw new HttpError(400, 'This bottle is already open');
        const n = Number(this.sql.exec(`SELECT COUNT(*) n FROM capsule_notes WHERE capsule_id = ?`, c.id).one().n);
        if (n >= 60) throw new HttpError(400, 'This bottle is full!');
        this.sql.exec(
          `INSERT INTO capsule_notes (capsule_id, from_slot, text, created) VALUES (?, ?, ?, ?)`,
          c.id, me, text(body.text, 1200, 'your note'), Date.now(),
        );
        break;
      }
      case '/capsule-open': {
        const c = this.capsule(int(body.id));
        if (dayNumber(day) < dayNumber(String(c.open_on))) throw new HttpError(400, "It's not time yet!");
        if (c.opened_at == null) this.sql.exec(`UPDATE capsules SET opened_at = ? WHERE id = ?`, Date.now(), c.id);
        break;
      }
      case '/capsule-remove': {
        const c = this.capsule(int(body.id));
        this.sql.exec(`DELETE FROM capsule_notes WHERE capsule_id = ?`, c.id);
        this.sql.exec(`DELETE FROM capsules WHERE id = ?`, c.id);
        break;
      }
      // ---------- the kitchen ----------
      case '/recipe': {
        if (Number(this.sql.exec(`SELECT COUNT(*) n FROM recipes`).one().n) >= 300) throw new HttpError(400, 'The cookbook is full!');
        const name = line(body.name, 80, 'what to cook');
        let link: string | null = null;
        if (typeof body.link === 'string' && body.link.trim()) {
          const raw = body.link.trim();
          try {
            const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
            if (u.protocol !== 'https:' && u.protocol !== 'http:') throw 0;
            link = u.href.slice(0, 500);
          } catch {
            throw new HttpError(400, "That link doesn't look right");
          }
        }
        this.sql.exec(`INSERT INTO recipes (name, link, added_by, created) VALUES (?, ?, ?, ?)`, name, link, me, Date.now());
        break;
      }
      case '/recipe-made':
        this.sql.exec(`UPDATE recipes SET made_at = ? WHERE id = ?`, body.on === false ? null : Date.now(), int(body.id));
        if (body.on === false) this.sql.exec(`UPDATE recipes SET a_rating = NULL, b_rating = NULL WHERE id = ?`, int(body.id));
        break;
      case '/recipe-rate': {
        const stars = int(body.stars);
        if (stars < 1 || stars > 5) throw new HttpError(400, 'Bad request');
        this.sql.exec(`UPDATE recipes SET ${me}_rating = ? WHERE id = ? AND made_at IS NOT NULL`, stars, int(body.id));
        break;
      }
      case '/recipe-remove':
        this.sql.exec(`DELETE FROM recipes WHERE id = ?`, int(body.id));
        break;
      // ---------- the photo wall ----------
      case '/photo-caption':
        this.sql.exec(
          `UPDATE photos SET caption = ? WHERE key = ?`,
          typeof body.caption === 'string' && body.caption.trim() ? line(body.caption, 80, 'the caption') : null, String(body.key),
        );
        break;
      case '/photo-remove':
        this.sql.exec(`DELETE FROM photos WHERE key = ?`, String(body.key));
        break;
      // ---------- the dog ----------
      case '/pup-name':
        this.set('pup.name', line(body.name, 20, 'a name'));
        break;
      case '/pup-pet': {
        const n = Math.max(1, Math.min(50, int(body.n ?? 1)));
        this.set('pup.pets', String(Number(this.val('pup.pets') ?? 0) + n));
        break;
      }
      case '/pup-treat':
        if (this.val(`pup.treat.${me}`) === day) throw new HttpError(400, 'One treat a day each. Those eyes are lying to you!');
        this.set(`pup.treat.${me}`, day);
        this.set('pup.treats', String(Number(this.val('pup.treats') ?? 0) + 1));
        break;
      default:
        throw new HttpError(404, 'Not found');
    }
    return this.state(me, day);
  }

  // ---------- photos travel as pictures, not as text ----------

  async addPhoto(me: Slot, req: Request, url: URL, day: string) {
    const type = req.headers.get('content-type') ?? '';
    if (type !== 'image/jpeg' && type !== 'image/webp') throw new HttpError(400, 'That picture could not be read');
    // too big to take: say so before reading it all
    if (Number(req.headers.get('content-length') ?? 0) > MAX_PHOTO) throw new HttpError(413, 'That picture is too big');
    const data = await req.arrayBuffer();
    if (!data.byteLength) throw new HttpError(400, 'That picture could not be read');
    if (data.byteLength > MAX_PHOTO) throw new HttpError(413, 'That picture is too big');
    if (Number(this.sql.exec(`SELECT COUNT(*) n FROM photos`).one().n) >= MAX_PHOTOS) throw new HttpError(400, 'The wall is full! Take one down first.');
    // the caption rides in a header, so it never shows up in a web address (or the logs that keep them)
    const sent = req.headers.get('x-caption');
    let cap = url.searchParams.get('caption')?.trim();
    if (sent) {
      try {
        cap = decodeURIComponent(sent).trim();
      } catch {
        throw new HttpError(400, 'That caption could not be read');
      }
    }
    const when = url.searchParams.get('day') ?? '';
    const key = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
    this.sql.exec(
      `INSERT INTO photos (key, caption, day, added_by, created, type, data) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      key, cap ? line(cap, 80, 'the caption') : null, isRealDay(when) ? when : null, me, Date.now(), type, data,
    );
    return this.state(me, day);
  }

  photo(key: string) {
    const r = this.sql.exec(`SELECT type, data FROM photos WHERE key = ?`, key).toArray()[0];
    if (!r) throw new HttpError(404, 'Not found');
    return new Response(r.data as ArrayBuffer, {
      headers: { 'content-type': r.type as string, 'cache-control': 'private, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' },
    });
  }

  // ---------- bottles that are ready, for a notification ----------

  /** bottles whose day has come and nobody has been told yet; marks them told */
  due(today: string) {
    const rows = this.sql
      .exec(`SELECT id, title FROM capsules WHERE open_on <= ? AND told_at IS NULL AND opened_at IS NULL`, today)
      .toArray() as { id: number; title: string }[];
    if (rows.length) this.sql.exec(`UPDATE capsules SET told_at = ? WHERE open_on <= ? AND told_at IS NULL`, Date.now(), today);
    return rows;
  }
  /** the next day a sealed bottle opens */
  nextDue() {
    const r = this.sql.exec(`SELECT MIN(open_on) d FROM capsules WHERE told_at IS NULL AND opened_at IS NULL`).one();
    return (r.d as string | null) ?? null;
  }
  /** bottles ready to open that nobody has opened */
  ready(day: string) {
    return Number(this.sql.exec(`SELECT COUNT(*) n FROM capsules WHERE open_on <= ? AND opened_at IS NULL`, day).one().n);
  }

  // ---------- helpers ----------

  private capsule(id: number) {
    const c = this.sql.exec(`SELECT * FROM capsules WHERE id = ?`, id).toArray()[0];
    if (!c) throw new HttpError(404, 'That bottle floated away');
    return c;
  }
  /** what the two of you called the dog */
  pupName() {
    return this.val('pup.name');
  }

  private val(key: string) {
    const r = this.sql.exec(`SELECT value FROM meta WHERE key = ?`, key).toArray()[0];
    return r ? (r.value as string) : null;
  }
  private set(key: string, value: string) {
    this.sql.exec(`INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)`, key, value);
  }

  private state(me: Slot, day: string) {
    const notes = this.sql.exec(`SELECT * FROM capsule_notes ORDER BY id`).toArray();
    const capsules = this.sql
      .exec(`SELECT * FROM capsules ORDER BY open_on, id`)
      .toArray()
      .map((c) => {
        const mine = notes.filter((n) => n.capsule_id === c.id);
        const open = c.opened_at != null;
        return {
          id: Number(c.id),
          title: c.title as string,
          openOn: c.open_on as string,
          createdBy: c.created_by as Slot,
          created: Number(c.created),
          /** its day has come */
          ready: dayNumber(day) >= dayNumber(c.open_on as string),
          opened: open ? Number(c.opened_at) : null,
          counts: { a: mine.filter((n) => n.from_slot === 'a').length, b: mine.filter((n) => n.from_slot === 'b').length },
          // what's inside stays inside until it is opened
          notes: open ? mine.map((n) => ({ id: Number(n.id), from: n.from_slot as Slot, text: n.text as string, created: Number(n.created) })) : null,
        };
      });
    const recipes = this.sql
      .exec(`SELECT * FROM recipes ORDER BY id DESC`)
      .toArray()
      .map((r) => ({
        id: Number(r.id),
        name: r.name as string,
        link: (r.link as string | null) ?? null,
        addedBy: r.added_by as Slot,
        created: Number(r.created),
        made: r.made_at == null ? null : Number(r.made_at),
        stars: { a: r.a_rating == null ? null : Number(r.a_rating), b: r.b_rating == null ? null : Number(r.b_rating) },
      }));
    const photos = this.sql
      .exec(`SELECT key, caption, day, added_by, created FROM photos ORDER BY COALESCE(day, '') DESC, id DESC`)
      .toArray()
      .map((p) => ({
        key: p.key as string,
        caption: (p.caption as string | null) ?? null,
        day: (p.day as string | null) ?? null,
        addedBy: p.added_by as Slot,
        created: Number(p.created),
      }));
    const pup = {
      name: this.val('pup.name'),
      pets: Number(this.val('pup.pets') ?? 0),
      treats: Number(this.val('pup.treats') ?? 0),
      treated: { a: this.val('pup.treat.a') === day, b: this.val('pup.treat.b') === day },
    };
    return { people: this.people(), day, capsules, recipes, photos, pup };
  }
}
