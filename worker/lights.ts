// The lighthouse lamp: tap it to send the other one a little light, a
// "thinking of you". It arrives on their phone as a notification, and the
// lighthouse in town shines for them until they've seen it.

import { type Body, HttpError, type People, type Slot, other } from './util';

export class Lights {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get(me: Slot) {
    const unseen = this.sql
      .exec(`SELECT COUNT(*) AS n, MAX(created) AS last FROM lights WHERE from_slot = ? AND seen_at IS NULL`, other(me))
      .one();
    const sent = (s: Slot) => Number(this.sql.exec(`SELECT COUNT(*) AS n FROM lights WHERE from_slot = ?`, s).one().n);
    return {
      people: this.people(),
      unseen: Number(unseen.n),
      last: unseen.last == null ? null : Number(unseen.last),
      sentByMe: sent(me),
      sentByYou: sent(other(me)),
    };
  }

  /** how many unseen lights are waiting for this person */
  waiting(me: Slot) {
    return Number(this.sql.exec(`SELECT COUNT(*) AS n FROM lights WHERE from_slot = ? AND seen_at IS NULL`, other(me)).one().n);
  }

  post(path: string, me: Slot, _body: Body) {
    switch (path) {
      case '/send': {
        const last = this.sql.exec(`SELECT MAX(created) AS t FROM lights WHERE from_slot = ?`, me).one().t;
        // a light every few seconds at most, so a happy double tap doesn't send two
        const fresh = last == null || Date.now() - Number(last) > 4000;
        if (fresh) this.sql.exec(`INSERT INTO lights (from_slot, created) VALUES (?, ?)`, me, Date.now());
        return { ...this.get(me), fresh };
      }
      case '/seen':
        this.sql.exec(`UPDATE lights SET seen_at = ? WHERE from_slot = ? AND seen_at IS NULL`, Date.now(), other(me));
        return { ...this.get(me), fresh: false };
      default:
        throw new HttpError(404, 'Not found');
    }
  }
}
