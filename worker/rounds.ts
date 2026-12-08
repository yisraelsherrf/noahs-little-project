// A question game played in rounds, used by "Guess my answer" and
// "Blind reveal": each round you both answer in secret, and what you wrote
// only opens up once you have both answered.

import { type Body, HttpError, int, line, other, type People, type Row, type Slot } from './util';

export interface RoundQuestion {
  q: string;
  choices?: readonly string[];
}

export interface RoundConfig {
  table: string;
  questions: readonly RoundQuestion[];
  /** what each of you writes per round; the first is the answer itself */
  fields: { name: string; what: string; max: number }[];
  /** the column (per person) where the other one says if this person's guess was right */
  judged?: string;
  /** the table keeps the two choices of "this or that" questions */
  choices?: boolean;
}

const MAX_QUESTION = 160;

export class RoundGame {
  constructor(
    private sql: SqlStorage,
    private c: RoundConfig,
    private people: () => People,
  ) {}

  get(me: Slot) {
    return this.state(me);
  }

  post(path: string, me: Slot, body: Body) {
    switch (path) {
      case '/answer':
        return this.answer(me, int(body.round), body);
      case '/judge':
        return this.judge(me, int(body.round), body.right === true);
      case '/next':
        return this.next(me, int(body.after));
      case '/skip':
        return this.skip(me, int(body.round));
      case '/ask':
        return this.ask(me, int(body.after), line(body.text, MAX_QUESTION, 'a question'));
    }
    throw new HttpError(404, 'Not found');
  }

  private get t() {
    return this.c.table;
  }

  private current(): Row | undefined {
    return this.sql.exec(`SELECT * FROM ${this.t} ORDER BY id DESC LIMIT 1`).toArray()[0];
  }

  private round(id: number): Row {
    const r = this.sql.exec(`SELECT * FROM ${this.t} WHERE id = ?`, id).toArray()[0];
    if (!r) throw new HttpError(404, 'That question is gone');
    return r;
  }

  /** a built-in question that has not come up yet (starting over once all have) */
  private pickQuestion(): number {
    const all = this.c.questions.map((_, i) => i);
    const asked = (limit: string) =>
      new Set(
        this.sql
          .exec(`SELECT qindex FROM ${this.t} WHERE qindex IS NOT NULL ORDER BY id DESC ${limit}`)
          .toArray()
          .map((r) => Number(r.qindex)),
      );
    let left = all.filter((i) => !asked('').has(i));
    if (!left.length) {
      // all asked once: start again, but not with the most recent few
      const recent = asked('LIMIT 10');
      left = all.filter((i) => !recent.has(i));
    }
    return left[Math.floor(Math.random() * left.length)];
  }

  private builtIn(q: number) {
    const question = this.c.questions[q];
    return { text: question.q, choices: question.choices ? JSON.stringify(question.choices) : null };
  }

  private setQuestion(id: number, q: { text: string; qindex: number | null; choices: string | null; by: Slot | null }) {
    if (this.c.choices) {
      this.sql.exec(
        `UPDATE ${this.t} SET question = ?, qindex = ?, choices = ?, asked_by = ? WHERE id = ?`,
        q.text, q.qindex, q.choices, q.by, id,
      );
    } else {
      this.sql.exec(`UPDATE ${this.t} SET question = ?, qindex = ?, asked_by = ? WHERE id = ?`, q.text, q.qindex, q.by, id);
    }
  }

  private newRound(own?: { text: string; by: Slot }) {
    this.sql.exec(`INSERT INTO ${this.t} (question, created) VALUES ('', ?)`, Date.now());
    const id = Number(this.sql.exec(`SELECT last_insert_rowid() AS id`).one().id);
    if (own) {
      this.setQuestion(id, { text: own.text, qindex: null, choices: null, by: own.by });
    } else {
      const q = this.pickQuestion();
      this.setQuestion(id, { ...this.builtIn(q), qindex: q, by: null });
    }
  }

  private static done(r: Row, s: Slot) {
    return r[`${s}_at`] != null;
  }
  private static revealed(r: Row) {
    return RoundGame.done(r, 'a') && RoundGame.done(r, 'b');
  }

  /** what one of you may see: the other's answers stay hidden until you have both answered */
  private view(r: Row, me: Slot) {
    const you = other(me);
    const revealed = RoundGame.revealed(r);
    const side = (s: Slot) => {
      const out: Record<string, string | boolean | null> = {};
      for (const f of this.c.fields) out[f.name] = r[`${s}_${f.name}`] as string | null;
      // was this person's guess right? (said by the other)
      if (this.c.judged) out.ok = r[`${s}_${this.c.judged}`] == null ? null : r[`${s}_${this.c.judged}`] === 1;
      return out;
    };
    return {
      id: Number(r.id),
      question: r.question as string,
      choices: this.c.choices && r.choices ? (JSON.parse(r.choices as string) as string[]) : null,
      askedBy: (r.asked_by as Slot | null) ?? null,
      created: Number(r.created),
      revealed,
      meDone: RoundGame.done(r, me),
      youDone: RoundGame.done(r, you),
      me: RoundGame.done(r, me) ? side(me) : null,
      you: revealed ? side(you) : null,
    };
  }

  private state(me: Slot) {
    let cur = this.current();
    if (!cur) {
      this.newRound();
      cur = this.current()!;
    }
    const past = this.sql
      .exec(`SELECT * FROM ${this.t} WHERE a_at IS NOT NULL AND b_at IS NOT NULL AND id != ? ORDER BY id DESC LIMIT 30`, cur.id)
      .toArray()
      .map((r) => this.view(r, me));
    return { people: this.people(), round: this.view(cur, me), past };
  }

  private answer(me: Slot, id: number, body: Body) {
    const r = this.round(id);
    if (RoundGame.done(r, me)) throw new HttpError(409, 'You already answered this one');
    if (typeof body.question === 'string' && body.question !== r.question)
      throw new HttpError(409, 'The question just changed. Have a look at the new one!');
    const values = this.c.fields.map((f) => line(body[f.name], f.max, f.what));
    if (this.c.choices && r.choices && !(JSON.parse(r.choices as string) as string[]).includes(values[0]))
      throw new HttpError(400, 'Pick one of the two');
    const sets = this.c.fields.map((f) => `${me}_${f.name} = ?`).join(', ');
    this.sql.exec(`UPDATE ${this.t} SET ${sets}, ${me}_at = ? WHERE id = ?`, ...values, Date.now(), id);
    return this.state(me);
  }

  /** me says whether the other's guess about me was right */
  private judge(me: Slot, id: number, right: boolean) {
    if (!this.c.judged) throw new HttpError(404, 'Not found');
    const r = this.round(id);
    if (!RoundGame.revealed(r)) throw new HttpError(409, 'Wait until you have both answered');
    this.sql.exec(`UPDATE ${this.t} SET ${other(me)}_${this.c.judged} = ? WHERE id = ?`, right ? 1 : 0, id);
    return this.state(me);
  }

  /** move on to a new question, once the current one is open */
  private next(me: Slot, after: number) {
    const cur = this.current();
    // if the other one already pressed "next", just show the new question
    if (cur && Number(cur.id) === after) {
      if (!RoundGame.revealed(cur)) throw new HttpError(409, 'Finish this one first');
      this.newRound();
    }
    return this.state(me);
  }

  /** swap the question for a different one, only while nobody has answered */
  private skip(me: Slot, id: number) {
    const r = this.round(id);
    if (Number(this.current()!.id) !== id) return this.state(me);
    if (RoundGame.done(r, 'a') || RoundGame.done(r, 'b')) throw new HttpError(409, 'Someone already answered this one');
    const q = this.pickQuestion();
    this.setQuestion(id, { ...this.builtIn(q), qindex: q, by: null });
    return this.state(me);
  }

  /** ask your own question: it replaces an unanswered one, or comes next after an open one */
  private ask(me: Slot, after: number, question: string) {
    const cur = this.current();
    if (!cur || Number(cur.id) !== after) throw new HttpError(409, 'The question just changed, try again');
    if (RoundGame.revealed(cur)) this.newRound({ text: question, by: me });
    else if (!RoundGame.done(cur, 'a') && !RoundGame.done(cur, 'b'))
      this.setQuestion(after, { text: question, qindex: null, choices: null, by: me });
    else throw new HttpError(409, 'Finish this one first');
    return this.state(me);
  }
}
