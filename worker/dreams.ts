// The lighthouse: a shared list of dreams, places to go and things to do one day.

import { type Body, HttpError, int, line, type People, type Slot } from './util';

const KINDS = ['place', 'do', 'someday'];

export class Dreams {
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
        const kind = KINDS.includes(String(body.kind)) ? String(body.kind) : 'do';
        const text = line(body.text, 160, 'your dream');
        // the phone picks the star's place (so it can fly there at once); otherwise we find one
        const ok = (v: unknown): v is number => typeof v === 'number' && v >= 0 && v <= 1;
        const at = ok(body.x) && ok(body.y) ? { x: body.x, y: body.y } : this.freeSpot();
        this.sql.exec(
          `INSERT INTO dreams (text, kind, added_by, created, sx, sy) VALUES (?, ?, ?, ?, ?, ?)`,
          text, kind, me, Date.now(), at.x, at.y,
        );
        break;
      }
      case '/done': {
        const note = typeof body.note === 'string' && body.note.trim() ? line(body.note, 200, 'the note') : null;
        this.sql.exec(
          `UPDATE dreams SET done_at = ?, done_note = ? WHERE id = ?`,
          body.on === false ? null : Date.now(), body.on === false ? null : note, int(body.id),
        );
        break;
      }
      case '/remove':
        this.sql.exec(`DELETE FROM dreams WHERE id = ?`, int(body.id));
        break;
      default:
        throw new HttpError(404, 'Not found');
    }
    return this.state();
  }

  /** a place in the sky for a new star, as far from the others as we can find */
  private freeSpot() {
    const taken = this.sql.exec(`SELECT sx, sy FROM dreams WHERE sx IS NOT NULL`).toArray() as { sx: number; sy: number }[];
    let best = { x: 0.5, y: 0.4 };
    let bestGap = -1;
    for (let i = 0; i < 60; i++) {
      const c = { x: 0.06 + Math.random() * 0.88, y: 0.04 + Math.random() * 0.92 };
      // the sky is taller than wide on a phone, so count sideways distance a bit more
      const gap = taken.reduce((m, t) => Math.min(m, Math.hypot((t.sx - c.x) * 0.6, t.sy - c.y)), 9);
      if (gap > bestGap) {
        bestGap = gap;
        best = c;
      }
    }
    return best;
  }

  private state() {
    // dreams from before the sky existed get their place now
    for (const r of this.sql.exec(`SELECT id FROM dreams WHERE sx IS NULL ORDER BY id`).toArray()) {
      const at = this.freeSpot();
      this.sql.exec(`UPDATE dreams SET sx = ?, sy = ? WHERE id = ?`, at.x, at.y, r.id);
    }
    const dreams = this.sql
      .exec(`SELECT * FROM dreams ORDER BY id DESC`)
      .toArray()
      .map((r) => ({
        id: Number(r.id),
        text: r.text as string,
        kind: r.kind as 'place' | 'do' | 'someday',
        addedBy: r.added_by as Slot,
        created: Number(r.created),
        done: r.done_at == null ? null : Number(r.done_at),
        doneNote: (r.done_note as string | null) ?? null,
        x: Number(r.sx),
        y: Number(r.sy),
      }));
    return { people: this.people(), dreams };
  }
}
