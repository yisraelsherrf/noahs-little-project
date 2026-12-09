// The post office: letters for each other. A letter can be sealed until a
// day you choose; until then the other one only sees the envelope.

import { dayNumber } from '../src/shared/stories';
import { type Body, HttpError, int, isRealDay, other, type People, type Row, type Slot, text } from './util';

const MAX_LETTER = 5000;

/** the reader's own date (their phone says what day it is for them), checked to be about right */
export function dayParam(v: unknown) {
  const s = String(v ?? '');
  const today = Math.floor(Date.now() / 86_400_000);
  if (!isRealDay(s) || Math.abs(dayNumber(s) - today) > 1) {
    // fall back to the server's own date
    return new Date().toISOString().slice(0, 10);
  }
  return s;
}

export class Letters {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get(me: Slot, url: URL) {
    return this.state(me, dayParam(url.searchParams.get('day')));
  }

  post(path: string, me: Slot, body: Body) {
    const day = dayParam(body.day);
    if (path === '/send') {
      const t = text(body.text, MAX_LETTER, 'your letter');
      let openOn: string | null = null;
      if (typeof body.openOn === 'string' && body.openOn) {
        if (!isRealDay(body.openOn)) throw new HttpError(400, 'Pick a day to open it');
        const n = dayNumber(body.openOn);
        if (Number.isNaN(n) || n <= dayNumber(day)) throw new HttpError(400, 'Pick a day after today');
        if (n > dayNumber(day) + 366 * 10) throw new HttpError(400, "That's very far away!");
        openOn = body.openOn;
      }
      this.sql.exec(`INSERT INTO letters (from_slot, text, created, open_on) VALUES (?, ?, ?, ?)`, me, t, Date.now(), openOn);
      return this.state(me, day);
    }
    if (path === '/open') {
      const r = this.sql.exec(`SELECT * FROM letters WHERE id = ?`, int(body.id)).toArray()[0];
      if (!r || r.from_slot !== other(me)) throw new HttpError(404, 'That letter is gone');
      if (this.sealed(r, day)) throw new HttpError(409, 'Not yet! This one stays sealed a little longer');
      if (r.opened_at == null) this.sql.exec(`UPDATE letters SET opened_at = ? WHERE id = ?`, Date.now(), r.id);
      return this.state(me, day);
    }
    throw new HttpError(404, 'Not found');
  }

  private sealed(r: Row, day: string) {
    return r.open_on != null && dayNumber(r.open_on as string) > dayNumber(day);
  }

  /** letters for you that you can open now but haven't yet */
  waiting(me: Slot, day: string) {
    return this.sql
      .exec(`SELECT * FROM letters WHERE from_slot = ? AND opened_at IS NULL`, other(me))
      .toArray()
      .filter((r) => !this.sealed(r, day)).length;
  }

  private state(me: Slot, day: string) {
    // the newest 200, plus any older one still waiting to be opened (so the bell never points at nothing)
    const rows = this.sql
      .exec(
        `SELECT * FROM letters WHERE id IN (SELECT id FROM letters ORDER BY id DESC LIMIT 200) OR (from_slot = ? AND opened_at IS NULL) ORDER BY id DESC`,
        other(me),
      )
      .toArray();
    const inbox = rows
      .filter((r) => r.from_slot === other(me))
      .map((r) => {
        const sealed = this.sealed(r, day);
        return {
          id: Number(r.id),
          created: Number(r.created),
          openOn: (r.open_on as string | null) ?? null,
          sealed,
          opened: r.opened_at != null,
          // a sealed letter's words stay on the server until its day
          text: sealed ? null : (r.text as string),
        };
      });
    const sent = rows
      .filter((r) => r.from_slot === me)
      .map((r) => ({
        id: Number(r.id),
        created: Number(r.created),
        openOn: (r.open_on as string | null) ?? null,
        opened: r.opened_at != null,
        text: r.text as string,
      }));
    return { people: this.people(), day, inbox, sent };
  }
}
