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
        this.sql.exec(
          `INSERT INTO dreams (text, kind, added_by, created) VALUES (?, ?, ?, ?)`,
          line(body.text, 160, 'your dream'), kind, me, Date.now(),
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

  private state() {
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
      }));
    return { people: this.people(), dreams };
  }
}
