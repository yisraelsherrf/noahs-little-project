// The arcade's newer games. They come in three families:
//  - "duo" games: you both answer the same card in secret, then see both;
//  - "relay" games: one of you makes something, the other answers it;
//  - board games, each with its own little rules.
// Every game is one row holding its state as JSON; what each of you is
// allowed to see is worked out here, so secrets stay secret until it's time.

import {
  AWARDS, BUSINESS_COUNT, DOODLES, EXCUSES, FIVES, HOME, HUNTS, RANKS, RATHER, RESTAURANT, STORY_OPENERS, THIS_THAT, WHO_SAID, WORDS,
} from '../src/shared/decks';
import { LOCKS } from '../src/shared/escape';
import { arrange, cost, FIRST_MOVE, TILES } from '../src/shared/tiles';
import { type Body, HttpError, int, line, other, type People, type Row, type Slot, text } from './util';

type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

// ---------- what an answer may look like ----------

const choice = (n: number) => (v: unknown) => {
  const i = int(v);
  if (i < 0 || i >= n) throw new HttpError(400, 'Bad answer');
  return i;
};
const who = (v: unknown) => {
  if (v !== 'a' && v !== 'b') throw new HttpError(400, 'Bad answer');
  return v;
};
const words = (max: number, what: string) => (v: unknown) => text(v, max, what);
function drawing(v: unknown) {
  const s = Array.isArray(v) ? v : null;
  if (!s || !s.length) throw new HttpError(400, 'Draw something first!');
  if (s.length > 500) throw new HttpError(400, 'That drawing is a bit too busy');
  let points = 0;
  const out = s.map((k) => {
    const p = Array.isArray(k?.p) ? k.p.map((n: unknown) => Math.max(0, Math.min(300, Math.round(Number(n) || 0)))) : [];
    points += p.length;
    return { c: Math.max(0, Math.min(11, int(k?.c ?? 0))), s: Math.max(1, Math.min(24, int(k?.s ?? 4))), p };
  });
  if (points > 24000) throw new HttpError(400, 'That drawing is a bit too busy');
  return out;
}
const snap = (v: unknown) => {
  if (typeof v !== 'string' || !/^[0-9a-f]{24}$/.test(v)) throw new HttpError(400, 'Take a photo first');
  return v;
};
function order(v: unknown) {
  if (!Array.isArray(v) || v.length !== 4 || [0, 1, 2, 3].some((i) => !v.includes(i))) throw new HttpError(400, 'Bad answer');
  return v as number[];
}
const fields = (v: unknown) => {
  const o = v as J;
  return { name: line(o?.name, 50, 'a name'), slogan: line(o?.slogan, 100, 'a slogan') };
};

const DUO: Record<string, { cards: number; check: (v: unknown) => unknown }> = {
  thisthat: { cards: THIS_THAT.length, check: choice(2) },
  rather: { cards: RATHER.length, check: choice(2) },
  rps: { cards: 1, check: choice(3) },
  rank: { cards: RANKS.length, check: order },
  awards: { cards: AWARDS.length, check: who },
  whosaid: { cards: WHO_SAID.length, check: who },
  excuse: { cards: EXCUSES.length, check: words(200, 'your excuse') },
  business: { cards: BUSINESS_COUNT, check: fields },
  restaurant: { cards: RESTAURANT.length, check: words(120, 'your answer') },
  home: { cards: HOME.length, check: choice(4) },
  doodle: { cards: DOODLES.length, check: drawing },
  hunt: { cards: HUNTS.length, check: snap },
};
const RELAY = ['truths', 'closeup', 'finish', 'pict', 'story'];
const TURN_MS = 60_000;
const TURN_EXTRA = 30_000;
const TURN_GRACE = 4_000;
const BOARD = ['memory', 'battle', 'word', 'jigsaw', 'island', 'golf', 'escape', 'tiles'];
const LABEL: Record<string, string> = {
  thisthat: 'This or that', rather: 'Would you rather', rps: 'Rock paper scissors', rank: 'Rank and reveal', awards: 'Our awards show', whosaid: 'Who said it?',
  excuse: 'Excuse generator', business: 'Ridiculous business', restaurant: 'Our restaurant', home: 'Dream home', doodle: 'Doodle duel', hunt: 'Photo scavenger hunt',
  truths: 'Two truths and a lie', closeup: 'Extreme close-up', finish: 'Finish my drawing', pict: 'Doodle telephone', story: 'One sentence at a time',
  memory: 'Memory match', battle: 'Sea battle', word: 'Word duel', golf: 'Mini golf', tiles: 'Tile rummy',
};

const SHIPS = [4, 3, 3, 2, 2];
const GRID = 7;
const HOLES = 6;
const STORY_LINES = 10;
const JIG = 20;
const JIG_IMAGES = 6;
const rnd = (n: number) => Math.floor(Math.random() * n);
function shuffled<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** green, yellow, grey for each letter of a guess */
function marks(guess: string, word: string) {
  const out = Array(5).fill(0);
  const left: Record<string, number> = {};
  for (let i = 0; i < 5; i++) if (guess[i] === word[i]) out[i] = 2; else left[word[i]] = (left[word[i]] ?? 0) + 1;
  for (let i = 0; i < 5; i++)
    if (!out[i] && left[guess[i]]) {
      out[i] = 1;
      left[guess[i]]--;
    }
  return out;
}

export class Play {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  static label = (kind: string) => LABEL[kind];

  get(me: Slot, kind: string | null) {
    return this.view(me, kind);
  }

  // ---------- rows ----------

  private row(kind: string): Row | undefined {
    return this.sql.exec(`SELECT * FROM plays WHERE kind = ? ORDER BY id DESC LIMIT 1`, kind).toArray()[0];
  }
  private make(kind: string, state: J) {
    this.sql.exec(`INSERT INTO plays (kind, state, created, updated) VALUES (?, ?, ?, ?)`, kind, JSON.stringify(state), Date.now(), Date.now());
    // old finished rounds don't pile up for ever
    this.sql.exec(`DELETE FROM plays WHERE kind = ? AND id NOT IN (SELECT id FROM plays WHERE kind = ? ORDER BY id DESC LIMIT 40)`, kind, kind);
    return this.row(kind)!;
  }
  private save(id: unknown, state: J, over = false) {
    this.sql.exec(`UPDATE plays SET state = ?, updated = ?, over = ? WHERE id = ?`, JSON.stringify(state), Date.now(), over ? 1 : 0, id);
  }
  /** a card that hasn't come up lately */
  private card(kind: string, n: number) {
    const recent = new Set(
      this.sql.exec(`SELECT state FROM plays WHERE kind = ? ORDER BY id DESC LIMIT ?`, kind, Math.min(n - 1, 30)).toArray().map((r) => JSON.parse(r.state as string).p),
    );
    let p = rnd(n);
    for (let i = 0; i < 50 && recent.has(p); i++) p = rnd(n);
    return p;
  }
  private fresh(kind: string, last?: Row): J {
    const prev: J | null = last ? JSON.parse(last.state as string) : null;
    const turn: Slot = prev?.first ? other(prev.first) : 'a';
    if (DUO[kind]) return { p: this.card(kind, DUO[kind].cards), a: null, b: null };
    switch (kind) {
      case 'truths': case 'closeup': case 'finish':
        return { first: turn };
      case 'pict':
        return { first: turn, p: this.card(kind, WORDS.length) };
      case 'story':
        return { first: turn, p: this.card(kind, STORY_OPENERS.length), lines: [] };
      case 'memory':
        return { first: turn, turn, cards: shuffled([...Array(8).keys(), ...Array(8).keys()]), found: Array(16).fill(null), flip: [] };
      case 'battle':
        return { v: 2, first: turn, turn, fleet: { a: null, b: null }, shots: { a: [], b: [] } };
      case 'word':
        return { first: turn, p: this.card(kind, FIVES.length), g: { a: [], b: [] } };
      case 'jigsaw': {
        let perm = shuffled([...Array(JIG).keys()]);
        while (perm.every((v, i) => v === i)) perm = shuffled(perm);
        return { first: turn, p: prev ? (prev.p + 1) % JIG_IMAGES : 0, perm, moves: 0 };
      }
      case 'island':
        return { name: '', cells: Array(49).fill(-1) };
      case 'golf':
        return { first: turn, s: { a: [], b: [] } };
      case 'escape':
        return { first: turn, stage: 0, tries: 0, start: Date.now(), end: null };
      case 'tiles': {
        const pool = shuffled([...Array(TILES).keys()]);
        return { first: turn, turn, racks: { a: pool.splice(0, 14), b: pool.splice(0, 14) }, pool, table: [], melded: { a: false, b: false }, moves: 0, passes: 0, last: [], winner: null };
      }
    }
    throw new HttpError(400, 'Unknown game');
  }
  private current(kind: string) {
    if (!DUO[kind] && !RELAY.includes(kind) && !BOARD.includes(kind)) throw new HttpError(400, 'Unknown game');
    const r = this.row(kind) ?? this.make(kind, this.fresh(kind));
    let st = JSON.parse(r.state as string) as J;
    // the sea got bigger: a round begun on the old small sea starts over
    if (kind === 'battle' && !r.over && st.v !== 2) {
      st = this.fresh(kind);
      this.save(Number(r.id), st);
    }
    return { id: Number(r.id), over: !!r.over, st };
  }

  // ---------- moves ----------

  post(path: string, me: Slot, body: Body) {
    if (path === '/claw') {
      const prize = int(body.prize);
      if (prize < 0 || prize > 80) throw new HttpError(400, 'Bad request');
      this.sql.exec(`INSERT INTO prizes (slot, prize, at) VALUES (?, ?, ?)`, me, prize, Date.now());
      return this.view(me, 'claw');
    }
    const kind = String(body.kind);
    const g = this.current(kind);
    const { st } = g;
    const fresh = () => this.view(me, kind);
    if (path === '/next') {
      // if the other one already dealt the next round, just show it
      if (g.id === int(body.after) && (g.over || body.force === true)) this.make(kind, this.fresh(kind, this.row(kind)));
      return fresh();
    }
    if (g.id !== int(body.id)) throw new HttpError(409, 'That round is over. Here is the new one!');
    if (g.over && kind !== 'island') throw new HttpError(409, 'That round is over');
    const them = other(me);
    if (DUO[kind]) {
      if (path === '/skip') {
        // a different card, only while neither of you has answered this one
        if (kind === 'rps') throw new HttpError(404, 'Not found');
        if (st.a != null || st.b != null) throw new HttpError(409, 'One of you already answered this one');
        st.p = this.card(kind, DUO[kind].cards);
        this.save(g.id, st);
        return fresh();
      }
      if (path !== '/answer') throw new HttpError(404, 'Not found');
      if (st[me] != null) throw new HttpError(409, 'You already answered this one');
      st[me] = DUO[kind].check(body.value);
      this.save(g.id, st, st[them] != null);
      return fresh();
    }
    switch (`${kind}${path}`) {
      // ----- two truths and a lie -----
      case 'truths/set': {
        if (st.first !== me || st.s) throw new HttpError(409, 'Not your turn');
        const s = Array.isArray(body.s) ? body.s : [];
        if (s.length !== 3) throw new HttpError(400, 'Write all three');
        st.s = s.map((x) => line(x, 140, 'all three'));
        st.lie = choice(3)(body.lie);
        break;
      }
      case 'truths/guess':
        if (st.first === me || !st.s || st.pick != null) throw new HttpError(409, 'Not your turn');
        st.pick = choice(3)(body.pick);
        return this.done(g.id, st, fresh);
      // ----- extreme close-up -----
      case 'closeup/set':
        if (st.first !== me || st.close) throw new HttpError(409, 'Not your turn');
        st.close = snap(body.close);
        st.full = snap(body.full);
        st.answer = line(body.answer, 60, 'what it is');
        break;
      case 'closeup/guess':
        if (st.first === me || !st.close || st.guess != null) throw new HttpError(409, 'Not your turn');
        st.guess = line(body.text, 60, 'your guess');
        break;
      case 'closeup/judge': case 'pict/judge':
        if (st.first !== me || st.guess == null || st.ok != null) throw new HttpError(409, 'Not your turn');
        st.ok = body.ok === true;
        return this.done(g.id, st, fresh);
      // ----- finish my drawing -----
      case 'finish/set':
        if (st.first !== me || st.start) throw new HttpError(409, 'Not your turn');
        st.start = drawing(body.drawing);
        break;
      case 'finish/finish':
        if (st.first === me || !st.start || st.end) throw new HttpError(409, 'Not your turn');
        st.end = drawing(body.drawing);
        st.title = line(body.title, 60, 'a title');
        return this.done(g.id, st, fresh);
      // ----- doodle telephone -----
      case 'pict/skip':
        if (st.first !== me || st.drawing) throw new HttpError(409, 'Not your turn');
        st.p = this.card(kind, WORDS.length);
        break;
      case 'pict/set':
        if (st.first !== me || st.drawing) throw new HttpError(409, 'Not your turn');
        st.drawing = drawing(body.drawing);
        break;
      case 'pict/guess': {
        if (st.first === me || !st.drawing || st.guess != null) throw new HttpError(409, 'Not your turn');
        st.guess = line(body.text, 40, 'your guess');
        const tidy = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '').replace(/s$/, '');
        if (tidy(st.guess) === tidy(WORDS[st.p])) {
          st.ok = true;
          return this.done(g.id, st, fresh);
        }
        break;
      }
      // ----- one sentence at a time -----
      case 'story/skip':
        if (st.first !== me || st.lines.length) throw new HttpError(409, 'The story has already started');
        st.p = this.card(kind, STORY_OPENERS.length);
        break;
      case 'story/line': {
        const turn = st.lines.length ? other(st.lines[st.lines.length - 1].by) : st.first;
        if (turn !== me) throw new HttpError(409, "It's not your turn yet");
        st.lines.push({ by: me, text: line(body.text, 220, 'your sentence') });
        if (st.lines.length >= STORY_LINES) return this.done(g.id, st, fresh);
        break;
      }
      // ----- memory match -----
      case 'memory/flip': {
        if (st.turn !== me) throw new HttpError(409, "It's not your turn yet");
        if (st.flip.length === 2) st.flip = [];
        const i = int(body.i);
        if (i < 0 || i > 15 || st.found[i] || st.flip.includes(i)) throw new HttpError(409, 'Pick another card');
        st.flip.push(i);
        if (st.flip.length === 2) {
          const [x, y] = st.flip;
          if (st.cards[x] === st.cards[y]) {
            st.found[x] = st.found[y] = me;
            st.flip = [];
            if (st.found.every(Boolean)) return this.done(g.id, st, fresh);
          } else st.turn = them;
        }
        break;
      }
      // ----- sea battle -----
      case 'battle/place': {
        if (st.fleet[me]) throw new HttpError(409, 'Your ships are already out');
        const ships = Array.isArray(body.ships) ? (body.ships as unknown[]) : [];
        const seen = new Set<number>();
        const ok =
          ships.length === SHIPS.length &&
          ships.every((s, k) => {
            const c = Array.isArray(s) ? (s as number[]) : [];
            if (c.length !== SHIPS[k] || c.some((n) => !Number.isInteger(n) || n < 0 || n >= GRID * GRID || seen.has(n))) return false;
            c.forEach((n) => seen.add(n));
            const rows = c.map((n) => Math.floor(n / GRID)), cols = c.map((n) => n % GRID);
            const line = rows.every((r) => r === rows[0]) ? cols : cols.every((x) => x === cols[0]) ? rows : null;
            return !!line && Math.max(...line) - Math.min(...line) === c.length - 1;
          });
        if (!ok) throw new HttpError(400, 'Those ships are in a tangle');
        st.fleet[me] = ships;
        break;
      }
      case 'battle/fire': {
        if (!st.fleet.a || !st.fleet.b) throw new HttpError(409, 'Wait until both fleets are out');
        if (st.turn !== me) throw new HttpError(409, "It's not your turn yet");
        const cell = int(body.cell);
        if (cell < 0 || cell >= GRID * GRID || st.shots[me].includes(cell)) throw new HttpError(409, 'Pick another square');
        st.shots[me].push(cell);
        const all = (st.fleet[them] as number[][]).flat();
        if (all.every((c) => st.shots[me].includes(c))) {
          st.winner = me;
          return this.done(g.id, st, fresh);
        }
        // a hit earns another go; a splash hands the turn over
        if (!all.includes(cell)) st.turn = them;
        break;
      }
      // ----- word duel -----
      case 'word/guess': {
        const word = FIVES[st.p];
        const mine: string[] = st.g[me];
        if (mine.length >= 6 || mine.includes(word)) throw new HttpError(409, 'You have finished this one');
        const guess = String(body.word ?? '').toLowerCase();
        if (!/^[a-z]{5}$/.test(guess)) throw new HttpError(400, 'Five letters, please');
        mine.push(guess);
        const fin = (s: Slot) => st.g[s].length >= 6 || st.g[s].includes(word);
        if (fin('a') && fin('b')) return this.done(g.id, st, fresh);
        break;
      }
      // ----- shared jigsaw -----
      case 'jigsaw/swap': {
        const i = int(body.i), j = int(body.j);
        if (i < 0 || j < 0 || i >= JIG || j >= JIG || i === j) throw new HttpError(400, 'Bad move');
        // the piece you picked may have been moved by the other one: swap by piece, not by place
        if (st.perm[i] !== int(body.pi) || st.perm[j] !== int(body.pj)) break;
        [st.perm[i], st.perm[j]] = [st.perm[j], st.perm[i]];
        st.moves++;
        if (st.perm.every((v: number, k: number) => v === k)) return this.done(g.id, st, fresh);
        break;
      }
      // ----- our island -----
      case 'island/put': {
        const i = int(body.i), v = int(body.v);
        if (i < 0 || i >= 49 || v < -1 || v > 40) throw new HttpError(400, 'Bad move');
        st.cells[i] = v;
        break;
      }
      case 'island/name':
        st.name = line(body.name, 30, 'a name');
        break;
      // ----- mini golf -----
      case 'golf/hole': {
        const mine: number[] = st.s[me];
        if (int(body.n) !== mine.length || mine.length >= HOLES) break;
        mine.push(Math.max(1, Math.min(12, int(body.strokes))));
        if (st.s.a.length >= HOLES && st.s.b.length >= HOLES) return this.done(g.id, st, fresh);
        break;
      }
      // ----- escape the lighthouse -----
      case 'escape/try': {
        if (int(body.stage) !== st.stage) break;
        const code = Array.isArray(body.code) ? body.code.map(String) : [];
        const lock = LOCKS[st.stage];
        if (code.length !== lock.size) throw new HttpError(400, 'Fill in the whole lock');
        if (code.join('|') !== lock.code.join('|')) {
          st.tries++;
          this.save(g.id, st);
          throw new HttpError(400, 'The lock rattles… but stays shut.');
        }
        st.stage++;
        if (st.stage >= LOCKS.length) {
          st.end = Date.now();
          return this.done(g.id, st, fresh);
        }
        break;
      }
      // ----- tile rummy -----
      case 'tiles/draw': {
        if (st.turn !== me) throw new HttpError(409, "It's not your turn yet");
        if (this.tilesDraw(st)) return this.done(g.id, st, fresh);
        break;
      }
      case 'tiles/more': {
        // thirty more seconds, once a turn
        if (st.turn !== me) throw new HttpError(409, "It's not your turn yet");
        if (st.clock && !st.clock.extra) st.clock.extra = TURN_EXTRA;
        break;
      }
      case 'tiles/play': {
        if (st.turn !== me) throw new HttpError(409, "It's not your turn yet");
        if (st.clock && Date.now() > st.clock.since + TURN_MS + st.clock.extra + TURN_GRACE) {
          // too late: the turn becomes a draw
          if (this.tilesDraw(st)) return this.done(g.id, st, fresh);
          break;
        }
        const raw = Array.isArray(body.table) ? (body.table as unknown[]) : [];
        const table = raw.map((gr) => (Array.isArray(gr) ? gr.map(int) : []));
        const flat = table.flat();
        if (flat.length > TILES || flat.some((t) => t < 0 || t >= TILES) || new Set(flat).size !== flat.length) throw new HttpError(400, 'Those tiles are in a tangle');
        const before: number[] = (st.table as number[][]).flat();
        const rack: number[] = st.racks[me];
        const added = flat.filter((t) => !before.includes(t));
        if (before.some((t) => !flat.includes(t)) || added.some((t) => !rack.includes(t))) throw new HttpError(409, 'The table changed. Have another look!');
        if (!added.length) throw new HttpError(400, 'Put a tile down, or draw one');
        const groups = table.map((gr) => arrange(gr));
        if (groups.some((gr) => !gr)) throw new HttpError(400, "One of the groups isn't a run or a set yet");
        if (!st.melded[me]) {
          // the first move: your own tiles only, worth thirty or more
          const same = (x: number[], y: number[]) => x.length === y.length && x.every((t) => y.includes(t));
          let points = 0;
          for (const gr of groups) {
            if (gr!.tiles.every((t) => added.includes(t))) points += gr!.points;
            else if (!(st.table as number[][]).some((old) => same(old, gr!.tiles))) throw new HttpError(400, 'For your first move, leave the tiles on the table as they are');
          }
          if (points < FIRST_MOVE) throw new HttpError(400, `Your first move needs ${FIRST_MOVE} points. That was ${points}`);
          st.melded[me] = true;
        }
        st.table = groups.map((gr) => gr!.tiles);
        st.racks[me] = rack.filter((t) => !added.includes(t));
        st.last = added;
        st.lastBy = me;
        if (st.drew) delete st.drew[me];
        st.moves++;
        st.passes = 0;
        st.clock = null;
        if (!st.racks[me].length) {
          st.winner = me;
          return this.done(g.id, st, fresh);
        }
        st.turn = them;
        break;
      }
      default:
        throw new HttpError(404, 'Not found');
    }
    this.save(g.id, st);
    return fresh();
  }

  private done<T>(id: number, st: J, fresh: () => T) {
    this.save(id, st, true);
    return fresh();
  }

  // ---------- pictures taken for a game ----------

  async addSnap(req: Request) {
    const type = req.headers.get('content-type') ?? '';
    if (type !== 'image/jpeg') throw new HttpError(400, 'That picture could not be read');
    if (Number(req.headers.get('content-length') ?? 0) > 500_000) throw new HttpError(413, 'That picture is too big');
    const data = await req.arrayBuffer();
    if (!data.byteLength || data.byteLength > 500_000) throw new HttpError(413, 'That picture is too big');
    const key = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
    this.sql.exec(`INSERT INTO snaps (key, type, data, created) VALUES (?, ?, ?, ?)`, key, type, data, Date.now());
    // game photos are for the moment: only the newest are kept
    this.sql.exec(`DELETE FROM snaps WHERE key NOT IN (SELECT key FROM snaps ORDER BY created DESC LIMIT 120)`);
    return { key };
  }
  snap(key: string) {
    const r = this.sql.exec(`SELECT type, data FROM snaps WHERE key = ?`, key).toArray()[0];
    if (!r) throw new HttpError(404, 'Not found');
    return new Response(r.data as ArrayBuffer, {
      headers: { 'content-type': r.type as string, 'cache-control': 'private, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' },
    });
  }

  // ---------- whose turn ----------

  /** whose move a game is waiting for, if anyone's */
  private waits(kind: string): Slot | null {
    const r = this.row(kind);
    if (!r || r.over) return null;
    const st: J = JSON.parse(r.state as string);
    if (DUO[kind]) return st.a != null && st.b == null ? 'b' : st.b != null && st.a == null ? 'a' : null;
    const guesser = st.first ? other(st.first as Slot) : null;
    switch (kind) {
      case 'truths': return st.s ? guesser : null;
      case 'closeup': return !st.close ? null : st.guess == null ? guesser : st.first;
      case 'finish': return st.start ? guesser : null;
      case 'pict': return !st.drawing ? null : st.guess == null ? guesser : st.first;
      case 'story': return st.lines.length ? other(st.lines[st.lines.length - 1].by) : null;
      case 'memory': return st.found.some(Boolean) || st.flip.length ? st.turn : null;
      case 'tiles': return st.moves ? st.turn : null;
      case 'battle': return st.fleet.a && st.fleet.b ? (st.shots.a.length + st.shots.b.length ? st.turn : null) : st.fleet.a ? 'b' : st.fleet.b ? 'a' : null;
      case 'word': case 'golf': {
        const fin = (s: Slot) => (kind === 'golf' ? st.s[s].length >= HOLES : st.g[s].length >= 6 || st.g[s].includes(FIVES[st.p]));
        return fin('a') && !fin('b') ? 'b' : fin('b') && !fin('a') ? 'a' : null;
      }
    }
    return null;
  }
  /** the games waiting for this one's move */
  turns(me: Slot) {
    return Object.keys(LABEL).filter((k) => this.waits(k) === me);
  }
  /** the games played lately, newest first (a round only opened, not played, doesn't count) */
  recent(n = 6) {
    return this.sql
      .exec(`SELECT kind, MAX(updated) AS at FROM plays WHERE over = 1 OR updated > created + 1500 GROUP BY kind ORDER BY at DESC LIMIT ?`, n)
      .toArray()
      .map((r) => String(r.kind));
  }

  // ---------- rounds that ended ----------

  /** who won a finished round: a slot, a draw, or null for games nobody wins */
  private winnerOf(kind: string, st: J): Slot | 'draw' | null {
    const pick = (a: number, b: number, low = false) => (a === b ? 'draw' : (low ? a < b : a > b) ? 'a' : 'b');
    const sum = (x: number[]) => x.reduce((n, v) => n + v, 0);
    switch (kind) {
      case 'battle': case 'tiles':
        return st.winner ?? null;
      case 'memory':
        return pick(st.found.filter((f: string) => f === 'a').length, st.found.filter((f: string) => f === 'b').length);
      case 'golf':
        return pick(sum(st.s.a), sum(st.s.b), true);
      case 'word': {
        const word = FIVES[st.p];
        const n = (s: Slot) => (st.g[s].includes(word) ? st.g[s].length : 99);
        return pick(n('a'), n('b'), true);
      }
    }
    return null;
  }

  /** games with a winner whose last round ended in the past week and this one hasn't looked at since */
  ended(me: Slot) {
    const out: { kind: string; id: number; winner: Slot | 'draw' }[] = [];
    for (const kind of ['battle', 'tiles', 'memory', 'golf', 'word']) {
      const r = this.row(kind);
      if (!r || !r.over || Date.now() - Number(r.updated) > 7 * 86400_000) continue;
      const seen = this.sql.exec(`SELECT value FROM meta WHERE key = ?`, `play-seen:${me}:${kind}`).toArray()[0]?.value;
      if (String(seen) === String(r.id)) continue;
      const winner = this.winnerOf(kind, JSON.parse(r.state as string));
      if (winner) out.push({ kind, id: Number(r.id), winner });
    }
    return out;
  }
  private seen(me: Slot, kind: string, id: number) {
    this.sql.exec(`INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)`, `play-seen:${me}:${kind}`, String(id));
  }

  // ---------- what each of you sees ----------

  private past(kind: string, n: number): J[] {
    return this.sql
      .exec(`SELECT id, state FROM plays WHERE kind = ? AND over = 1 ORDER BY id DESC LIMIT ?`, kind, n)
      .toArray()
      .map((r) => ({ id: Number(r.id), ...(JSON.parse(r.state as string) as J) }));
  }

  /** draw a tile (or pass when the bag is empty) and hand the turn over; true when that ends the game */
  private tilesDraw(st: J): boolean {
    const me: Slot = st.turn;
    st.moves++;
    st.last = [];
    st.clock = null;
    if (st.pool.length) {
      const t = st.pool.pop();
      st.racks[me].push(t);
      st.drew = { ...(st.drew ?? {}), [me]: t };
      st.passes = 0;
    } else if (++st.passes >= 2) {
      // nothing left to draw and neither of you can move: the lighter rack wins
      const left = (s: Slot) => (st.racks[s] as number[]).reduce((n, t) => n + cost(t), 0);
      st.winner = left('a') === left('b') ? 'draw' : left('a') < left('b') ? 'a' : 'b';
      return true;
    }
    st.turn = other(me);
    return false;
  }

  /** the turn clock: it starts when the one whose turn it is looks at the table, and a turn left too long becomes a draw */
  private tilesClock(me: Slot) {
    const g = this.current('tiles');
    const { st } = g;
    if (g.over) return;
    if (!st.clock) {
      if (st.turn !== me) return;
      st.clock = { since: Date.now(), extra: 0 };
      this.save(g.id, st);
    } else if (Date.now() > st.clock.since + TURN_MS + st.clock.extra + TURN_GRACE) {
      if (this.tilesDraw(st)) this.save(g.id, st, true);
      else this.save(g.id, st);
    }
  }

  private view(me: Slot, kind: string | null) {
    if (kind === 'tiles') this.tilesClock(me);
    // opening a finished round counts as having seen how it ended
    if (kind && BOARD.includes(kind)) {
      const r = this.row(kind);
      if (r?.over) this.seen(me, kind, Number(r.id));
    }
    const base = { people: this.people(), turns: this.turns(me), waiting: this.turns(other(me)), recent: this.recent(), ended: this.ended(me) };
    if (!kind) return { ...base, kind: null, game: null };
    if (kind === 'claw' || kind === 'shelf') {
      const prizes = this.sql.exec(`SELECT slot, prize, at FROM prizes ORDER BY id`).toArray().map((r) => ({ by: r.slot as Slot, prize: Number(r.prize), at: Number(r.at) }));
      return { ...base, kind, game: { prizes } };
    }
    const g = this.current(kind);
    const { st } = g;
    const them = other(me);
    const head = { id: g.id, over: g.over };
    let game: J;
    if (DUO[kind]) {
      const both = st.a != null && st.b != null;
      const past = this.past(kind, 60);
      const tally =
        kind === 'rps'
          ? { a: past.filter((r) => (r.a - r.b + 3) % 3 === 1).length, b: past.filter((r) => (r.b - r.a + 3) % 3 === 1).length, n: past.length }
          : { same: past.filter((r) => JSON.stringify(r.a) === JSON.stringify(r.b)).length, n: past.length };
      const heavy = kind === 'doodle' || kind === 'hunt';
      game = { ...head, p: st.p, mine: st[me], theirs: both ? st[them] : null, theirsIn: st[them] != null, tally, past: past.slice(both ? 1 : 0, heavy ? 4 : 12) };
    } else {
      switch (kind) {
        case 'truths':
          game = { ...head, first: st.first, s: st.s ?? null, pick: st.pick ?? null, lie: st.first === me || st.pick != null ? (st.lie ?? null) : null };
          break;
        case 'closeup': {
          const open = st.first === me || st.guess != null;
          game = { ...head, first: st.first, close: st.close ?? null, guess: st.guess ?? null, ok: st.ok ?? null, full: open ? (st.full ?? null) : null, answer: open ? (st.answer ?? null) : null };
          break;
        }
        case 'finish':
          game = { ...head, first: st.first, start: st.start ?? null, end: st.end ?? null, title: st.title ?? null };
          break;
        case 'pict':
          game = { ...head, first: st.first, drawing: st.drawing ?? null, guess: st.guess ?? null, ok: st.ok ?? null, p: st.first === me || st.guess != null ? st.p : null };
          break;
        case 'story': {
          const n = st.lines.length;
          game = {
            ...head, first: st.first, p: st.p, count: n, total: STORY_LINES,
            turn: n ? other(st.lines[n - 1].by) : st.first,
            // until the end you only ever see the sentence before yours
            lines: g.over ? st.lines : st.lines.slice(-1),
            past: this.past(kind, 6).filter((r) => r.id !== g.id),
          };
          break;
        }
        case 'memory':
          game = {
            ...head, turn: st.turn, found: st.found, flip: st.flip,
            faces: st.cards.map((c: number, i: number) => (st.found[i] || st.flip.includes(i) ? c : null)),
          };
          break;
        case 'battle': {
          const theirFleet: number[][] | null = st.fleet[them];
          const hit = (s: Slot, fleet: number[][] | null) => st.shots[s].map((c: number) => ({ c, hit: !!fleet?.flat().includes(c) }));
          game = {
            ...head, turn: st.turn, winner: st.winner ?? null, ready: { me: !!st.fleet[me], them: !!theirFleet },
            fleet: st.fleet[me], mine: hit(me, theirFleet), theirs: hit(them, st.fleet[me]),
            // their ships show once they're sunk (or the game is over)
            sunk: (theirFleet ?? []).map((cells, k) => ({ k, cells })).filter((s) => g.over || s.cells.every((c) => st.shots[me].includes(c))),
          };
          break;
        }
        case 'word': {
          const word = FIVES[st.p];
          const fin = (s: Slot) => st.g[s].length >= 6 || st.g[s].includes(word);
          game = {
            ...head,
            mine: st.g[me].map((w: string) => ({ w, m: marks(w, word) })),
            theirs: st.g[them].map((w: string) => ({ w: g.over ? w : null, m: marks(w, word) })),
            done: { me: fin(me), them: fin(them) }, solved: { me: st.g[me].includes(word), them: st.g[them].includes(word) },
            word: fin(me) ? word : null,
          };
          break;
        }
        case 'golf':
          game = { ...head, mine: st.s[me], theirs: g.over || st.s[me].length >= HOLES ? st.s[them] : st.s[them].slice(0, st.s[me].length), theirCount: st.s[them].length };
          break;
        case 'tiles':
          game = {
            ...head, turn: st.turn, table: st.table, rack: st.racks[me], theirCount: st.racks[them].length, pool: st.pool.length, melded: st.melded[me],
            moves: st.moves, last: st.lastBy === me ? [] : st.last, winner: st.winner, drew: st.drew?.[me] ?? null,
            ends: st.clock ? st.clock.since + TURN_MS + st.clock.extra : null, more: !!st.clock && !st.clock.extra,
            // hands are shown once it's over
            theirs: g.over ? st.racks[them] : null,
          };
          break;
        case 'escape':
          game = { ...head, stage: st.stage, tries: st.tries, start: st.start, end: st.end, first: st.first };
          break;
        default:
          game = { ...head, ...st };
      }
    }
    return { ...base, kind, game };
  }
}
