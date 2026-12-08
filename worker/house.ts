// The beach house: the date jar (your own ideas, and the dates you've done)
// and the love tray (little notes for each other).

import { type Body, HttpError, int, line, other, type People, type Slot, text } from './util';

export class House {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get(me: Slot) {
    return this.state(me);
  }

  post(path: string, me: Slot, body: Body) {
    switch (path) {
      case '/idea':
        this.sql.exec(
          `INSERT INTO jar_ideas (text, added_by, created) VALUES (?, ?, ?)`,
          line(body.text, 120, 'your idea'), me, Date.now(),
        );
        break;
      case '/idea-remove':
        this.sql.exec(`DELETE FROM jar_ideas WHERE id = ?`, int(body.id));
        break;
      case '/done':
        this.sql.exec(`INSERT INTO jar_done (text, by, at) VALUES (?, ?, ?)`, line(body.text, 120, 'the date'), me, Date.now());
        break;
      case '/undone':
        this.sql.exec(`DELETE FROM jar_done WHERE id = ?`, int(body.id));
        break;
      case '/note':
        this.sql.exec(
          `INSERT INTO tray_notes (from_slot, text, created) VALUES (?, ?, ?)`,
          me, text(body.text, 600, 'a note'), Date.now(),
        );
        break;
      case '/seen':
        // you've looked at the tray: the other's notes are read
        this.sql.exec(`UPDATE tray_notes SET seen_at = ? WHERE from_slot = ? AND seen_at IS NULL`, Date.now(), other(me));
        break;
      case '/import':
        this.import(me, body);
        break;
      default:
        throw new HttpError(404, 'Not found');
    }
    return this.state(me);
  }

  /** bring over what was saved on one phone before the house had shared saving */
  private import(me: Slot, body: Body) {
    const ideas = Array.isArray(body.ideas) ? body.ideas.slice(0, 100) : [];
    const notes = Array.isArray(body.notes) ? body.notes.slice(0, 200) : [];
    for (const i of ideas) {
      if (typeof i !== 'string' || !i.trim()) continue;
      const t = i.trim().slice(0, 120);
      const dup = this.sql.exec(`SELECT 1 FROM jar_ideas WHERE text = ?`, t).toArray()[0];
      if (!dup) this.sql.exec(`INSERT INTO jar_ideas (text, added_by, created) VALUES (?, ?, ?)`, t, me, Date.now());
    }
    for (const n of notes) {
      if (!n || typeof n !== 'object') continue;
      const t = typeof n.text === 'string' ? n.text.trim().slice(0, 600) : '';
      const at = Number(n.at) || Date.now();
      if (!t) continue;
      const dup = this.sql.exec(`SELECT 1 FROM tray_notes WHERE text = ? AND created = ?`, t, at).toArray()[0];
      if (!dup) this.sql.exec(`INSERT INTO tray_notes (from_slot, text, created) VALUES (?, ?, ?)`, me, t, at);
    }
  }

  /** notes from the other one you haven't seen yet */
  unseen(me: Slot) {
    return Number(
      this.sql.exec(`SELECT COUNT(*) AS n FROM tray_notes WHERE from_slot = ? AND seen_at IS NULL`, other(me)).one().n,
    );
  }

  private state(me: Slot) {
    const ideas = this.sql
      .exec(`SELECT * FROM jar_ideas ORDER BY id DESC`)
      .toArray()
      .map((r) => ({ id: Number(r.id), text: r.text as string, addedBy: r.added_by as Slot }));
    const done = this.sql
      .exec(`SELECT * FROM jar_done ORDER BY id DESC LIMIT 100`)
      .toArray()
      .map((r) => ({ id: Number(r.id), text: r.text as string, by: r.by as Slot, at: Number(r.at) }));
    const notes = this.sql
      .exec(`SELECT * FROM tray_notes ORDER BY created DESC LIMIT 150`)
      .toArray()
      .map((r) => ({
        id: Number(r.id),
        from: r.from_slot as Slot,
        text: r.text as string,
        created: Number(r.created),
        seen: r.seen_at != null,
      }));
    return { people: this.people(), ideas, done, notes, unseen: this.unseen(me) };
  }
}
