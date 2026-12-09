// Small helpers shared by the server's parts.

export type Slot = 'a' | 'b';
export type People = Partial<Record<Slot, string>>;
export type Row = Record<string, SqlStorageValue>;
export type Body = Record<string, unknown>;

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** a real calendar date written like 2026-12-09 (not 2026-02-31) */
export function isRealDay(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function slotOf(v: unknown): Slot {
  if (v === 'a' || v === 'b') return v;
  throw new HttpError(400, 'Unknown person');
}
export const other = (s: Slot): Slot => (s === 'a' ? 'b' : 'a');

/** a piece of text someone typed: tidied up, not empty and not too long */
export function text(v: unknown, max: number, what: string) {
  const s = typeof v === 'string' ? v.replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim() : '';
  if (!s) throw new HttpError(400, `Please write ${what}`);
  if (s.length > max) throw new HttpError(400, `That ${what} is a bit long`);
  return s;
}

/** the same, but on one line */
export function line(v: unknown, max: number, what: string) {
  return text(typeof v === 'string' ? v.replace(/\s+/g, ' ') : v, max, what);
}

export function int(v: unknown): number {
  const n = Number(v);
  if (!Number.isInteger(n)) throw new HttpError(400, 'Bad request');
  return n;
}
