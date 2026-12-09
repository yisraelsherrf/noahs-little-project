// "Today's story": one question a day for both of you. Write yours to read
// theirs, and leave a heart on it.

import { dayNumber, promptForDay } from '../src/shared/stories';
import { type Body, HttpError, isRealDay, other, type People, type Row, type Slot, text } from './util';

const MAX_STORY = 1500;

function dayOf(v: unknown) {
  const s = String(v ?? '');
  if (!isRealDay(s)) throw new HttpError(400, 'Bad day');
  // today where you are can be a day ahead of or behind the server; nothing from the future though
  const today = Math.floor(Date.now() / 86_400_000);
  const n = dayNumber(s);
  if (Number.isNaN(n) || n > today + 1) throw new HttpError(400, 'Bad day');
  return s;
}

export class Stories {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get(me: Slot, url: URL) {
    return this.state(me, dayOf(url.searchParams.get('day')));
  }

  post(path: string, me: Slot, body: Body) {
    const day = dayOf(body.day);
    if (path === '/write') {
      const t = text(body.text, MAX_STORY, 'your story');
      // keep the other's heart if you only fix a typo
      this.sql.exec(
        `INSERT INTO stories (day, slot, text, at, heart) VALUES (?, ?, ?, ?, 0)
         ON CONFLICT (day, slot) DO UPDATE SET text = excluded.text, at = excluded.at`,
        day, me, t, Date.now(),
      );
      return this.state(me, String(body.today ?? day));
    }
    if (path === '/swap') {
      // a different question, only while neither of you has written for the day
      const any = this.sql.exec(`SELECT 1 FROM stories WHERE day = ?`, day).toArray()[0];
      if (any) throw new HttpError(409, 'One of you already wrote for this question');
      this.sql.exec(
        `INSERT INTO story_swaps (day, n) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET n = n + 1`,
        day,
      );
      return this.state(me, String(body.today ?? day));
    }
    if (path === '/heart') {
      const r = this.sql.exec(`SELECT 1 FROM stories WHERE day = ? AND slot = ?`, day, me).toArray()[0];
      if (!r) throw new HttpError(409, 'Write yours first');
      this.sql.exec(`UPDATE stories SET heart = ? WHERE day = ? AND slot = ?`, body.on === true ? 1 : 0, day, other(me));
      return this.state(me, String(body.today ?? day));
    }
    throw new HttpError(404, 'Not found');
  }

  private view(day: string, rows: Row[], me: Slot, swaps: Map<string, number>) {
    const get = (s: Slot) => rows.find((r) => r.day === day && r.slot === s);
    const mine = get(me);
    const theirs = get(other(me));
    const side = (r: Row) => ({ text: r.text as string, at: Number(r.at), heart: r.heart === 1 });
    return {
      day,
      prompt: promptForDay(day, swaps.get(day) ?? 0),
      canSwap: !mine && !theirs,
      me: mine ? side(mine) : null,
      // theirs opens once you've written yours
      you: mine && theirs ? side(theirs) : null,
      youDone: !!theirs,
    };
  }

  private state(me: Slot, today: string) {
    today = dayOf(today);
    const days = this.sql
      // a day ahead somewhere else isn't "past" yet here
      .exec(`SELECT DISTINCT day FROM stories WHERE day < ? ORDER BY day DESC LIMIT 40`, today)
      .toArray()
      .map((r) => r.day as string);
    const rows = this.sql
      .exec(`SELECT * FROM stories WHERE day IN (${[today, ...days].map(() => '?').join(',')})`, today, ...days)
      .toArray();
    const all = [today, ...days];
    const swaps = new Map(
      this.sql
        .exec(`SELECT day, n FROM story_swaps WHERE day IN (${all.map(() => '?').join(',')})`, ...all)
        .toArray()
        .map((r) => [r.day as string, Number(r.n)] as const),
    );
    return {
      people: this.people(),
      today: this.view(today, rows, me, swaps),
      past: days.map((d) => this.view(d, rows, me, swaps)),
    };
  }
}
