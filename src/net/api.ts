// Talking to the little server that keeps what the two of you share.
// Which of the two seats this device belongs to is remembered on the device;
// the names themselves are only ever stored on the server.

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

async function call<T>(path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(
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

export const api = {
  world: () => call<{ people: People }>('/world'),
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
  },
  songs: {
    list: (me: Slot) => call<{ people: People; songs: Song[] }>(`/songs?me=${me}`),
    add: (me: Slot, song: { title: string; artist?: string; link?: string; note?: string }) =>
      call<{ people: People; songs: Song[] }>('/songs/add', { me, ...song }),
    remove: (me: Slot, id: number) => call<{ people: People; songs: Song[] }>('/songs/remove', { me, id }),
  },
};
