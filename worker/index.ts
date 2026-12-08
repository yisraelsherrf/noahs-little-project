// The little server behind the app. It only handles /api/... requests: the
// pictures and pages are served straight from the built app.
//
// Everything the two of you save together (your names, the game answers)
// lives in one small private database (a Cloudflare "Durable Object"), never
// in this code or the repository.

import { DurableObject } from 'cloudflare:workers';
import { QUESTIONS } from '../src/shared/questions';

interface Env {
  ASSETS: Fetcher;
  WORLD: DurableObjectNamespace<World>;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      // one shared world for the two of you
      return env.WORLD.get(env.WORLD.idFromName('world')).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;

type Slot = 'a' | 'b';
type Row = Record<string, SqlStorageValue>;

const MAX_BODY = 8_000;
const MAX_NAME = 24;
const MAX_ANSWER = 200;
const MAX_QUESTION = 160;

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

function slotOf(v: unknown): Slot {
  if (v === 'a' || v === 'b') return v;
  throw new HttpError(400, 'Unknown person');
}
const other = (s: Slot): Slot => (s === 'a' ? 'b' : 'a');

function text(v: unknown, max: number, what: string) {
  const s = typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
  if (!s) throw new HttpError(400, `Please write ${what}`);
  if (s.length > max) throw new HttpError(400, `That ${what} is a bit long`);
  return s;
}

export class World extends DurableObject<Env> {
  private sql: SqlStorage;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => this.migrate());
  }

  /** set up the tables the first time, and add to them as the app grows */
  private migrate() {
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)`);
    const row = this.sql.exec(`SELECT value FROM meta WHERE key = 'version'`).toArray()[0];
    const version = row ? Number(row.value) : 0;
    if (version < 1) {
      this.sql.exec(`
        CREATE TABLE IF NOT EXISTS people (slot TEXT PRIMARY KEY, name TEXT NOT NULL, updated INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS guess_rounds (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          question TEXT NOT NULL,
          qindex INTEGER,
          asked_by TEXT,
          created INTEGER NOT NULL,
          a_answer TEXT, a_guess TEXT, a_at INTEGER,
          b_answer TEXT, b_guess TEXT, b_at INTEGER,
          a_guess_ok INTEGER,
          b_guess_ok INTEGER
        );
      `);
      this.sql.exec(`INSERT OR REPLACE INTO meta (key, value) VALUES ('version', '1')`);
    }
  }

  async fetch(req: Request): Promise<Response> {
    try {
      const url = new URL(req.url);
      const path = url.pathname.replace(/^\/api/, '');
      if (req.method === 'GET') {
        if (path === '/world') return json({ people: this.people() });
        if (path === '/guess') return json(this.guessState(slotOf(url.searchParams.get('me'))));
        throw new HttpError(404, 'Not found');
      }
      if (req.method !== 'POST') throw new HttpError(405, 'Not allowed');
      const body = await this.body(req);
      switch (path) {
        case '/people':
          return json(this.setName(body.slot == null ? null : slotOf(body.slot), text(body.name, MAX_NAME, 'a name')));
        case '/guess/answer':
          return json(this.answer(slotOf(body.me), Number(body.round), body));
        case '/guess/judge':
          return json(this.judge(slotOf(body.me), Number(body.round), body.right === true));
        case '/guess/next':
          return json(this.next(slotOf(body.me), Number(body.after)));
        case '/guess/skip':
          return json(this.skip(slotOf(body.me), Number(body.round)));
        case '/guess/ask':
          return json(this.ask(slotOf(body.me), Number(body.after), text(body.text, MAX_QUESTION, 'a question')));
      }
      throw new HttpError(404, 'Not found');
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: 'Something went wrong' }, 500);
    }
  }

  private async body(req: Request): Promise<Record<string, unknown>> {
    const raw = await req.text();
    if (raw.length > MAX_BODY) throw new HttpError(413, 'Too long');
    try {
      const v = JSON.parse(raw || '{}');
      if (v && typeof v === 'object' && !Array.isArray(v)) return v;
    } catch {
      // fall through
    }
    throw new HttpError(400, 'Bad request');
  }

  // ---------- who's here ----------

  private people() {
    const out: Partial<Record<Slot, string>> = {};
    for (const r of this.sql.exec(`SELECT slot, name FROM people`)) out[r.slot as Slot] = r.name as string;
    return out;
  }

  /** with a slot: change that name. Without: take the first free seat (so two first visits at once can't clash) */
  private setName(slot: Slot | null, name: string) {
    if (!slot) {
      const taken = this.people();
      slot = !taken.a ? 'a' : !taken.b ? 'b' : null;
      if (!slot) throw new HttpError(409, 'Both seats are already taken');
    }
    this.sql.exec(`INSERT OR REPLACE INTO people (slot, name, updated) VALUES (?, ?, ?)`, slot, name, Date.now());
    return { slot, people: this.people() };
  }

  // ---------- guess my answer ----------

  private current(): Row | undefined {
    return this.sql.exec(`SELECT * FROM guess_rounds ORDER BY id DESC LIMIT 1`).toArray()[0];
  }

  private round(id: number): Row {
    const r = this.sql.exec(`SELECT * FROM guess_rounds WHERE id = ?`, id).toArray()[0];
    if (!r) throw new HttpError(404, 'That question is gone');
    return r;
  }

  /** a built-in question that has not come up yet (starting over once all have) */
  private pickQuestion(): number {
    const used = new Set(
      this.sql.exec(`SELECT qindex FROM guess_rounds WHERE qindex IS NOT NULL`).toArray().map((r) => Number(r.qindex)),
    );
    let left = QUESTIONS.map((_, i) => i).filter((i) => !used.has(i));
    if (!left.length) {
      // all asked once: start again, but not with the most recent few
      const recent = new Set(
        this.sql
          .exec(`SELECT qindex FROM guess_rounds WHERE qindex IS NOT NULL ORDER BY id DESC LIMIT 10`)
          .toArray()
          .map((r) => Number(r.qindex)),
      );
      left = QUESTIONS.map((_, i) => i).filter((i) => !recent.has(i));
    }
    return left[Math.floor(Math.random() * left.length)];
  }

  private newRound(question?: { text: string; by: Slot }) {
    if (question) {
      this.sql.exec(
        `INSERT INTO guess_rounds (question, asked_by, created) VALUES (?, ?, ?)`,
        question.text,
        question.by,
        Date.now(),
      );
    } else {
      const q = this.pickQuestion();
      this.sql.exec(`INSERT INTO guess_rounds (question, qindex, created) VALUES (?, ?, ?)`, QUESTIONS[q], q, Date.now());
    }
  }

  private static done(r: Row, s: Slot) {
    return r[`${s}_at`] != null;
  }
  private static revealed(r: Row) {
    return World.done(r, 'a') && World.done(r, 'b');
  }

  /** what one of you is allowed to see: the other's answers stay hidden until you have both answered */
  private view(r: Row, me: Slot) {
    const you = other(me);
    const revealed = World.revealed(r);
    const side = (s: Slot) => ({
      answer: r[`${s}_answer`] as string | null,
      guess: r[`${s}_guess`] as string | null,
      // was this person's guess about the other right? (decided by the other)
      guessOk: r[`${s}_guess_ok`] == null ? null : r[`${s}_guess_ok`] === 1,
    });
    return {
      id: Number(r.id),
      question: r.question as string,
      askedBy: (r.asked_by as Slot | null) ?? null,
      created: Number(r.created),
      revealed,
      meDone: World.done(r, me),
      youDone: World.done(r, you),
      me: World.done(r, me) ? side(me) : null,
      you: revealed ? side(you) : null,
    };
  }

  private guessState(me: Slot) {
    let cur = this.current();
    if (!cur) {
      this.newRound();
      cur = this.current()!;
    }
    const past = this.sql
      .exec(
        `SELECT * FROM guess_rounds WHERE a_at IS NOT NULL AND b_at IS NOT NULL AND id != ? ORDER BY id DESC LIMIT 30`,
        cur.id,
      )
      .toArray()
      .map((r) => this.view(r, me));
    return { people: this.people(), round: this.view(cur, me), past };
  }

  private answer(me: Slot, id: number, body: Record<string, unknown>) {
    const r = this.round(id);
    if (World.done(r, me)) throw new HttpError(409, 'You already answered this one');
    if (typeof body.question === 'string' && body.question !== r.question)
      throw new HttpError(409, 'The question just changed. Have a look at the new one!');
    const answer = text(body.answer, MAX_ANSWER, 'your answer');
    const guess = text(body.guess, MAX_ANSWER, 'your guess');
    this.sql.exec(
      `UPDATE guess_rounds SET ${me}_answer = ?, ${me}_guess = ?, ${me}_at = ? WHERE id = ?`,
      answer,
      guess,
      Date.now(),
      id,
    );
    return this.guessState(me);
  }

  /** me decides whether the other's guess about me was right */
  private judge(me: Slot, id: number, right: boolean) {
    const r = this.round(id);
    if (!World.revealed(r)) throw new HttpError(409, 'Wait until you have both answered');
    this.sql.exec(`UPDATE guess_rounds SET ${other(me)}_guess_ok = ? WHERE id = ?`, right ? 1 : 0, id);
    return this.guessState(me);
  }

  /** move on to a new question, once the current one is revealed */
  private next(me: Slot, after: number) {
    const cur = this.current();
    // if the other one already pressed "next", just show the new question
    if (cur && Number(cur.id) === after) {
      if (!World.revealed(cur)) throw new HttpError(409, 'Finish this one first');
      this.newRound();
    }
    return this.guessState(me);
  }

  /** swap the question for a different one, only while nobody has answered */
  private skip(me: Slot, id: number) {
    const r = this.round(id);
    const cur = this.current()!;
    if (Number(cur.id) !== id) return this.guessState(me);
    if (World.done(r, 'a') || World.done(r, 'b')) throw new HttpError(409, 'Someone already answered this one');
    const q = this.pickQuestion();
    this.sql.exec(`UPDATE guess_rounds SET question = ?, qindex = ?, asked_by = NULL WHERE id = ?`, QUESTIONS[q], q, id);
    return this.guessState(me);
  }

  /** ask your own question: it replaces an unanswered one, or comes next after a revealed one */
  private ask(me: Slot, after: number, question: string) {
    const cur = this.current();
    if (!cur || Number(cur.id) !== after) throw new HttpError(409, 'The question just changed, try again');
    if (World.revealed(cur)) {
      this.newRound({ text: question, by: me });
    } else if (!World.done(cur, 'a') && !World.done(cur, 'b')) {
      this.sql.exec(`UPDATE guess_rounds SET question = ?, qindex = NULL, asked_by = ? WHERE id = ?`, question, me, after);
    } else {
      throw new HttpError(409, 'Finish this one first');
    }
    return this.guessState(me);
  }
}
