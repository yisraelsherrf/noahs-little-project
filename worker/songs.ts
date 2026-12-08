// The record player's list of your songs, shared by both of you.

import { type Body, HttpError, int, line, type People, type Slot } from './util';

function linkOf(v: unknown) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s) return null;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    throw new HttpError(400, "That link doesn't look right");
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new HttpError(400, "That link doesn't look right");
  if (s.length > 500) throw new HttpError(400, 'That link is a bit long');
  return u.toString();
}

export class Songs {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get() {
    return this.state();
  }

  post(path: string, me: Slot, body: Body) {
    if (path === '/add') {
      const title = line(body.title, 100, 'the song name');
      const artist = typeof body.artist === 'string' && body.artist.trim() ? line(body.artist, 80, 'the artist') : null;
      const note = typeof body.note === 'string' && body.note.trim() ? line(body.note, 160, 'the note') : null;
      this.sql.exec(
        `INSERT INTO songs (title, artist, link, note, added_by, created) VALUES (?, ?, ?, ?, ?, ?)`,
        title, artist, linkOf(body.link), note, me, Date.now(),
      );
      return this.state();
    }
    if (path === '/remove') {
      this.sql.exec(`DELETE FROM songs WHERE id = ?`, int(body.id));
      return this.state();
    }
    throw new HttpError(404, 'Not found');
  }

  private state() {
    const songs = this.sql
      .exec(`SELECT * FROM songs ORDER BY id DESC`)
      .toArray()
      .map((r) => ({
        id: Number(r.id),
        title: r.title as string,
        artist: (r.artist as string | null) ?? null,
        link: (r.link as string | null) ?? null,
        note: (r.note as string | null) ?? null,
        addedBy: r.added_by as Slot,
        created: Number(r.created),
      }));
    return { people: this.people(), songs };
  }
}
