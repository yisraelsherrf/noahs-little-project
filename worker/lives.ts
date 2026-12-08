// "Imaginary lives": pretend lives you fill in together. For each little
// question, the other's answer shows once you've given yours, so you don't
// copy each other.

import { promptsFor, SCENARIOS } from '../src/shared/lives';
import { type Body, HttpError, int, line, other, type People, type Slot } from './util';

const MAX_TITLE = 80;
const MAX_ANSWER = 240;

export class Lives {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get(me: Slot, url: URL) {
    const id = url.searchParams.get('id');
    return id ? { people: this.people(), life: this.one(me, int(id)) } : this.list();
  }

  post(path: string, me: Slot, body: Body) {
    switch (path) {
      case '/start':
        return this.start(me, body);
      case '/answer':
        return this.answer(me, int(body.life), int(body.prompt), body.value);
    }
    throw new HttpError(404, 'Not found');
  }

  private list() {
    const lives = this.sql
      .exec(
        `SELECT l.id, l.scenario, l.title, l.icon, l.created,
           (SELECT COUNT(*) FROM life_answers WHERE life_id = l.id AND slot = 'a') AS a_count,
           (SELECT COUNT(*) FROM life_answers WHERE life_id = l.id AND slot = 'b') AS b_count
         FROM lives l ORDER BY l.id DESC`,
      )
      .toArray()
      .map((r) => ({
        id: Number(r.id),
        scenario: r.scenario == null ? null : Number(r.scenario),
        title: r.title as string,
        icon: r.icon as string,
        created: Number(r.created),
        total: promptsFor(r.scenario == null ? null : Number(r.scenario)).length,
        a: Number(r.a_count),
        b: Number(r.b_count),
      }));
    return { people: this.people(), lives };
  }

  private one(me: Slot, id: number) {
    const l = this.sql.exec(`SELECT * FROM lives WHERE id = ?`, id).toArray()[0];
    if (!l) throw new HttpError(404, 'That life is gone');
    const scenario = l.scenario == null ? null : Number(l.scenario);
    const rows = this.sql.exec(`SELECT prompt, slot, value FROM life_answers WHERE life_id = ?`, id).toArray();
    const got = (p: number, s: Slot) => rows.find((r) => Number(r.prompt) === p && r.slot === s)?.value as string | undefined;
    const prompts = promptsFor(scenario).map((p, i) => {
      const mine = got(i, me) ?? null;
      const theirs = got(i, other(me)) ?? null;
      return {
        q: p.q,
        who: !!p.who,
        me: mine,
        // theirs only shows once you've answered too
        you: mine != null ? theirs : null,
        youDone: theirs != null,
      };
    });
    return { id, scenario, title: l.title as string, icon: l.icon as string, created: Number(l.created), prompts };
  }

  private start(me: Slot, body: Body) {
    let scenario: number | null = null;
    let title: string;
    let icon = '✨';
    if (body.scenario != null) {
      scenario = int(body.scenario);
      const s = SCENARIOS[scenario];
      if (!s) throw new HttpError(400, 'Unknown life');
      title = s.title;
      icon = s.icon;
    } else {
      title = line(body.title, MAX_TITLE, 'what life to dream up');
    }
    this.sql.exec(
      `INSERT INTO lives (scenario, title, icon, started_by, created) VALUES (?, ?, ?, ?, ?)`,
      scenario, title, icon, me, Date.now(),
    );
    const id = Number(this.sql.exec(`SELECT last_insert_rowid() AS id`).one().id);
    return { people: this.people(), life: this.one(me, id) };
  }

  private answer(me: Slot, id: number, prompt: number, value: unknown) {
    const l = this.sql.exec(`SELECT scenario FROM lives WHERE id = ?`, id).toArray()[0];
    if (!l) throw new HttpError(404, 'That life is gone');
    const p = promptsFor(l.scenario == null ? null : Number(l.scenario))[prompt];
    if (!p) throw new HttpError(400, 'Unknown question');
    let v: string;
    if (p.who) {
      if (value !== 'a' && value !== 'b' && value !== 'both') throw new HttpError(400, 'Pick one of you');
      v = value;
    } else {
      v = line(value, MAX_ANSWER, 'your answer');
    }
    this.sql.exec(
      `INSERT OR REPLACE INTO life_answers (life_id, prompt, slot, value, at) VALUES (?, ?, ?, ?, ?)`,
      id, prompt, me, v, Date.now(),
    );
    return { people: this.people(), life: this.one(me, id) };
  }
}
