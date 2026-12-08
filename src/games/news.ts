// A little nudge in town when the other one left something for you at the café.

import { api, me, partnerOf } from '../net/api';
import { localDay } from '../shared/stories';

export async function cafeNews(): Promise<string | null> {
  const slot = me();
  if (!slot) return null;
  try {
    const { people, waiting } = await api.news(slot, localDay());
    const them = people[partnerOf(slot)] ?? 'Your person';
    if (waiting.length > 1) return `☕ ${them} left you a few things at the café. Come see!`;
    if (waiting[0] === 'guess') return `🎲 ${them} answered a question in Guess my answer. Your turn!`;
    if (waiting[0] === 'reveal') return `🕯️ ${them} put a card down in Blind reveal. Your turn!`;
    if (waiting[0] === 'story') return `🥐 ${them} wrote today's story. Write yours to read it!`;
  } catch {
    /* no nudge then */
  }
  return null;
}
