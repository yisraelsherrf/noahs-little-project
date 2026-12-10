// The dashboard behind the top-right button: what happened while you were
// away, a quiet board about your person, how each of you is feeling, and a
// few numbers about the two of you. Everything here is read from what the
// other parts of the town already keep; only moods and visits are its own.

import { cleanLook, type Look } from '../src/shared/avatar';
import { dayNumber } from '../src/shared/stories';
import { type Body, HttpError, line, other, type People, type Slot } from './util';

export const MOODS = ['sunny', 'cozy', 'busy', 'tired', 'blue', 'missing'] as const;
type Mood = (typeof MOODS)[number];
/** a mood fades after a day: nobody stays "busy" forever by accident */
const MOOD_LASTS = 26 * 3600_000;
/** coming back after this long counts as a new visit */
const VISIT_GAP = 20 * 60_000;

type Item = { icon: string; text: string; at: number; go?: string; plain?: boolean };

export class Overview {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  private val(key: string) {
    return (this.sql.exec(`SELECT value FROM meta WHERE key = ?`, key).toArray()[0]?.value as string | undefined) ?? null;
  }
  private set(key: string, value: string) {
    this.sql.exec(`INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)`, key, value);
  }

  private mood(slot: Slot) {
    try {
      const m = JSON.parse(this.val(`mood:${slot}`) ?? 'null') as { m: Mood; note: string | null; at: number } | null;
      return m && Date.now() - m.at < MOOD_LASTS && MOODS.includes(m.m) ? m : null;
    } catch {
      return null;
    }
  }

  /** remember that this person is here now; gives back when they were here before this visit */
  private visit(me: Slot, mark: boolean) {
    const now = Date.now();
    const last = Number(this.val(`visit:${me}`) ?? 0);
    let prev = Number(this.val(`visit-prev:${me}`) ?? 0);
    if (mark) {
      if (last && now - last > VISIT_GAP) {
        prev = last;
        this.set(`visit-prev:${me}`, String(prev));
      }
      this.set(`visit:${me}`, String(now));
    }
    return prev || null;
  }

  /** what the other one did since then, newest first */
  private away(me: Slot, since: number): Item[] {
    const you = other(me);
    const out: Item[] = [];
    const rows = (q: string, ...args: (string | number)[]) => {
      try {
        return this.sql.exec(q, ...args).toArray();
      } catch {
        return [];
      }
    };
    const cut = (s: unknown, n = 44) => {
      const t = String(s ?? '').replace(/\s+/g, ' ').trim();
      return t.length > n ? `${t.slice(0, n - 1)}…` : t;
    };
    const lights = rows(`SELECT COUNT(*) AS n, MAX(created) AS at FROM lights WHERE from_slot = ? AND created > ?`, you, since)[0];
    if (lights && Number(lights.n)) out.push({ icon: '💛', text: Number(lights.n) > 1 ? `sent you ${lights.n} lights` : 'sent you a light', at: Number(lights.at) });
    const letters = rows(`SELECT COUNT(*) AS n, MAX(created) AS at FROM letters WHERE from_slot = ? AND created > ?`, you, since)[0];
    if (letters && Number(letters.n)) out.push({ icon: '✉️', text: Number(letters.n) > 1 ? `sent you ${letters.n} letters` : 'sent you a letter', at: Number(letters.at), go: 'letter' });
    const notes = rows(`SELECT COUNT(*) AS n, MAX(created) AS at FROM tray_notes WHERE from_slot = ? AND created > ?`, you, since)[0];
    if (notes && Number(notes.n)) out.push({ icon: '💌', text: Number(notes.n) > 1 ? `left ${notes.n} notes on the love tray` : 'left a note on the love tray', at: Number(notes.at), go: 'tray' });
    for (const r of rows(`SELECT at FROM stories WHERE slot = ? AND at > ? ORDER BY at DESC LIMIT 2`, you, since))
      out.push({ icon: '🥐', text: "wrote the day's story", at: Number(r.at), go: 'story' });
    for (const r of rows(`SELECT text, created FROM dreams WHERE added_by = ? AND created > ? ORDER BY id DESC LIMIT 3`, you, since))
      out.push({ icon: '⭐', text: `wished for “${cut(r.text)}”`, at: Number(r.created), go: 'wish' });
    for (const r of rows(`SELECT text, done_at FROM dreams WHERE done_at > ? ORDER BY done_at DESC LIMIT 2`, since))
      out.push({ icon: '🌟', text: `A wish came true: “${cut(r.text)}”`, at: Number(r.done_at), go: 'wish', plain: true });
    for (const r of rows(`SELECT title, share, at FROM nights WHERE slot = ? AND at > ? AND share != 'me' ORDER BY id DESC LIMIT 3`, you, since))
      out.push({ icon: '🌙', text: r.title ? `logged a dream: “${cut(r.title)}”` : 'logged a dream', at: Number(r.at), go: 'night' });
    for (const r of rows(`SELECT name, kind, created FROM pins WHERE added_by = ? AND created > ? ORDER BY id DESC LIMIT 3`, you, since))
      out.push({ icon: '📍', text: `pinned ${cut(r.name, 30)} on the globe`, at: Number(r.created), go: 'globe' });
    for (const r of rows(`SELECT title, created FROM movies WHERE added_by = ? AND created > ? ORDER BY id DESC LIMIT 3`, you, since))
      out.push({ icon: '🎬', text: `added “${cut(r.title, 36)}” to the movie list`, at: Number(r.created), go: 'movies' });
    for (const r of rows(`SELECT title, created FROM songs WHERE added_by = ? AND created > ? ORDER BY id DESC LIMIT 2`, you, since))
      out.push({ icon: '🎵', text: `added a song: “${cut(r.title, 36)}”`, at: Number(r.created), go: 'songs' });
    for (const r of rows(`SELECT name, created FROM recipes WHERE added_by = ? AND created > ? ORDER BY id DESC LIMIT 2`, you, since))
      out.push({ icon: '🍳', text: `added “${cut(r.name, 36)}” to the cookbook`, at: Number(r.created), go: 'cookbook' });
    for (const r of rows(`SELECT created FROM photos WHERE added_by = ? AND created > ? ORDER BY id DESC LIMIT 2`, you, since))
      out.push({ icon: '📸', text: 'pinned a photo on the wall', at: Number(r.created), go: 'photos' });
    for (const r of rows(`SELECT created FROM jar_ideas WHERE added_by = ? AND created > ? ORDER BY id DESC LIMIT 2`, you, since))
      out.push({ icon: '🫙', text: 'put a date idea in the jar', at: Number(r.created), go: 'jar' });
    return out.sort((a, b) => b.at - a.at).slice(0, 6);
  }

  /** games won by each of you, all the arcade together */
  private scores(me: Slot) {
    const n = { a: 0, b: 0 };
    try {
      for (const r of this.sql.exec(`SELECT winner, COUNT(*) AS c FROM arcade_games WHERE winner IN ('a', 'b') GROUP BY winner`)) n[r.winner as Slot] += Number(r.c);
      for (const r of this.sql.exec(`SELECT json_extract(state, '$.winner') AS w, COUNT(*) AS c FROM plays WHERE over = 1 GROUP BY w`))
        if (r.w === 'a' || r.w === 'b') n[r.w] += Number(r.c);
    } catch {
      /* no scores is fine */
    }
    return { me: n[me], them: n[other(me)] };
  }

  /** the characters you each made (null until you have) */
  looks(): Partial<Record<Slot, Look | null>> {
    const one = (s: Slot) => {
      try {
        return cleanLook(JSON.parse(this.val(`look:${s}`) ?? 'null'));
      } catch {
        return null;
      }
    };
    return { a: one('a'), b: one('b') };
  }

  get(me: Slot, day: string, mark: boolean) {
    const you = other(me);
    const since = this.visit(me, mark);
    const one = (q: string, ...args: (string | number)[]) => this.sql.exec(q, ...args).toArray()[0];
    const count = (q: string, ...args: (string | number)[]) => Number(one(q, ...args)?.n ?? 0);
    const mine = one(`SELECT title, text, night FROM nights WHERE slot = ? ORDER BY night DESC, id DESC LIMIT 1`, me);
    const theirs = one(`SELECT title, night FROM nights WHERE slot = ? AND share != 'me' ORDER BY night DESC, id DESC LIMIT 1`, you);
    const trip = one(`SELECT name FROM pins WHERE kind IN ('want', 'plan') AND added_by = ? ORDER BY id DESC LIMIT 1`, you);
    const seenAt = Number(this.val(`visit:${you}`) ?? 0) || null;
    return {
      people: this.people(),
      looks: this.looks(),
      since,
      away: since ? this.away(me, since) : [],
      mood: { me: this.mood(me), them: this.mood(you) },
      them: {
        seenAt,
        wishes: this.sql
          .exec(`SELECT text FROM dreams WHERE added_by = ? AND done_at IS NULL ORDER BY id DESC LIMIT 3`, you)
          .toArray()
          .map((r) => r.text as string),
        trip: (trip?.name as string | undefined) ?? null,
        dream: theirs ? { title: (theirs.title as string | null) ?? null, night: theirs.night as string } : null,
      },
      dream: {
        last: mine ? { title: (mine.title as string | null) ?? null, text: String(mine.text).slice(0, 140), night: mine.night as string } : null,
        today: !!mine && dayNumber(mine.night as string) >= dayNumber(day),
      },
      us: {
        scores: this.scores(me),
        wishes: { done: count(`SELECT COUNT(*) AS n FROM dreams WHERE done_at IS NOT NULL`), all: count(`SELECT COUNT(*) AS n FROM dreams`) },
        places: count(`SELECT COUNT(*) AS n FROM pins WHERE kind = 'been'`),
        letters: count(`SELECT COUNT(*) AS n FROM letters`),
        dreams: count(`SELECT COUNT(*) AS n FROM nights WHERE share != 'me'`),
      },
    };
  }

  post(path: string, me: Slot, body: Body) {
    if (path === '/look') {
      const look = cleanLook(body.look);
      if (!look) throw new HttpError(400, 'That outfit got in a tangle');
      this.set(`look:${me}`, JSON.stringify(look));
      return;
    }
    if (path !== '/mood') throw new HttpError(404, 'Not found');
    if (body.mood == null) this.sql.exec(`DELETE FROM meta WHERE key = ?`, `mood:${me}`);
    else {
      const m = String(body.mood) as Mood;
      if (!MOODS.includes(m)) throw new HttpError(400, 'Pick a mood');
      const note = typeof body.note === 'string' && body.note.trim() ? line(body.note, 60, 'your note') : null;
      this.set(`mood:${me}`, JSON.stringify({ m, note, at: Date.now() }));
    }
  }
}
