// The cinema: a shared list of movies to watch, and what you thought of the
// ones you've seen.

import { type Body, HttpError, int, line, type People, type Row, type Slot } from './util';

export class Movies {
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
        const note = typeof body.note === 'string' && body.note.trim() ? line(body.note, 160, 'the note') : null;
        this.sql.exec(
          `INSERT INTO movies (title, note, added_by, created) VALUES (?, ?, ?, ?)`,
          line(body.title, 120, 'the movie'), note, me, Date.now(),
        );
        break;
      }
      case '/remove':
        this.sql.exec(`DELETE FROM movies WHERE id = ?`, int(body.id));
        break;
      case '/watched':
        this.sql.exec(`UPDATE movies SET watched_at = ? WHERE id = ?`, body.on === false ? null : Date.now(), int(body.id));
        break;
      case '/rate': {
        const rating = int(body.rating);
        if (rating < 1 || rating > 5) throw new HttpError(400, 'Pick 1 to 5 hearts');
        const review = typeof body.review === 'string' && body.review.trim() ? line(body.review, 200, 'your thoughts') : null;
        this.sql.exec(
          `UPDATE movies SET ${me}_rating = ?, ${me}_review = COALESCE(?, ${me}_review), watched_at = COALESCE(watched_at, ?) WHERE id = ?`,
          rating, review, Date.now(), int(body.id),
        );
        break;
      }
      default:
        throw new HttpError(404, 'Not found');
    }
    return this.state();
  }

  private state() {
    const view = (r: Row) => ({
      id: Number(r.id),
      title: r.title as string,
      note: (r.note as string | null) ?? null,
      addedBy: r.added_by as Slot,
      created: Number(r.created),
      watched: r.watched_at == null ? null : Number(r.watched_at),
      rating: { a: (r.a_rating as number | null) ?? null, b: (r.b_rating as number | null) ?? null },
      review: { a: (r.a_review as string | null) ?? null, b: (r.b_review as string | null) ?? null },
    });
    const all = this.sql.exec(`SELECT * FROM movies ORDER BY id DESC`).toArray().map(view);
    return {
      people: this.people(),
      list: all.filter((m) => m.watched == null),
      watched: all.filter((m) => m.watched != null).sort((x, y) => y.watched! - x.watched!),
    };
  }
}
