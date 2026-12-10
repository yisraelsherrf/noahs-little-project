// The little server behind the app. It only handles /api/... requests: the
// pictures and pages are served straight from the built app.
//
// Everything the two of you save together (your names, game answers,
// stories, songs, notes, letters, lists) lives in one small private database (a Cloudflare
// "Durable Object"), never in this code or the repository.

import { DurableObject } from 'cloudflare:workers';
import { QUESTIONS } from '../src/shared/questions';
import { REVEAL_QUESTIONS } from '../src/shared/reveal';
import { Arcade } from './arcade';
import { Chat } from './chat';
import { Calendar } from './calendar';
import { Dreams } from './dreams';
import { Home } from './home';
import { House } from './house';
import { dayParam, Letters } from './letters';
import { Lights } from './lights';
import { Overview } from './overview';
import { Advent } from './advent';
import { Year } from './year';
import { Nights } from './nights';
import { Lives } from './lives';
import { Movies } from './movies';
import { Play } from './play';
import { type Note, Push } from './push';
import { RoundGame } from './rounds';
import { Songs } from './songs';
import { Stories } from './story';
import { Travel } from './travel';
import { type Body, HttpError, line, other, type People, type Slot, slotOf } from './util';

interface Env {
  ASSETS: Fetcher;
  WORLD: DurableObjectNamespace<World>;
  AI?: { run(model: string, input: Record<string, unknown>): Promise<{ text?: string; response?: unknown }> };
}

const MAX_VOICE = 5_000_000;

/** a spoken note, written down: the sound goes in, the words come out, nothing is stored */
async function dictate(req: Request, env: Env): Promise<Response> {
  const say = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  if (req.method !== 'POST') return say({ error: 'Not found' }, 404);
  if (!env.AI) return say({ error: "Dictation isn't switched on yet" }, 503);
  const buf = new Uint8Array(await req.arrayBuffer());
  if (!buf.length) return say({ error: "That came through empty. Try again?" }, 400);
  if (buf.length > MAX_VOICE) return say({ error: 'That was a long one! Try a shorter piece at a time.' }, 413);
  let b64 = '';
  for (let i = 0; i < buf.length; i += 0x6000) b64 += btoa(String.fromCharCode(...buf.subarray(i, i + 0x6000)));
  try {
    const out = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: b64, vad_filter: true });
    return say({ text: String(out?.text ?? '').replace(/\s+/g, ' ').trim() });
  } catch (e) {
    console.log('dictate failed', String(e));
    return say({ error: "Couldn't write that down just now. Try again in a moment." }, 502);
  }
}

const MAX_TIDY = 3200;
const TIDY_RULES = `You tidy up a dream that someone spoke out loud into their phone. It was written down word for word, so it has filler words, repeats, false starts and missing punctuation.

Give back JSON with exactly these keys:
- "title": a short name for the dream, 2 to 5 words, in sentence case (only the first word capitalised), from their own words.
- "moments": the key moments, in the order they happened. 2 to 5 items. Each one is a short, complete, easy sentence in their voice, like "I was in a train station made of glass." No slashes, no shorthand, no notes.
- "story": the whole dream in THEIR OWN WORDS, cleaned up. Keep "I" and the way they talk. Fix punctuation and small grammar slips. Take out filler words (um, uh, like, you know), repeats and false starts. Break it into short paragraphs of 2 or 3 sentences, separated by a blank line.

Rules:
- Every sentence in "story" must be a cleaned-up version of something they actually said. Never add a sentence, a summary line, a detail, a feeling or a meaning of your own. If in doubt, leave it out.
- Every sentence ends with proper punctuation.
- Keep every detail they did say, even small or strange ones.
- Write in the same language they spoke.
- If it's very short, keep it short.

Example of the story style. Said: "so um I was looking for my keys I think and then uh the the train came". Story: "I was looking for my keys, I think. Then the train came."`;

/** the words of a text that carry meaning, lower-cased, without the little ones */
const meaningful = (t: string) => (t.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? []).map((w) => w.replace(/'s$/, '')).filter((w) => w.length > 3);

/**
 * a safety net under the tidier: drop any sentence it made up. A cleaned-up
 * sentence reuses the speaker's words; one built mostly from new words wasn't said.
 */
function onlyWhatWasSaid(story: string, said: string) {
  const known = new Set(meaningful(said));
  const kept = story
    .split(/\n{2,}/)
    .map((para) =>
      (para.match(/[^.!?…]+[.!?…]*["”']?\s*/g) ?? [para])
        .filter((sentence) => {
          const words = meaningful(sentence);
          const fresh = words.filter((w) => !known.has(w) && !known.has(w.replace(/(ed|ing|s)$/, '')));
          return words.length === 0 || fresh.length <= Math.max(1, words.length * 0.34);
        })
        .join('')
        .trim(),
    )
    .filter(Boolean)
    .join('\n\n');
  return /[\p{L}\p{N}]$/u.test(kept) ? `${kept}.` : kept;
}

/** a spoken dream, tidied: key moments first, then their own words made easy to read */
async function tidy(req: Request, env: Env): Promise<Response> {
  const say = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  if (req.method !== 'POST') return say({ error: 'Not found' }, 404);
  if (!env.AI) return say({ error: "Tidying isn't switched on yet" }, 503);
  const body = (await req.json().catch(() => null)) as { text?: unknown } | null;
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (text.split(/\s+/).length < 6) return say({ error: 'Say a little more first, then tidy it up.' }, 400);
  if (text.length > MAX_TIDY) return say({ error: 'That one is too long to tidy in one go.' }, 413);
  try {
    const out = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
      messages: [
        { role: 'system', content: TIDY_RULES },
        { role: 'user', content: text },
      ],
      max_tokens: 2000,
      temperature: 0,
      response_format: {
        type: 'json_schema',
        json_schema: {
          type: 'object',
          properties: { title: { type: 'string' }, moments: { type: 'array', items: { type: 'string' } }, story: { type: 'string' } },
          required: ['title', 'moments', 'story'],
        },
      },
    });
    let got = out?.response as unknown;
    if (typeof got === 'string') {
      const a = got.indexOf('{'), b = got.lastIndexOf('}');
      got = a >= 0 && b > a ? JSON.parse(got.slice(a, b + 1)) : null;
    }
    const g = got as { title?: unknown; moments?: unknown; story?: unknown } | null;
    const story = typeof g?.story === 'string' ? onlyWhatWasSaid(g.story.replace(/\r/g, '').replace(/[ \t]*\n\s*/g, '\n\n').trim(), text) : '';
    if (!story) throw new Error('nothing came back');
    const moments = Array.isArray(g?.moments) ? g!.moments.filter((m): m is string => typeof m === 'string' && !!m.trim()).map((m) => m.replace(/^[-•*\s]+/, '').trim()).slice(0, 6) : [];
    const title = typeof g?.title === 'string' ? g.title.replace(/^["“]|["”.]$/g, '').trim().slice(0, 80) : '';
    return say({ title, moments, story: story.slice(0, 3000) });
  } catch (e) {
    console.log('tidy failed', String(e));
    return say({ error: "Couldn't tidy that just now. Try again in a moment." }, 502);
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/dictate') return dictate(req, env);
    if (url.pathname === '/api/tidy') return tidy(req, env);
    if (url.pathname.startsWith('/api/')) {
      // one shared world for the two of you
      return env.WORLD.get(env.WORLD.idFromName('world')).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;

const MAX_BODY = 16_000;
const MAX_NAME = 24;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

/** each step adds to the database as the app grows; never change a step once it is live */
const MIGRATIONS = [
  `CREATE TABLE IF NOT EXISTS people (slot TEXT PRIMARY KEY, name TEXT NOT NULL, updated INTEGER NOT NULL);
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
   );`,
  `CREATE TABLE IF NOT EXISTS reveal_rounds (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     question TEXT NOT NULL,
     choices TEXT,
     qindex INTEGER,
     asked_by TEXT,
     created INTEGER NOT NULL,
     a_answer TEXT, a_at INTEGER,
     b_answer TEXT, b_at INTEGER
   );
   CREATE TABLE IF NOT EXISTS lives (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     scenario INTEGER,
     title TEXT NOT NULL,
     icon TEXT NOT NULL,
     started_by TEXT,
     created INTEGER NOT NULL
   );
   CREATE TABLE IF NOT EXISTS life_answers (
     life_id INTEGER NOT NULL,
     prompt INTEGER NOT NULL,
     slot TEXT NOT NULL,
     value TEXT NOT NULL,
     at INTEGER NOT NULL,
     PRIMARY KEY (life_id, prompt, slot)
   );
   CREATE TABLE IF NOT EXISTS stories (
     day TEXT NOT NULL,
     slot TEXT NOT NULL,
     text TEXT NOT NULL,
     at INTEGER NOT NULL,
     heart INTEGER NOT NULL DEFAULT 0,
     PRIMARY KEY (day, slot)
   );
   CREATE TABLE IF NOT EXISTS songs (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     title TEXT NOT NULL,
     artist TEXT,
     link TEXT,
     note TEXT,
     added_by TEXT,
     created INTEGER NOT NULL
   );`,
  `CREATE TABLE IF NOT EXISTS jar_ideas (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, added_by TEXT, created INTEGER NOT NULL);
   CREATE TABLE IF NOT EXISTS jar_done (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, by TEXT, at INTEGER NOT NULL);
   CREATE TABLE IF NOT EXISTS tray_notes (
     id INTEGER PRIMARY KEY AUTOINCREMENT, from_slot TEXT NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL, seen_at INTEGER
   );
   CREATE TABLE IF NOT EXISTS letters (
     id INTEGER PRIMARY KEY AUTOINCREMENT, from_slot TEXT NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL,
     open_on TEXT, opened_at INTEGER
   );
   CREATE TABLE IF NOT EXISTS movies (
     id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, note TEXT, added_by TEXT, created INTEGER NOT NULL,
     watched_at INTEGER, a_rating INTEGER, b_rating INTEGER, a_review TEXT, b_review TEXT
   );
   CREATE TABLE IF NOT EXISTS dreams (
     id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, kind TEXT NOT NULL, added_by TEXT, created INTEGER NOT NULL,
     done_at INTEGER, done_note TEXT
   );
   CREATE TABLE IF NOT EXISTS arcade_games (
     id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, board TEXT NOT NULL, turn TEXT NOT NULL, first TEXT NOT NULL,
     winner TEXT, line TEXT, last INTEGER, created INTEGER NOT NULL, updated INTEGER NOT NULL
   );`,
  `CREATE TABLE IF NOT EXISTS push_subs (
     endpoint TEXT PRIMARY KEY, slot TEXT NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, created INTEGER NOT NULL
   );
   CREATE TABLE IF NOT EXISTS lights (id INTEGER PRIMARY KEY AUTOINCREMENT, from_slot TEXT NOT NULL, created INTEGER NOT NULL, seen_at INTEGER);`,
  // where each dream's star sits in the sky (0..1 across and down)
  `ALTER TABLE dreams ADD COLUMN sx REAL; ALTER TABLE dreams ADD COLUMN sy REAL;`,
  `CREATE TABLE IF NOT EXISTS pins (
     id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, cc TEXT, lat REAL NOT NULL, lon REAL NOT NULL, kind TEXT NOT NULL,
     note TEXT, day TEXT, added_by TEXT, created INTEGER NOT NULL, went_at INTEGER
   );`,
  `CREATE TABLE IF NOT EXISTS capsules (
     id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, open_on TEXT NOT NULL, created_by TEXT, created INTEGER NOT NULL,
     opened_at INTEGER, told_at INTEGER
   );
   CREATE TABLE IF NOT EXISTS capsule_notes (
     id INTEGER PRIMARY KEY AUTOINCREMENT, capsule_id INTEGER NOT NULL, from_slot TEXT NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL
   );
   CREATE TABLE IF NOT EXISTS recipes (
     id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, link TEXT, added_by TEXT, created INTEGER NOT NULL,
     made_at INTEGER, a_rating INTEGER, b_rating INTEGER
   );
   CREATE TABLE IF NOT EXISTS photos (
     id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL UNIQUE, caption TEXT, day TEXT, added_by TEXT, created INTEGER NOT NULL,
     type TEXT NOT NULL, data BLOB NOT NULL
   );`,
  `CREATE TABLE IF NOT EXISTS plays (
     id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, state TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL,
     over INTEGER NOT NULL DEFAULT 0
   );
   CREATE INDEX IF NOT EXISTS plays_kind ON plays (kind, id);
   CREATE TABLE IF NOT EXISTS snaps (key TEXT PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL, created INTEGER NOT NULL);
   CREATE TABLE IF NOT EXISTS prizes (id INTEGER PRIMARY KEY AUTOINCREMENT, slot TEXT NOT NULL, prize INTEGER NOT NULL, at INTEGER NOT NULL);`,
  // a different question for today's story
  `CREATE TABLE IF NOT EXISTS story_swaps (day TEXT PRIMARY KEY, n INTEGER NOT NULL);`,
  // the dream log at the lighthouse
  `CREATE TABLE IF NOT EXISTS nights (
     id INTEGER PRIMARY KEY AUTOINCREMENT, slot TEXT NOT NULL, night TEXT NOT NULL, title TEXT, text TEXT NOT NULL,
     mood TEXT, lucid INTEGER NOT NULL DEFAULT 0, recurring INTEGER NOT NULL DEFAULT 0, you INTEGER NOT NULL DEFAULT 0,
     share TEXT NOT NULL DEFAULT 'all', at INTEGER NOT NULL, updated INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0
   );
   CREATE INDEX IF NOT EXISTS nights_by_night ON nights (night, id);
   CREATE TABLE IF NOT EXISTS night_reacts (
     night_id INTEGER NOT NULL, slot TEXT NOT NULL, react TEXT, note TEXT, at INTEGER NOT NULL, PRIMARY KEY (night_id, slot)
   );`,
  // how many times the lighthouse blinks for a light (a little code between the two of you)
  `ALTER TABLE lights ADD COLUMN n INTEGER NOT NULL DEFAULT 1;`,
  // December doors at the fountain
  `CREATE TABLE IF NOT EXISTS advent (year INTEGER NOT NULL, day INTEGER NOT NULL, slot TEXT NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY (year, day, slot));
   CREATE TABLE IF NOT EXISTS advent_open (year INTEGER NOT NULL, day INTEGER NOT NULL, slot TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (year, day, slot));`,
  // a fresh start before sharing the town: everything from testing goes, except the
  // two names, the dog's name, phones already set up for notifications, the photos
  // on the wall upstairs and the pins on the globe
  `DELETE FROM advent;
   DELETE FROM advent_open;
   DELETE FROM arcade_games;
   DELETE FROM capsule_notes;
   DELETE FROM capsules;
   DELETE FROM dreams;
   DELETE FROM guess_rounds;
   DELETE FROM jar_done;
   DELETE FROM jar_ideas;
   DELETE FROM letters;
   DELETE FROM life_answers;
   DELETE FROM lights;
   DELETE FROM lives;
   DELETE FROM movies;
   DELETE FROM night_reacts;
   DELETE FROM nights;
   DELETE FROM plays;
   DELETE FROM prizes;
   DELETE FROM recipes;
   DELETE FROM reveal_rounds;
   DELETE FROM snaps;
   DELETE FROM songs;
   DELETE FROM stories;
   DELETE FROM story_swaps;
   DELETE FROM tray_notes;
   DELETE FROM meta WHERE key NOT IN ('version', 'vapid', 'pup.name');`,
  // a little chat for the two of you
  `CREATE TABLE IF NOT EXISTS chat (id INTEGER PRIMARY KEY AUTOINCREMENT, slot TEXT NOT NULL, text TEXT NOT NULL, at INTEGER NOT NULL);`,
  // booked trips can say roughly when ("next summer") before there's an exact date
  `ALTER TABLE pins ADD COLUMN rough TEXT;`,
  // wishes: a "by when" (with reminders), a photo once it came true, and whether a place went on the globe
  `ALTER TABLE dreams ADD COLUMN due TEXT;
   ALTER TABLE dreams ADD COLUMN due_label TEXT;
   ALTER TABLE dreams ADD COLUMN photo TEXT;
   ALTER TABLE dreams ADD COLUMN reminded INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE dreams ADD COLUMN on_globe INTEGER NOT NULL DEFAULT 0;`,
  // our calendar: your plans, theirs, and the ones you make together
  `CREATE TABLE IF NOT EXISTS events (
     id INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT NOT NULL, title TEXT NOT NULL, day TEXT NOT NULL,
     end_day TEXT, time TEXT, added_by TEXT NOT NULL, created INTEGER NOT NULL);
   CREATE INDEX IF NOT EXISTS events_day ON events (day);`,
];

export class World extends DurableObject<Env> {
  private sql: SqlStorage;
  private guess: RoundGame;
  private reveal: RoundGame;
  private lives: Lives;
  private stories: Stories;
  private songs: Songs;
  private house: House;
  private home: Home;
  private play: Play;
  private letters: Letters;
  private movies: Movies;
  private dreams: Dreams;
  private arcade: Arcade;
  private push: Push;
  private lights: Lights;
  private nights: Nights;
  private travel: Travel;
  private overview: Overview;
  private advent: Advent;
  private year: Year;
  private chat: Chat;
  private calendar: Calendar;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => this.migrate());
    const people = () => this.people();
    this.guess = new RoundGame(
      this.sql,
      {
        table: 'guess_rounds',
        questions: QUESTIONS.map((q) => ({ q })),
        fields: [
          { name: 'answer', what: 'your answer', max: 200 },
          { name: 'guess', what: 'your guess', max: 200 },
        ],
        judged: 'guess_ok',
      },
      people,
    );
    this.reveal = new RoundGame(
      this.sql,
      {
        table: 'reveal_rounds',
        questions: REVEAL_QUESTIONS,
        fields: [{ name: 'answer', what: 'your answer', max: 200 }],
        choices: true,
      },
      people,
    );
    this.lives = new Lives(this.sql, people);
    this.stories = new Stories(this.sql, people);
    this.songs = new Songs(this.sql, people);
    this.house = new House(this.sql, people);
    this.home = new Home(this.sql, people);
    this.play = new Play(this.sql, people);
    this.letters = new Letters(this.sql, people);
    this.movies = new Movies(this.sql, people);
    this.dreams = new Dreams(this.sql, people);
    this.arcade = new Arcade(this.sql, people);
    this.push = new Push(this.sql, people);
    this.lights = new Lights(this.sql, people);
    this.nights = new Nights(this.sql, people);
    this.travel = new Travel(this.sql, people);
    this.overview = new Overview(this.sql, people);
    this.advent = new Advent(this.sql, people);
    this.year = new Year(this.sql, people);
    this.chat = new Chat(this.sql, people, () => this.overview.looks());
    this.calendar = new Calendar(this.sql, people);
  }

  private migrate() {
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)`);
    const row = this.sql.exec(`SELECT value FROM meta WHERE key = 'version'`).toArray()[0];
    const version = row ? Number(row.value) : 0;
    for (let v = version; v < MIGRATIONS.length; v++) {
      this.ctx.storage.transactionSync(() => {
        this.sql.exec(MIGRATIONS[v]);
        this.sql.exec(`INSERT OR REPLACE INTO meta (key, value) VALUES ('version', ?)`, String(v + 1));
      });
    }
  }

  async fetch(req: Request): Promise<Response> {
    try {
      const url = new URL(req.url);
      const [, , area = '', ...rest] = url.pathname.split('/');
      const sub = rest.length ? `/${rest.join('/')}` : '';
      if (req.method === 'GET') {
        if (area === 'world') return json({ people: this.people(), pup: this.home.pupName(), looks: this.overview.looks() });
        if (area === 'photo') return this.home.photo(rest[0] ?? '');
        if (area === 'snap') return this.play.snap(rest[0] ?? '');
        const me = slotOf(url.searchParams.get('me'));
        if (area === 'guess') return json(this.guess.get(me));
        if (area === 'reveal') return json(this.reveal.get(me));
        if (area === 'lives') return json(this.lives.get(me, url));
        if (area === 'story') return json(this.stories.get(me, url));
        if (area === 'songs') return json(this.songs.get());
        if (area === 'house') return json(this.house.get(me));
        if (area === 'home') return json(this.home.get(me, dayParam(url.searchParams.get('day'))));
        if (area === 'letters') return json(this.letters.get(me, url));
        if (area === 'movies') return json(this.movies.get());
        if (area === 'dreams') return json(this.dreams.get());
        if (area === 'arcade') return json(this.arcade.get(me));
        if (area === 'push') return json(await this.push.get(me));
        if (area === 'lights') return json(this.lights.get(me));
        if (area === 'nights') return json(this.nights.get(me));
        if (area === 'travel') return json(this.travel.get());
        if (area === 'play') return json(this.play.get(me, url.searchParams.get('kind')));
        if (area === 'news') return json(this.news(me, url));
        if (area === 'here') return json(this.chat.status(me));
        if (area === 'chat') return json(this.chat.get(me, Math.max(0, Math.floor(Number(url.searchParams.get('after')) || 0))));
        if (area === 'calendar') return json(this.calendar.get());
        if (area === 'overview') return json(this.dash(me, url));
        if (area === 'year') return json(this.year.get(Number(dayParam(url.searchParams.get('day')).slice(0, 4))));
        if (area === 'advent') return json(this.advent.get(me, dayParam(url.searchParams.get('day'))));
        throw new HttpError(404, 'Not found');
      }
      if (req.method !== 'POST') throw new HttpError(405, 'Not allowed');
      if (area === 'photo') {
        // a picture for the wall upstairs: the picture itself is the body
        const who = slotOf(url.searchParams.get('me'));
        const res = await this.home.addPhoto(who, req, url, dayParam(url.searchParams.get('today')));
        this.notify(other(who), url.origin, (n) => ({ title: '📸 A new photo', body: `${n} pinned a photo on the wall upstairs`, url: '/?at=house-upstairs', tag: 'photo' }));
        return json(res);
      }
      if (area === 'snap') {
        slotOf(url.searchParams.get('me'));
        return json(await this.play.addSnap(req));
      }
      const body = await this.body(req, area === 'play' ? 400_000 : MAX_BODY);
      if (area === 'people') {
        return json(this.setName(body.slot == null ? null : slotOf(body.slot), line(body.name, MAX_NAME, 'a name')));
      }
      const me = slotOf(body.me);
      const origin = url.origin;
      if (area === 'push') return json(await this.push.post(sub, me, body, origin));
      if (area === 'lights') {
        const res = this.lights.post(sub, me, body);
        const blinks = Number(body.n) > 1 ? Math.min(5, Math.floor(Number(body.n))) : 1;
        if (res.fresh) this.notify(other(me), origin, (n) => ({ title: `💛 ${n} is thinking of you`, body: blinks > 1 ? `The lighthouse blinked ${blinks} times, just for you` : 'A light from the lighthouse, just for you', url: '/?at=lighthouse-inside', tag: 'light' }));
        return json(res);
      }
      if (area === 'advent') return json(this.advent.post(sub, me, body, dayParam(body.day)));
      if (area === 'calendar') {
        const res = this.calendar.post(sub, me, body);
        // a plan for the two of you: let the other one know
        if (sub === '/add' && body.who === 'both')
          this.notify(other(me), origin, (n) => ({ title: '📅 A plan for you two', body: `${n} added “${String(body.title ?? '').slice(0, 60)}” to your calendar`, url: '/?cal=1', tag: 'cal' }));
        return json(res);
      }
      if (area === 'chat') {
        const res = this.chat.post(sub, me, body);
        // only ring their phone when they're not in the app to see it
        if (!this.chat.here(other(me))) {
          const t = String(body.text ?? '').trim();
          this.notify(other(me), origin, (n) => ({ title: `💬 ${n}`, body: t.length > 120 ? `${t.slice(0, 117)}…` : t, url: '/?chat=1', tag: 'chat' }));
        }
        return json(res);
      }
      if (area === 'overview') {
        this.overview.post(sub, me, body);
        const u = new URL(url);
        if (typeof body.day === 'string') u.searchParams.set('day', body.day);
        return json(this.dash(me, u));
      }
      if (area === 'nights') {
        const res = this.nights.post(sub, me, body);
        const { told, ping, ...state } = res as typeof res & { ping?: { breakfast?: boolean; note?: string } | null };
        const at = '/?at=lighthouse-inside&open=nights';
        if (told)
          this.notify(other(me), origin, (n) => ({
            title: `🌙 ${n} had a dream`,
            body: told.share === 'title' ? `“${told.title ?? 'A dream'}”. They'll tell you in person` : told.title ? `“${told.title}”` : 'Come and read it in the dream log',
            url: at,
            tag: 'night',
          }));
        if (ping?.breakfast)
          this.notify(other(me), origin, (n) => ({ title: '☕ Tell me over breakfast', body: `${n} wants to hear all about your dream`, url: at, tag: 'night-react' }));
        else if (ping?.note)
          this.notify(other(me), origin, (n) => ({ title: `💭 ${n} has a theory`, body: ping.note!.slice(0, 120), url: at, tag: 'night-react' }));
        return json(state);
      }
      const done = (res: unknown) => {
        // only once it worked: tell the other one
        this.nudge(area, sub, me, body, origin);
        return json(res);
      };
      if (area === 'guess') return done(this.guess.post(sub, me, body));
      if (area === 'reveal') return done(this.reveal.post(sub, me, body));
      if (area === 'lives') return done(this.lives.post(sub, me, body));
      if (area === 'story') return done(this.stories.post(sub, me, body));
      if (area === 'songs') return done(this.songs.post(sub, me, body));
      if (area === 'house') return done(this.house.post(sub, me, body));
      if (area === 'home') {
        const res = this.home.post(sub, me, body, dayParam(body.day));
        if (sub === '/capsule') {
          await this.ctx.storage.put('origin', origin);
          await this.wake();
        }
        this.nudge(area, sub, me, body, origin);
        return json(res);
      }
      if (area === 'letters') return done(this.letters.post(sub, me, body));
      if (area === 'movies') return done(this.movies.post(sub, me, body));
      if (area === 'dreams') {
        const res = this.dreams.post(sub, me, body);
        // a new "by when": the alarm clock may need to ring sooner for its reminder
        if (sub === '/update' && 'due' in body) {
          await this.ctx.storage.put('origin', origin);
          await this.wake();
        }
        return done(res);
      }
      if (area === 'arcade') return done(this.arcade.post(sub, me, body));
      if (area === 'travel') return done(this.travel.post(sub, me, body));
      if (area === 'play') {
        // tell the other one when a game starts waiting for them
        const before = new Set(this.play.turns(other(me)));
        const endedBefore = new Set(this.play.ended(other(me)).map((e) => `${e.kind}:${e.id}`));
        const res = this.play.post(sub, me, body);
        const now = this.play.turns(other(me)).filter((k) => !before.has(k));
        const over = this.play.ended(other(me)).find((e) => !endedBefore.has(`${e.kind}:${e.id}`));
        if (over)
          this.notify(other(me), origin, (n) => ({
            title: over.winner === 'draw' ? '🤝 A draw!' : over.winner === me ? `🏆 ${n} won` : '🏆 You won!',
            body: `${Play.label(over.kind)} is over. Come and see how it ended`,
            url: `/?at=arcade-inside&game=${over.kind}`, tag: `play-${over.kind}`,
          }));
        else if (now.length)
          this.notify(other(me), origin, (n) => ({ title: '🕹️ Your turn', body: `${n} is waiting for you in ${Play.label(now[0])}`, url: `/?at=arcade-inside&game=${now[0]}`, tag: `play-${now[0]}` }));
        return json(res);
      }
      throw new HttpError(404, 'Not found');
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: 'Something went wrong' }, 500);
    }
  }

  private async body(req: Request, max: number): Promise<Body> {
    // say no to anything far too big before reading it (a character can take up to 4 bytes)
    if (Number(req.headers.get('content-length') ?? 0) > max * 4) throw new HttpError(413, 'Too long');
    const raw = await req.text();
    if (raw.length > max) throw new HttpError(413, 'Too long');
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
    const out: People = {};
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

  // ---------- bottles that open on their day ----------

  /** set the alarm clock for the next bottle's day (mid-morning for most of the world's evenings and mornings alike) */
  private async wake() {
    const next = this.home.nextDue();
    const times = [next ? Date.parse(`${next}T14:00:00Z`) : null, this.dreams.nextReminder()].filter((t): t is number => t != null);
    if (!times.length) return this.ctx.storage.deleteAlarm();
    await this.ctx.storage.setAlarm(Math.max(Date.now() + 60_000, Math.min(...times)));
  }

  async alarm() {
    const origin = await this.ctx.storage.get<string>('origin');
    const due = this.home.due(new Date().toISOString().slice(0, 10));
    if (origin) {
      for (const c of due) {
        const note = { title: '🍾 A bottle is ready to open', body: `“${c.title}” can be opened today`, url: '/?at=house-inside', tag: 'bottle' };
        for (const to of ['a', 'b'] as const) this.ctx.waitUntil(this.push.send(to, note, origin).catch((e) => console.warn('notify failed', e)));
      }
      // wishes with a "by when" that's getting close
      for (const w of this.dreams.reminders(Date.now())) {
        const by = w.label ? ` (by ${w.label})` : '';
        const note = {
          title: w.final ? '⭐ A wish is almost due' : '⭐ A wish is coming up',
          body: w.final ? `“${w.text}” is due in a few days${by}` : `Two weeks left for “${w.text}”${by}`,
          url: '/?at=lighthouse-inside',
          tag: `wish-${w.id}`,
        };
        for (const to of ['a', 'b'] as const) this.ctx.waitUntil(this.push.send(to, note, origin).catch((e) => console.warn('notify failed', e)));
      }
    }
    await this.wake();
  }

  // ---------- notifications ----------

  /** send a notification to one person's phones, in the background (the answer doesn't wait for it) */
  private notify(to: Slot, origin: string, make: (fromName: string) => Note) {
    const from = this.people()[other(to)] ?? 'Your person';
    const note = make(from);
    // several of the same thing in a row (five recipes, three letters) ring the phone once
    if (note.tag) {
      const key = `push-last:${to}:${note.tag}`;
      const last = Number(this.sql.exec(`SELECT value FROM meta WHERE key = ?`, key).toArray()[0]?.value ?? 0);
      const now = Date.now();
      if (now - last < 90_000) return;
      this.sql.exec(`INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)`, key, String(now));
    }
    this.ctx.waitUntil(this.push.send(to, note, origin).catch((e) => console.warn('notify failed', e)));
  }

  /** the little things worth a notification for the other one */
  private nudge(area: string, path: string, me: Slot, body: Body, origin: string) {
    const to = other(me);
    if (area === 'house' && path === '/note')
      this.notify(to, origin, (n) => ({ title: '💌 A love note', body: `${n} left something on the love tray`, url: '/?at=house-inside', tag: 'tray' }));
    if (area === 'letters' && path === '/send')
      this.notify(to, origin, (n) => ({
        title: '📮 A letter for you',
        body: body.openOn ? `${n} sent you a letter to open on a special day` : `${n} sent you a letter`,
        url: '/?at=post-inside',
        tag: 'letter',
      }));
    if (area === 'home' && path === '/capsule')
      this.notify(to, origin, (n) => ({ title: '🍾 A new bottle', body: `${n} sealed a bottle to open together. Slip a note inside!`, url: '/?at=house-inside', tag: 'bottle' }));
    if (area === 'home' && path === '/recipe')
      this.notify(to, origin, (n) => ({ title: '🍳 Something to cook', body: `${n} added “${String(body.name).slice(0, 60)}” to the cookbook`, url: '/?at=house-kitchen', tag: 'recipe' }));
    if (area === 'dreams' && path === '/add')
      this.notify(to, origin, (n) => ({ title: '✨ A new star', body: `${n} sent a wish up into the sky`, url: '/?at=lighthouse-inside', tag: 'dream' }));
    if (area === 'travel' && path === '/add')
      this.notify(to, origin, (n) => ({
        title: '📍 A new pin on the globe',
        body: body.kind === 'been' ? `${n} added a place you've been` : body.kind === 'plan' ? `${n} added a booked trip ✈️` : `${n} added a place to go together`,
        url: '/?at=travel-inside',
        tag: 'pin',
      }));
    if (area === 'arcade' && path === '/move')
      this.notify(to, origin, (n) => ({ title: '🕹️ Your turn', body: `${n} made a move at the arcade`, url: '/?at=arcade-inside', tag: 'arcade' }));
  }

  // ---------- what's waiting for you ----------

  /** the dashboard: what's waiting, what happened while you were away, and how your person is doing */
  private dash(me: Slot, url: URL) {
    const day = dayParam(url.searchParams.get('day'));
    return { ...this.overview.get(me, day, url.searchParams.get('mark') !== '0'), waiting: this.news(me, url).waiting, pup: this.home.pupName(), here: this.chat.here(other(me)), week: this.calendar.week(day) };
  }

  /** little things waiting for you at the café, for the nudge when you open the app */
  private news(me: Slot, url: URL) {
    const out: string[] = [];
    const waiting = (s: { round: { meDone: boolean; youDone: boolean } }) => !s.round.meDone && s.round.youDone;
    if (waiting(this.guess.get(me))) out.push('guess');
    if (waiting(this.reveal.get(me))) out.push('reveal');
    const day = url.searchParams.get('day');
    if (day) {
      const t = this.stories.get(me, url).today;
      if (!t.me && t.youDone) out.push('story');
    }
    if (this.house.unseen(me)) out.push('tray');
    if (this.home.ready(dayParam(day))) out.push('bottle');
    if (this.letters.waiting(me, dayParam(day))) out.push('letter');
    if (this.arcade.yourTurn(me).length || this.play.turns(me).length || this.play.ended(me).length) out.push('arcade');
    if (this.nights.waiting(me)) out.push('night');
    if (this.advent.waiting(me, dayParam(day))) out.push('advent');
    return { people: this.people(), waiting: out };
  }
}
