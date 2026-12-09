// The seaplane dock: pins on the globe for the places you've been and the
// places you want to go. The departures board and the passport read the same pins.

import { type Body, HttpError, int, line, type People, type Slot } from './util';

const num = (v: unknown, min: number, max: number) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) throw new HttpError(400, 'Bad request');
  return v;
};
/** an optional day, as YYYY-MM-DD */
const day = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
const kindOf = (v: unknown) => (v === 'been' ? 'been' : 'want');

export class Travel {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get() {
    return this.state();
  }

  post(path: string, me: Slot, body: Body) {
    switch (path) {
      case '/add': {
        if (Number(this.sql.exec(`SELECT COUNT(*) AS n FROM pins`).one().n) >= 400) throw new HttpError(400, 'The globe is full of pins');
        const kind = kindOf(body.kind);
        const cc = typeof body.cc === 'string' && /^[A-Z]{2}$/.test(body.cc) ? body.cc : null;
        this.sql.exec(
          `INSERT INTO pins (name, cc, lat, lon, kind, added_by, created, went_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          line(body.name, 40, 'a place'), cc, num(body.lat, -90, 90), num(body.lon, -180, 180), kind, me, Date.now(),
          kind === 'been' ? Date.now() : null,
        );
        break;
      }
      case '/update': {
        const id = int(body.id);
        const row = this.sql.exec(`SELECT kind FROM pins WHERE id = ?`, id).toArray()[0];
        if (!row) throw new HttpError(404, 'That pin is gone');
        if ('kind' in body) {
          const kind = kindOf(body.kind);
          // a plan's date doesn't carry over: "when" now means when you went
          if (kind !== row.kind) this.sql.exec(`UPDATE pins SET kind = ?, went_at = ?, day = NULL WHERE id = ?`, kind, kind === 'been' ? Date.now() : null, id);
        }
        if ('day' in body) this.sql.exec(`UPDATE pins SET day = ? WHERE id = ?`, day(body.day), id);
        if ('note' in body) {
          const note = typeof body.note === 'string' && body.note.trim() ? line(body.note, 140, 'note') : null;
          this.sql.exec(`UPDATE pins SET note = ? WHERE id = ?`, note, id);
        }
        break;
      }
      case '/remove':
        this.sql.exec(`DELETE FROM pins WHERE id = ?`, int(body.id));
        break;
      default:
        throw new HttpError(404, 'Not found');
    }
    return this.state();
  }

  private state() {
    const pins = this.sql
      .exec(`SELECT * FROM pins ORDER BY id`)
      .toArray()
      .map((r) => ({
        id: Number(r.id),
        name: r.name as string,
        cc: (r.cc as string | null) ?? null,
        lat: Number(r.lat),
        lon: Number(r.lon),
        kind: r.kind as 'been' | 'want',
        note: (r.note as string | null) ?? null,
        day: (r.day as string | null) ?? null,
        addedBy: r.added_by as Slot,
        created: Number(r.created),
        went: r.went_at == null ? null : Number(r.went_at),
      }));
    return { people: this.people(), pins };
  }
}
