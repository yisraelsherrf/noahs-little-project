// Talking to the little server that keeps what the two of you share.
// Which of the two seats this device belongs to is remembered on the device;
// the names themselves are only ever stored on the server.

export type Slot = 'a' | 'b';
export type People = Partial<Record<Slot, string>>;

export interface GuessSide {
  answer: string | null;
  guess: string | null;
  /** was this person's guess right? decided by the other person */
  guessOk: boolean | null;
}
export interface GuessRound {
  id: number;
  question: string;
  askedBy: Slot | null;
  created: number;
  revealed: boolean;
  meDone: boolean;
  youDone: boolean;
  me: GuessSide | null;
  you: GuessSide | null;
}
export interface GuessState {
  people: People;
  round: GuessRound;
  past: GuessRound[];
}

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
    res = await fetch(`/api${path}`, body === undefined
      ? { cache: 'no-store' }
      : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new ApiError("Couldn't reach the café. Check the internet and try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new ApiError(data?.error ?? "Couldn't reach the café. Try again in a moment.");
  return data as T;
}

export const api = {
  world: () => call<{ people: People }>('/world'),
  /** without a slot: take a free seat */
  setName: (name: string, slot?: Slot) => call<{ slot: Slot; people: People }>('/people', { name, slot }),
  guess: (me: Slot) => call<GuessState>(`/guess?me=${me}`),
  answer: (me: Slot, round: GuessRound, answer: string, guess: string) =>
    call<GuessState>('/guess/answer', { me, round: round.id, question: round.question, answer, guess }),
  judge: (me: Slot, round: number, right: boolean) => call<GuessState>('/guess/judge', { me, round, right }),
  next: (me: Slot, after: number) => call<GuessState>('/guess/next', { me, after }),
  skip: (me: Slot, round: number) => call<GuessState>('/guess/skip', { me, round }),
  ask: (me: Slot, after: number, text: string) => call<GuessState>('/guess/ask', { me, after, text }),
};
