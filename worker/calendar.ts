// Our calendar: each of you keeps your own plans, and the plans you make
// together. Both of you see everything; you can change your own plans and the
// together ones.

import { type Body, HttpError, int, isRealDay, line, type People, type Slot } from './util';

type Who = Slot | 'both';
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export class Calendar {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  /** everything from a couple of months back onward */
  get() {
    return this.state();
  }

  /** plans in the 7 days from `day`, for the dashboard */
  week(day: string) {
    const end = addDays(day, 6);
    return this.rows(`WHERE day <= ? AND COALESCE(end_day, day) >= ? ORDER BY day, COALESCE(time, ''), id`, end, day);
  }

  post(path: string, me: Slot, body: Body) {
    switch (path) {
      case '/add': {
        if (Number(this.sql.exec(`SELECT COUNT(*) AS n FROM events`).one().n) >= 3000) throw new HttpError(400, 'The calendar is full');
        const e = this.fields(me, body);
        this.sql.exec(
          `INSERT INTO events (who, title, day, end_day, time, added_by, created) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          e.who, e.title, e.day, e.end, e.time, me, Date.now(),
        );
        break;
      }
      case '/update': {
        const id = int(body.id);
        this.mine(me, id);
        const e = this.fields(me, body);
        this.sql.exec(`UPDATE events SET who = ?, title = ?, day = ?, end_day = ?, time = ? WHERE id = ?`, e.who, e.title, e.day, e.end, e.time, id);
        break;
      }
      case '/remove': {
        const id = int(body.id);
        this.mine(me, id);
        this.sql.exec(`DELETE FROM events WHERE id = ?`, id);
        break;
      }
      default:
        throw new HttpError(404, 'Not found');
    }
    return this.state();
  }

  /** only your own plans and the together ones can be changed */
  private mine(me: Slot, id: number) {
    const r = this.sql.exec(`SELECT who FROM events WHERE id = ?`, id).toArray()[0];
    if (!r) throw new HttpError(404, 'That plan is gone');
    if (r.who !== me && r.who !== 'both') throw new HttpError(403, "That's their plan to change");
  }

  private fields(me: Slot, body: Body) {
    if (!isRealDay(body.day)) throw new HttpError(400, 'Pick a day');
    const end = isRealDay(body.end) && body.end > body.day ? body.end : null;
    if (end && (Date.parse(end) - Date.parse(body.day)) / 86_400_000 > 60) throw new HttpError(400, 'That plan is too long');
    return {
      who: (body.who === 'both' ? 'both' : me) as Who,
      title: line(body.title, 80, 'the plan'),
      day: body.day,
      end,
      time: typeof body.time === 'string' && TIME.test(body.time) && !end ? body.time : null,
    };
  }

  private rows(where: string, ...args: (string | number)[]) {
    return this.sql
      .exec(`SELECT * FROM events ${where}`, ...args)
      .toArray()
      .map((r) => ({
        id: Number(r.id),
        who: r.who as Who,
        title: r.title as string,
        day: r.day as string,
        end: (r.end_day as string | null) ?? null,
        time: (r.time as string | null) ?? null,
        addedBy: r.added_by as Slot,
      }));
  }

  private state() {
    const from = addDays(new Date().toISOString().slice(0, 10), -62);
    return { people: this.people(), events: this.rows(`WHERE COALESCE(end_day, day) >= ? ORDER BY day, COALESCE(time, ''), id LIMIT 1500`, from) };
  }
}

function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
