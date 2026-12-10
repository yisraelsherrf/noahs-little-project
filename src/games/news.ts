// A little nudge in town when the other one left something for you, and
// where to go to see it.

import { api, me, partnerOf } from '../net/api';
import { localDay } from '../shared/stories';

export type News = {
  msg: string;
  /** the scene to walk to and the spot to open there */
  go?: { scene: string; spot: string; place: string };
  /** everything that's waiting, for the little signs around town */
  waiting: string[];
};

/** where each kind of news is waiting */
export const NEWS_AT: Record<string, { scene: string; spot: string; place: string }> = {
  guess: { scene: 'cafe-inside', spot: 'guess', place: 'cafe' },
  reveal: { scene: 'cafe-inside', spot: 'reveal', place: 'cafe' },
  story: { scene: 'cafe-inside', spot: 'story', place: 'cafe' },
  tray: { scene: 'house-inside', spot: 'house:tray', place: 'house' },
  bottle: { scene: 'house-inside', spot: 'bottle:open', place: 'house' },
  letter: { scene: 'post-inside', spot: 'post:mailbox', place: 'post' },
  arcade: { scene: 'arcade-inside', spot: 'arcade:menu', place: 'arcade' },
  night: { scene: 'lighthouse-inside', spot: 'nights:log', place: 'lighthouse' },
  advent: { scene: 'town', spot: 'fountain', place: 'fountain' },
};

/** what's waiting for you; with strict, a failed check throws instead of saying "nothing" */
export async function cafeNews(strict = false): Promise<News | null> {
  const slot = me();
  if (!slot) return null;
  try {
    const { people, waiting } = await api.news(slot, localDay());
    const them = people[partnerOf(slot)] ?? 'Your person';
    const known = waiting.filter((w) => NEWS_AT[w]);
    if (!known.length) return { msg: '', waiting: [] };
    const one = known.length === 1 ? known[0] : null;
    const msg =
      known.length > 1
        ? `💛 ${them} left you a few things around town`
        : one === 'guess'
          ? `🎲 ${them} answered in Guess my answer. Your turn!`
          : one === 'reveal'
            ? `🕯️ ${them} put a card down in Blind reveal. Your turn!`
            : one === 'story'
              ? `🥐 ${them} wrote today's story. Write yours to read it!`
              : one === 'tray'
                ? `💌 ${them} left a note on the love tray`
                : one === 'bottle'
                  ? `🍾 A bottle at the beach house is ready to open!`
                  : one === 'letter'
                    ? `📮 A letter from ${them} is waiting at the post office`
                    : one === 'night'
                      ? `🌙 ${them} wrote down a dream`
                      : one === 'advent'
                        ? `🎄 Today's door at the fountain is ready to open`
                      : `🕹️ It's your turn at the arcade!`;
    return { msg, go: NEWS_AT[known[0]], waiting: known };
  } catch (e) {
    if (strict) throw e;
    return null;
  }
}
