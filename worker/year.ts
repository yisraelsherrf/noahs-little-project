// "Our year": a little storybook made from everything the two of you did in
// the town this year. Nothing new is kept here; it only reads.

import type { People } from './util';

export class Year {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get(year: number) {
    const from = Date.UTC(year, 0, 1) - 14 * 3600_000;
    const to = Date.UTC(year + 1, 0, 1) + 12 * 3600_000;
    const rows = (q: string) => {
      try {
        return this.sql.exec(q, from, to).toArray();
      } catch {
        return [];
      }
    };
    const n = (q: string) => Number(rows(q)[0]?.n ?? 0);
    return {
      people: this.people(),
      year,
      counts: {
        stories: n(`SELECT COUNT(*) AS n FROM stories WHERE at >= ? AND at < ?`),
        letters: n(`SELECT COUNT(*) AS n FROM letters WHERE created >= ? AND created < ?`),
        lights: n(`SELECT COUNT(*) AS n FROM lights WHERE created >= ? AND created < ?`),
        notes: n(`SELECT COUNT(*) AS n FROM tray_notes WHERE created >= ? AND created < ?`),
        dreams: n(`SELECT COUNT(*) AS n FROM nights WHERE share != 'me' AND at >= ? AND at < ?`),
        games: n(`SELECT COUNT(*) AS n FROM plays WHERE over = 1 AND updated >= ? AND updated < ?`) + n(`SELECT COUNT(*) AS n FROM arcade_games WHERE winner IS NOT NULL AND updated >= ? AND updated < ?`),
        photos: n(`SELECT COUNT(*) AS n FROM photos WHERE created >= ? AND created < ?`),
        songs: n(`SELECT COUNT(*) AS n FROM songs WHERE created >= ? AND created < ?`),
      },
      wishes: rows(`SELECT text, done_note FROM dreams WHERE done_at >= ? AND done_at < ? ORDER BY done_at LIMIT 12`).map((r) => ({ text: r.text as string, note: (r.done_note as string | null) ?? null })),
      places: rows(`SELECT name FROM pins WHERE kind = 'been' AND COALESCE(went_at, created) >= ? AND COALESCE(went_at, created) < ? ORDER BY COALESCE(went_at, created) LIMIT 24`).map((r) => r.name as string),
      movies: rows(`SELECT title, a_rating, b_rating FROM movies WHERE watched_at >= ? AND watched_at < ? ORDER BY watched_at LIMIT 16`).map((r) => ({
        title: r.title as string,
        stars: r.a_rating != null && r.b_rating != null ? (Number(r.a_rating) + Number(r.b_rating)) / 2 : ((r.a_rating ?? r.b_rating) as number | null),
      })),
      dates: rows(`SELECT text FROM jar_done WHERE at >= ? AND at < ? ORDER BY at LIMIT 16`).map((r) => r.text as string),
      recipes: rows(`SELECT name FROM recipes WHERE made_at >= ? AND made_at < ? ORDER BY made_at LIMIT 16`).map((r) => r.name as string),
      photos: rows(`SELECT key, caption FROM photos WHERE created >= ? AND created < ? ORDER BY created LIMIT 8`).map((r) => ({ key: r.key as string, caption: (r.caption as string | null) ?? null })),
      dreamTitles: rows(`SELECT title FROM nights WHERE share = 'all' AND title IS NOT NULL AND at >= ? AND at < ? ORDER BY at LIMIT 10`).map((r) => r.title as string),
    };
  }
}
