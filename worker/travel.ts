// The seaplane dock: pins on the globe for the places you've been and the
// places you want to go. The departures board and the passport read the same pins.

import { type Body, HttpError, int, isRealDay, line, type People, type Slot } from './util';

const num = (v: unknown, min: number, max: number) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) throw new HttpError(400, 'Bad request');
  return v;
};
/** an optional day, as YYYY-MM-DD */
const day = (v: unknown) => (isRealDay(v) ? v : null);
/** been: we went · plan: it's booked (or as good as) · want: someday */
const kindOf = (v: unknown) => (v === 'been' ? 'been' : v === 'plan' ? 'plan' : 'want');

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
          // going to or from "been", the date doesn't carry over ("when" means when you went);
          // a someday place that gets booked keeps its date
          if (kind !== row.kind) {
            const fresh = kind === 'been' || row.kind === 'been';
            this.sql.exec(
              `UPDATE pins SET kind = ?, went_at = ?, day = CASE WHEN ? THEN NULL ELSE day END, rough = CASE WHEN ? THEN NULL ELSE rough END WHERE id = ?`,
              kind, kind === 'been' ? Date.now() : null, fresh ? 1 : 0, kind !== 'plan' ? 1 : 0, id,
            );
          }
        }
        if ('day' in body) this.sql.exec(`UPDATE pins SET day = ? WHERE id = ?`, day(body.day), id);
        if ('rough' in body) {
          const rough = typeof body.rough === 'string' && body.rough.trim() ? line(body.rough, 40, 'when') : null;
          this.sql.exec(`UPDATE pins SET rough = ? WHERE id = ?`, rough, id);
        }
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
        kind: r.kind as 'been' | 'want' | 'plan',
        note: (r.note as string | null) ?? null,
        day: (r.day as string | null) ?? null,
        rough: (r.rough as string | null) ?? null,
        addedBy: r.added_by as Slot,
        created: Number(r.created),
        went: r.went_at == null ? null : Number(r.went_at),
      }));
    return { people: this.people(), pins };
  }
}
