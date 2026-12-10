// Talking to the little server that keeps what the two of you share.
// Which of the two seats this device belongs to is remembered on the device;
// the names themselves are only ever stored on the server.

import type { Look } from '../shared/avatar';

export type Slot = 'a' | 'b';
export type People = Partial<Record<Slot, string>>;

// ---------- question rounds (Guess my answer, Blind reveal) ----------

export interface RoundSide {
  answer: string | null;
  guess?: string | null;
  /** was this person's guess right? said by the other person */
  ok?: boolean | null;
}
export interface Round {
  id: number;
  question: string;
  choices: string[] | null;
  askedBy: Slot | null;
  created: number;
  revealed: boolean;
  meDone: boolean;
  youDone: boolean;
  me: RoundSide | null;
  you: RoundSide | null;
}
export interface RoundState {
  people: People;
  round: Round;
  past: Round[];
}

// ---------- imaginary lives ----------

export interface LifeSummary {
  id: number;
  scenario: number | null;
  title: string;
  icon: string;
  created: number;
  total: number;
  a: number;
  b: number;
}
export interface LifePromptState {
  q: string;
  who: boolean;
  me: string | null;
  you: string | null;
  youDone: boolean;
}
export interface Life {
  id: number;
  scenario: number | null;
  title: string;
  icon: string;
  created: number;
  prompts: LifePromptState[];
}

// ---------- today's story ----------

export interface StorySide {
  text: string;
  at: number;
  /** a heart from the other one */
  heart: boolean;
}
export interface StoryDay {
  day: string;
  prompt: string;
  me: StorySide | null;
  you: StorySide | null;
  youDone: boolean;
  /** neither of you has written yet, so the question can still change */
  canSwap?: boolean;
}
export interface StoryState {
  people: People;
  today: StoryDay;
  past: StoryDay[];
}

// ---------- songs ----------

export interface Song {
  id: number;
  title: string;
  artist: string | null;
  link: string | null;
  note: string | null;
  addedBy: Slot;
  created: number;
}

// ---------- around town ----------

export interface HouseState {
  people: People;
  ideas: { id: number; text: string; addedBy: Slot }[];
  done: { id: number; text: string; by: Slot; at: number }[];
  notes: { id: number; from: Slot; text: string; created: number; seen: boolean }[];
  unseen: number;
}
export interface LettersState {
  people: People;
  day: string;
  inbox: { id: number; created: number; openOn: string | null; sealed: boolean; opened: boolean; text: string | null }[];
  sent: { id: number; created: number; openOn: string | null; opened: boolean; text: string }[];
}
export interface Movie {
  id: number;
  title: string;
  note: string | null;
  addedBy: Slot;
  created: number;
  watched: number | null;
  rating: Record<Slot, number | null>;
  review: Record<Slot, string | null>;
}
export interface MoviesState {
  people: People;
  list: Movie[];
  watched: Movie[];
}
export type DreamKind = 'place' | 'do' | 'someday';
export interface Dream {
  id: number;
  text: string;
  kind: DreamKind;
  addedBy: Slot;
  created: number;
  done: number | null;
  doneNote: string | null;
  /** "by when" (YYYY-MM-DD) and how it was picked ("this summer") */
  due: string | null;
  dueLabel: string | null;
  /** the photo-wall picture for when it came true */
  photo: string | null;
  /** a place wish that's been pinned on the globe */
  onGlobe: boolean;
  /** where its star sits in the sky, 0..1 across and down */
  x: number;
  y: number;
}
// ---------- the dream log ----------

export type NightMood = 'sweet' | 'magic' | 'funny' | 'strange' | 'sad' | 'scary';
export type NightShare = 'all' | 'title' | 'me';
export type NightReact = 'aww' | 'whoa' | 'haha' | 'breakfast';
export interface NightDream {
  id: number;
  mine: boolean;
  /** the morning you woke up from it, like 2026-12-09 */
  night: string;
  title: string | null;
  /** null when they'll tell you this one in person */
  text: string | null;
  mood: NightMood | null;
  lucid: boolean;
  recurring: boolean;
  you: boolean;
  share: NightShare;
  at: number;
  edited: boolean;
  /** on your dream: what they left; on theirs: what you left */
  react: NightReact | null;
  note: string | null;
}
export interface NightsState {
  people: People;
  dreams: NightDream[];
  stats: { mine: number; theirs: number; meInTheirs: number; themInMine: number };
}
export type NightDraft = Pick<NightDream, 'night' | 'title' | 'text' | 'mood' | 'lucid' | 'recurring' | 'you' | 'share'> & { id?: number };

export type GameKind = 'ttt' | 'c4';
export interface Game {
  id: number;
  board: string;
  turn: Slot;
  first: Slot;
  winner: Slot | 'draw' | null;
  line: number[] | null;
  last: number | null;
  cols: number;
  rows: number;
  need: number;
}
export interface ArcadeState {
  people: People;
  games: Record<GameKind, Game>;
  wins: Record<GameKind, { a: number; b: number; draw: number }>;
}

// ---------- notifications and the lighthouse lamp ----------

export interface PushState {
  people: People;
  /** the app's public key, for the phone to subscribe with */
  key: string;
  /** how many phones each of you has with notifications on */
  mine: number;
  theirs: number;
}
// ---------- the beach house's newer corners ----------

export interface Capsule {
  id: number;
  title: string;
  openOn: string;
  createdBy: Slot;
  created: number;
  ready: boolean;
  opened: number | null;
  counts: Record<Slot, number>;
  notes: { id: number; from: Slot; text: string; created: number }[] | null;
}
export interface Recipe {
  id: number;
  name: string;
  link: string | null;
  addedBy: Slot;
  created: number;
  made: number | null;
  stars: Record<Slot, number | null>;
}
export interface Photo {
  key: string;
  caption: string | null;
  day: string | null;
  addedBy: Slot;
  created: number;
}
export interface HomeState {
  people: People;
  day: string;
  capsules: Capsule[];
  recipes: Recipe[];
  photos: Photo[];
  pup: { name: string | null; pets: number; treats: number; treated: Record<Slot, boolean> };
}

// ---------- the arcade's newer games ----------

export interface PlayState {
  people: People;
  /** the games waiting for your move */
  turns: string[];
  /** the games waiting for the other one's move */
  waiting: string[];
  /** the games played lately, newest first */
  recent: string[];
  /** games whose last round ended and you haven't looked yet, with who won */
  ended: { kind: string; id: number; winner: Slot | 'draw' }[];
  kind: string | null;
  // each game has its own shape; the game's own code knows it
  game: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

// ---------- the globe at the seaplane dock ----------

export type PinKind = 'been' | 'want' | 'plan';
export interface Pin {
  id: number;
  name: string;
  /** two-letter country code, when we know it */
  cc: string | null;
  lat: number;
  lon: number;
  kind: PinKind;
  note: string | null;
  /** YYYY-MM-DD: when you went, or when you plan to go */
  day: string | null;
  /** a booked trip's rough timing, before there's an exact date ("next summer") */
  rough: string | null;
  addedBy: Slot;
  created: number;
  went: number | null;
}
export interface TravelState {
  people: People;
  pins: Pin[];
}

export interface LightsState {
  people: People;
  /** lights from the other one you haven't seen yet */
  unseen: number;
  /** how many times the newest of them blinks */
  blinks: number;
  last: number | null;
  sentByMe: number;
  sentByYou: number;
  fresh: boolean;
}

// ---------- who is on this phone ----------

const ME_KEY = 'olw.me';

export function me(): Slot | null {
  const v = localStorage.getItem(ME_KEY);
  return v === 'a' || v === 'b' ? v : null;
}
export function setMe(slot: Slot | null) {
  if (slot) localStorage.setItem(ME_KEY, slot);
  else localStorage.removeItem(ME_KEY);
}
export const partnerOf = (s: Slot): Slot => (s === 'a' ? 'b' : 'a');

export class ApiError extends Error {}

/** fetch, but give up after a while instead of spinning forever on a bad connection */
function send(url: string, init: RequestInit, ms = 20_000) {
  const stop = new AbortController();
  const t = setTimeout(() => stop.abort(), ms);
  return fetch(url, { ...init, signal: stop.signal }).finally(() => clearTimeout(t));
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await send(
      `/api${path}`,
      body === undefined
        ? { cache: 'no-store' }
        : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) },
    );
  } catch {
    throw new ApiError("Couldn't reach the café. Check the internet and try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new ApiError(data?.error ?? "Couldn't reach the café. Try again in a moment.");
  return data as T;
}

/** the question games share the same moves */
function rounds(area: string) {
  return {
    get: (me: Slot) => call<RoundState>(`/${area}?me=${me}`),
    answer: (me: Slot, round: Round, fields: Record<string, string>) =>
      call<RoundState>(`/${area}/answer`, { me, round: round.id, question: round.question, ...fields }),
    judge: (me: Slot, round: number, right: boolean) => call<RoundState>(`/${area}/judge`, { me, round, right }),
    next: (me: Slot, after: number) => call<RoundState>(`/${area}/next`, { me, after }),
    skip: (me: Slot, round: number) => call<RoundState>(`/${area}/skip`, { me, round }),
    ask: (me: Slot, after: number, text: string) => call<RoundState>(`/${area}/ask`, { me, after, text }),
  };
}

export type AdventDoor = { d: number; state: 'wait' | 'ready' | 'open'; mine: string | null; read: boolean; sealed: boolean; theirs: string | null; idea: string | null };
export type AdventState = { people: People; season: boolean; today: number; doors: AdventDoor[] };
export type YearState = {
  people: People;
  year: number;
  counts: { stories: number; letters: number; lights: number; notes: number; dreams: number; games: number; photos: number; songs: number };
  wishes: { text: string; note: string | null }[];
  places: string[];
  movies: { title: string; stars: number | null }[];
  dates: string[];
  recipes: string[];
  photos: { key: string; caption: string | null }[];
  dreamTitles: string[];
};
export type Mood = 'sunny' | 'cozy' | 'busy' | 'tired' | 'blue' | 'missing';
export type Looks = Partial<Record<Slot, Look | null>>;
export type ChatMsg = { id: number; by: Slot; text: string; at: number };
export type HereState = { people: People; looks?: Looks; here: boolean; seen: number | null; unread: number; last: { id: number; text: string } | null };
export type ChatState = HereState & { messages: ChatMsg[]; theirRead: number };
export type CalWho = Slot | 'both';
export interface CalEvent {
  id: number;
  /** whose plan: one of you, or both together */
  who: CalWho;
  title: string;
  /** YYYY-MM-DD, and the last day for a plan that runs several days */
  day: string;
  end: string | null;
  /** HH:MM, for a plan at a time of day */
  time: string | null;
  addedBy: Slot;
}
export interface CalendarState {
  people: People;
  events: CalEvent[];
}
export type CalDraft = { who: CalWho; title: string; day: string; end: string | null; time: string | null };

export type Overview = {
  people: People;
  /** the plans in the next seven days */
  week?: CalEvent[];
  looks: Looks;
  /** is the other one in the app right now? */
  here?: boolean;
  pup: string | null;
  waiting: string[];
  since: number | null;
  away: { icon: string; text: string; at: number; go?: string; plain?: boolean }[];
  mood: { me: { m: Mood; at: number } | null; them: { m: Mood; at: number } | null };
  them: { seenAt: number | null; wishes: string[]; trip: string | null; dream: { title: string | null; night: string } | null };
  dream: { last: { title: string | null; text: string; night: string } | null; today: boolean };
  us: { scores: { me: number; them: number }; wishes: { done: number; all: number }; places: number; letters: number; dreams: number };
};

export const api = {
  here: (me: Slot) => call<HereState>(`/here?me=${me}`),
  chat: {
    get: (me: Slot, after = 0) => call<ChatState>(`/chat?me=${me}&after=${after}`),
    send: (me: Slot, text: string, after: number) => call<ChatState>('/chat/send', { me, text, after }),
  },
  world: () => call<{ people: People; pup?: string | null; looks?: Looks }>('/world'),
  /** without a slot: take a free seat */
  setName: (name: string, slot?: Slot) => call<{ slot: Slot; people: People }>('/people', { name, slot }),
  news: (me: Slot, day: string) => call<{ people: People; waiting: string[] }>(`/news?me=${me}&day=${day}`),
  guess: rounds('guess'),
  reveal: rounds('reveal'),
  lives: {
    list: (me: Slot) => call<{ people: People; lives: LifeSummary[] }>(`/lives?me=${me}`),
    one: (me: Slot, id: number) => call<{ people: People; life: Life }>(`/lives?me=${me}&id=${id}`),
    start: (me: Slot, pick: { scenario: number } | { title: string }) =>
      call<{ people: People; life: Life }>('/lives/start', { me, ...pick }),
    answer: (me: Slot, life: number, prompt: number, value: string) =>
      call<{ people: People; life: Life }>('/lives/answer', { me, life, prompt, value }),
  },
  story: {
    get: (me: Slot, day: string) => call<StoryState>(`/story?me=${me}&day=${day}`),
    write: (me: Slot, day: string, today: string, text: string) =>
      call<StoryState>('/story/write', { me, day, today, text }),
    heart: (me: Slot, day: string, today: string, on: boolean) =>
      call<StoryState>('/story/heart', { me, day, today, on }),
    swap: (me: Slot, day: string) => call<StoryState>('/story/swap', { me, day, today: day }),
  },
  house: {
    get: (me: Slot) => call<HouseState>(`/house?me=${me}`),
    idea: (me: Slot, text: string) => call<HouseState>('/house/idea', { me, text }),
    removeIdea: (me: Slot, id: number) => call<HouseState>('/house/idea-remove', { me, id }),
    done: (me: Slot, text: string) => call<HouseState>('/house/done', { me, text }),
    undone: (me: Slot, id: number) => call<HouseState>('/house/undone', { me, id }),
    note: (me: Slot, text: string) => call<HouseState>('/house/note', { me, text }),
    seen: (me: Slot) => call<HouseState>('/house/seen', { me }),
    import: (me: Slot, ideas: string[], notes: { text: string; at: number }[]) =>
      call<HouseState>('/house/import', { me, ideas, notes }),
  },
  letters: {
    get: (me: Slot, day: string) => call<LettersState>(`/letters?me=${me}&day=${day}`),
    send: (me: Slot, day: string, text: string, openOn: string | null) =>
      call<LettersState>('/letters/send', { me, day, text, openOn }),
    open: (me: Slot, day: string, id: number) => call<LettersState>('/letters/open', { me, day, id }),
  },
  movies: {
    get: (me: Slot) => call<MoviesState>(`/movies?me=${me}`),
    add: (me: Slot, title: string, note: string) => call<MoviesState>('/movies/add', { me, title, note }),
    remove: (me: Slot, id: number) => call<MoviesState>('/movies/remove', { me, id }),
    watched: (me: Slot, id: number, on: boolean) => call<MoviesState>('/movies/watched', { me, id, on }),
    rate: (me: Slot, id: number, rating: number, review?: string) =>
      call<MoviesState>('/movies/rate', { me, id, rating, review }),
  },
  dreams: {
    get: (me: Slot) => call<{ people: People; dreams: Dream[] }>(`/dreams?me=${me}`),
    add: (me: Slot, text: string, kind: DreamKind, at?: { x: number; y: number }) =>
      call<{ people: People; dreams: Dream[] }>('/dreams/add', { me, text, kind, ...at }),
    done: (me: Slot, id: number, on: boolean, note?: string) =>
      call<{ people: People; dreams: Dream[] }>('/dreams/done', { me, id, on, note }),
    remove: (me: Slot, id: number) => call<{ people: People; dreams: Dream[] }>('/dreams/remove', { me, id }),
    update: (me: Slot, id: number, change: { due?: string | null; dueLabel?: string | null; photo?: string | null; note?: string | null; globe?: boolean }) =>
      call<{ people: People; dreams: Dream[] }>('/dreams/update', { me, id, ...change }),
  },
  arcade: {
    get: (me: Slot) => call<ArcadeState>(`/arcade?me=${me}`),
    move: (me: Slot, kind: GameKind, game: number, cell: number) =>
      call<ArcadeState>('/arcade/move', { me, kind, game, cell }),
    again: (me: Slot, kind: GameKind, after: number) => call<ArcadeState>('/arcade/new', { me, kind, after }),
  },
  push: {
    get: (me: Slot) => call<PushState>(`/push?me=${me}`),
    subscribe: (me: Slot, sub: PushSubscriptionJSON) => call<PushState>('/push/subscribe', { me, sub }),
    unsubscribe: (me: Slot, endpoint: string) => call<PushState>('/push/unsubscribe', { me, endpoint }),
    test: (me: Slot) => call<PushState>('/push/test', { me }),
  },
  home: {
    get: (me: Slot, day: string) => call<HomeState>(`/home?me=${me}&day=${day}`),
    post: (me: Slot, day: string, path: string, body: Record<string, unknown> = {}) => call<HomeState>(`/home/${path}`, { me, day, ...body }),
    /** pin a picture on the wall: the picture itself is sent, not text */
    async photo(me: Slot, today: string, blob: Blob, caption: string, day: string): Promise<HomeState> {
      const q = new URLSearchParams({ me, today, day });
      let res: Response;
      try {
        res = await send(
          `/api/photo?${q}`,
          { method: 'POST', headers: { 'content-type': blob.type, 'x-caption': encodeURIComponent(caption) }, body: blob },
          60_000,
        );
      } catch {
        throw new ApiError("Couldn't send the photo. Check the internet and try again.");
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) throw new ApiError(data?.error ?? "Couldn't send the photo. Try again in a moment.");
      return data as HomeState;
    },
  },
  play: {
    get: (me: Slot, kind: string | null) => call<PlayState>(`/play?me=${me}${kind ? `&kind=${kind}` : ''}`),
    post: (me: Slot, path: string, body: Record<string, unknown>) => call<PlayState>(`/play/${path}`, { me, ...body }),
    /** a photo taken for a game; gives back its key */
    async snap(me: Slot, blob: Blob): Promise<string> {
      let res: Response;
      try {
        res = await send(`/api/snap?me=${me}`, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: blob }, 60_000);
      } catch {
        throw new ApiError("Couldn't send the photo. Check the internet and try again.");
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.key) throw new ApiError(data?.error ?? "Couldn't send the photo. Try again in a moment.");
      return data.key as string;
    },
  },
  /** a spoken note (a small WAV) comes back as words */
  async dictate(wav: Blob): Promise<string> {
    let res: Response;
    try {
      res = await send('/api/dictate', { method: 'POST', headers: { 'content-type': 'audio/wav' }, body: wav }, 60_000);
    } catch {
      throw new ApiError("Couldn't send that. Check the internet and try again.");
    }
    const data = await res.json().catch(() => null);
    if (!res.ok || typeof data?.text !== 'string') throw new ApiError(data?.error ?? "Couldn't write that down. Try again in a moment.");
    return data.text as string;
  },
  /** a dream in its spoken form comes back tidied: a name, its key moments, and the same words made easy to read */
  async tidy(text: string): Promise<{ title: string; moments: string[]; story: string }> {
    let res: Response;
    try {
      res = await send('/api/tidy', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) }, 60_000);
    } catch {
      throw new ApiError("Couldn't reach the tidier. Check the internet and try again.");
    }
    const data = await res.json().catch(() => null);
    if (!res.ok || typeof data?.story !== 'string') throw new ApiError(data?.error ?? "Couldn't tidy that. Try again in a moment.");
    return data;
  },
  travel: {
    get: (me: Slot) => call<TravelState>(`/travel?me=${me}`),
    add: (me: Slot, pin: { name: string; cc: string | null; lat: number; lon: number; kind: PinKind }) =>
      call<TravelState>('/travel/add', { me, ...pin }),
    update: (me: Slot, id: number, change: { kind?: PinKind; day?: string | null; rough?: string | null; note?: string | null }) =>
      call<TravelState>('/travel/update', { me, id, ...change }),
    remove: (me: Slot, id: number) => call<TravelState>('/travel/remove', { me, id }),
  },
  nights: {
    get: (me: Slot) => call<NightsState>(`/nights?me=${me}`),
    write: (me: Slot, d: NightDraft) => call<NightsState>('/nights/write', { me, ...d }),
    remove: (me: Slot, id: number) => call<NightsState>('/nights/delete', { me, id }),
    react: (me: Slot, id: number, r: { react?: NightReact | null; note?: string | null }) => call<NightsState>('/nights/react', { me, id, ...r }),
    seen: (me: Slot) => call<NightsState>('/nights/seen', { me }),
  },
  year: (me: Slot, day: string) => call<YearState>(`/year?me=${me}&day=${day}`),
  advent: {
    get: (me: Slot, day: string) => call<AdventState>(`/advent?me=${me}&day=${day}`),
    open: (me: Slot, day: string, d: number) => call<AdventState>('/advent/open', { me, day, d }),
    write: (me: Slot, day: string, d: number, text: string) => call<AdventState>('/advent/write', { me, day, d, text }),
  },
  calendar: {
    get: (me: Slot) => call<CalendarState>(`/calendar?me=${me}`),
    add: (me: Slot, e: CalDraft) => call<CalendarState>('/calendar/add', { me, ...e }),
    update: (me: Slot, id: number, e: CalDraft) => call<CalendarState>('/calendar/update', { me, id, ...e }),
    remove: (me: Slot, id: number) => call<CalendarState>('/calendar/remove', { me, id }),
  },
  overview: {
    get: (me: Slot, day: string) => call<Overview>(`/overview?me=${me}&day=${day}`),
    mood: (me: Slot, day: string, mood: Mood | null) => call<Overview>('/overview/mood', { me, day, mood }),
    look: (me: Slot, day: string, look: Look) => call<Overview>('/overview/look', { me, day, look }),
  },
  lights: {
    get: (me: Slot) => call<LightsState>(`/lights?me=${me}`),
    send: (me: Slot, n = 1) => call<LightsState>('/lights/send', { me, n }),
    seen: (me: Slot) => call<LightsState>('/lights/seen', { me }),
  },
  songs: {
    list: (me: Slot) => call<{ people: People; songs: Song[] }>(`/songs?me=${me}`),
    add: (me: Slot, song: { title: string; artist?: string; link?: string; note?: string }) =>
      call<{ people: People; songs: Song[] }>('/songs/add', { me, ...song }),
    remove: (me: Slot, id: number) => call<{ people: People; songs: Song[] }>('/songs/remove', { me, id }),
  },
};
