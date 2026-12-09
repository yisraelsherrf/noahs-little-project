// The dream log at the lighthouse: write down last night's dream before it
// floats away, read the other one's, and leave a little reaction.
// Each dream can be shared, kept to a name only ("I'll tell you in person"),
// or kept just for you.

import { dayNumber } from '../src/shared/stories';
import { type Body, HttpError, int, line, other, type People, type Row, type Slot, text } from './util';

const MOODS = ['sweet', 'magic', 'funny', 'strange', 'sad', 'scary'];
const REACTS = ['aww', 'whoa', 'haha', 'breakfast'];
const SHARES = ['all', 'title', 'me'];
const MAX_DREAM = 3000;
const MAX_TITLE = 80;
const MAX_NOTE = 300;

/** the night a dream belongs to: a real date, not far in the past and not in the future */
function nightOf(v: unknown) {
  const s = String(v ?? '');
  const n = /^\d{4}-\d{2}-\d{2}$/.test(s) ? dayNumber(s) : NaN;
  const today = Math.floor(Date.now() / 86_400_000);
  if (Number.isNaN(n) || n > today + 1 || n < today - 3660) throw new HttpError(400, 'Pick a night');
  return s;
}

const optional = (v: unknown, max: number, what: string) => (typeof v === 'string' && v.trim() ? line(v, max, what) : null);

export class Nights {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get(me: Slot) {
    const rows = this.sql
      .exec(
        `SELECT n.*, r.react AS r_react, r.note AS r_note
         FROM nights n LEFT JOIN night_reacts r ON r.night_id = n.id AND r.slot != n.slot
         WHERE n.slot = ? OR n.share != 'me'
         ORDER BY n.night DESC, n.id DESC LIMIT 300`,
        me,
      )
      .toArray();
    const count = (s: Slot, extra = '') => Number(this.sql.exec(`SELECT COUNT(*) AS n FROM nights WHERE slot = ? ${extra}`, s).one().n);
    return {
      people: this.people(),
      dreams: rows.map((r) => this.view(r, me)),
      stats: {
        mine: count(me),
        theirs: count(other(me)),
        // the nights each of you turned up in the other one's dream
        meInTheirs: count(other(me), `AND you = 1 AND share != 'me'`),
        themInMine: count(me, 'AND you = 1'),
      },
    };
  }

  private view(r: Row, me: Slot) {
    const mine = r.slot === me;
    const titleOnly = !mine && r.share === 'title';
    return {
      id: Number(r.id),
      mine,
      night: r.night as string,
      title: (r.title as string | null) ?? null,
      text: titleOnly ? null : (r.text as string),
      mood: (r.mood as string | null) ?? null,
      lucid: r.lucid === 1,
      recurring: r.recurring === 1,
      you: r.you === 1,
      share: r.share as string,
      at: Number(r.at),
      edited: Number(r.updated) - Number(r.at) > 60_000,
      // on your dream: what the other one left; on theirs: what you left
      react: (r.r_react as string | null) ?? null,
      note: (r.r_note as string | null) ?? null,
    };
  }

  /** shared dreams of the other one you haven't opened the log to see yet */
  waiting(me: Slot) {
    return Number(this.sql.exec(`SELECT COUNT(*) AS n FROM nights WHERE slot = ? AND share != 'me' AND seen = 0`, other(me)).one().n);
  }

  post(path: string, me: Slot, body: Body) {
    switch (path) {
      case '/write': {
        const night = nightOf(body.night);
        const words = text(body.text, MAX_DREAM, 'your dream');
        const title = optional(body.title, MAX_TITLE, 'name');
        const mood = MOODS.includes(String(body.mood)) ? String(body.mood) : null;
        const share = SHARES.includes(String(body.share)) ? String(body.share) : 'all';
        const flags = [body.lucid === true, body.recurring === true, body.you === true].map((b) => (b ? 1 : 0));
        const now = Date.now();
        if (body.id != null) {
          const id = int(body.id);
          const was = this.sql.exec(`SELECT share FROM nights WHERE id = ? AND slot = ?`, id, me).toArray()[0];
          if (!was) throw new HttpError(404, 'That dream is gone');
          this.sql.exec(
            `UPDATE nights SET night = ?, title = ?, text = ?, mood = ?, lucid = ?, recurring = ?, you = ?, share = ?, updated = ? WHERE id = ?`,
            night, title, words, mood, ...flags, share, now, id,
          );
          // now shared for the first time: it's news for the other one
          const opened = was.share === 'me' && share !== 'me';
          if (opened) this.sql.exec(`UPDATE nights SET seen = 0 WHERE id = ?`, id);
          return { ...this.get(me), told: opened ? { title, share } : null };
        }
        this.sql.exec(
          `INSERT INTO nights (slot, night, title, text, mood, lucid, recurring, you, share, at, updated, seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
          me, night, title, words, mood, ...flags, share, now, now,
        );
        return { ...this.get(me), told: share === 'me' ? null : { title, share } };
      }
      case '/delete': {
        const id = int(body.id);
        this.sql.exec(`DELETE FROM night_reacts WHERE night_id = (SELECT id FROM nights WHERE id = ? AND slot = ?)`, id, me);
        this.sql.exec(`DELETE FROM nights WHERE id = ? AND slot = ?`, id, me);
        return { ...this.get(me), told: null };
      }
      case '/react': {
        const id = int(body.id);
        const d = this.sql.exec(`SELECT 1 FROM nights WHERE id = ? AND slot = ? AND share != 'me'`, id, other(me)).toArray()[0];
        if (!d) throw new HttpError(404, 'That dream is gone');
        const was = this.sql.exec(`SELECT react, note FROM night_reacts WHERE night_id = ? AND slot = ?`, id, me).toArray()[0];
        const react = body.react === undefined ? ((was?.react as string | null) ?? null) : REACTS.includes(String(body.react)) ? String(body.react) : null;
        const note = body.note === undefined ? ((was?.note as string | null) ?? null) : optional(body.note, MAX_NOTE, 'note');
        this.sql.exec(
          `INSERT INTO night_reacts (night_id, slot, react, note, at) VALUES (?, ?, ?, ?, ?)
           ON CONFLICT (night_id, slot) DO UPDATE SET react = excluded.react, note = excluded.note, at = excluded.at`,
          id, me, react, note, Date.now(),
        );
        return {
          ...this.get(me),
          told: null,
          // only the things worth a ping: a new "tell me over breakfast", or a new thought on it
          ping: react === 'breakfast' && was?.react !== 'breakfast' ? { breakfast: true } : note && note !== was?.note ? { note } : null,
        };
      }
      case '/seen':
        this.sql.exec(`UPDATE nights SET seen = 1 WHERE slot = ? AND seen = 0`, other(me));
        return { ...this.get(me), told: null };
    }
    throw new HttpError(404, 'Not found');
  }
}
