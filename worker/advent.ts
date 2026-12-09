// December at the wishing fountain: twenty-four little doors, one a day.
// Each of you can tuck a note behind any door that hasn't come up yet; it
// stays hidden until its day. A door with nothing behind it has a small
// idea for the two of you instead.

import { type Body, HttpError, int, other, type People, type Slot, text } from './util';

const DOORS = 24;
const MAX = 240;

/** something to do or say, for a door nobody wrote behind */
const IDEAS = [
  'Tell each other one small thing you loved this week.',
  'Pick a song for today and play it for each other.',
  'Send a photo of exactly what you can see right now.',
  'Name one thing you want to do together before the year ends.',
  'Hot chocolate tonight. Extra marshmallows.',
  'Each say one thing the other does that makes a bad day better.',
  'Plan a tiny date for this week. Twenty minutes counts.',
  'Share the first photo of the two of you that you can find.',
  'Write the other one a three-line letter at the post office.',
  'What was your favourite day together this year?',
  'Watch something silly together tonight.',
  'Trade one wish each at the lighthouse.',
  'Tell a story from before you met.',
  'Cook (or order) the same thing tonight.',
  'Say one thing you are proud of the other for.',
  'Pick a place on the globe you both want to see.',
  'A compliment, out loud, no joking allowed.',
  'Go for a walk and look for lights.',
  'What is a small tradition you want to start?',
  'Play one game at the arcade. Loser sends a light.',
  'Tell each other your dream from last night.',
  'What made you laugh hardest this year?',
  'Write down one thing to look forward to next year.',
  'Say it properly today: what they mean to you.',
];

export class Advent {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  /** the year and the day of December (0 when it isn't December) */
  private when(day: string) {
    const [y, m, d] = day.split('-').map(Number);
    return { year: y, dom: m === 12 ? d : 0 };
  }

  /** today's door is there and this person hasn't opened it yet */
  waiting(me: Slot, day: string) {
    const { year, dom } = this.when(day);
    if (!dom || dom > DOORS) return false;
    return !this.sql.exec(`SELECT 1 FROM advent_open WHERE year = ? AND day = ? AND slot = ?`, year, dom, me).toArray().length;
  }

  get(me: Slot, day: string) {
    const { year, dom } = this.when(day);
    const you = other(me);
    const notes = this.sql.exec(`SELECT day, slot, text FROM advent WHERE year = ?`, year).toArray();
    const opened = this.sql.exec(`SELECT day, slot FROM advent_open WHERE year = ?`, year).toArray();
    const doors = Array.from({ length: DOORS }, (_, i) => {
      const d = i + 1;
      const open = opened.some((o) => o.day === d && o.slot === me);
      const theirs = notes.find((n) => n.day === d && n.slot === you);
      const mine = notes.find((n) => n.day === d && n.slot === me);
      return {
        d,
        // 'wait': its day hasn't come; 'ready': open me; 'open': already opened
        state: open ? 'open' : d <= dom ? 'ready' : 'wait',
        mine: (mine?.text as string | undefined) ?? null,
        /** the other one already read what you left here */
        read: opened.some((o) => o.day === d && o.slot === you),
        // what they left stays a secret until the door is open
        sealed: !!theirs,
        theirs: open ? ((theirs?.text as string | undefined) ?? null) : null,
        idea: open && !theirs ? IDEAS[(d * 7 + year) % IDEAS.length] : null,
      };
    });
    return { people: this.people(), season: dom > 0, today: Math.min(dom, DOORS + 1), doors };
  }

  post(path: string, me: Slot, body: Body, day: string) {
    const { year, dom } = this.when(day);
    if (!dom) throw new HttpError(400, 'The doors only come out in December');
    const d = int(body.d);
    if (!(d >= 1 && d <= DOORS)) throw new HttpError(400, 'No such door');
    if (path === '/open') {
      if (d > dom) throw new HttpError(400, "That door's day hasn't come yet");
      this.sql.exec(`INSERT OR IGNORE INTO advent_open (year, day, slot, at) VALUES (?, ?, ?, ?)`, year, d, me, Date.now());
    } else if (path === '/write') {
      if (this.sql.exec(`SELECT 1 FROM advent_open WHERE year = ? AND day = ? AND slot = ?`, year, d, other(me)).toArray().length)
        throw new HttpError(400, 'They already opened that door');
      const note = typeof body.text === 'string' && body.text.trim() ? text(body.text, MAX, 'your note') : null;
      if (note) this.sql.exec(`INSERT OR REPLACE INTO advent (year, day, slot, text, created) VALUES (?, ?, ?, ?, ?)`, year, d, me, note, Date.now());
      else this.sql.exec(`DELETE FROM advent WHERE year = ? AND day = ? AND slot = ?`, year, d, me);
    } else throw new HttpError(404, 'Not found');
    return this.get(me, day);
  }
}
