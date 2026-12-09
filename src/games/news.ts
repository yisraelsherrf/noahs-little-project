// A little nudge in town when the other one left something for you.

import { api, me, partnerOf } from '../net/api';
import { localDay } from '../shared/stories';

export async function cafeNews(): Promise<string | null> {
  const slot = me();
  if (!slot) return null;
  try {
    const { people, waiting } = await api.news(slot, localDay());
    const them = people[partnerOf(slot)] ?? 'Your person';
    if (waiting.length > 1) return `💛 ${them} left you a few things around town. Come see!`;
    if (waiting[0] === 'guess') return `🎲 ${them} answered a question in Guess my answer. Your turn!`;
    if (waiting[0] === 'reveal') return `🕯️ ${them} put a card down in Blind reveal. Your turn!`;
    if (waiting[0] === 'story') return `🥐 ${them} wrote today's story. Write yours to read it!`;
    if (waiting[0] === 'tray') return `💌 ${them} left a note on the love tray at the beach house.`;
    if (waiting[0] === 'bottle') return `🍾 A bottle at the beach house is ready to open!`;
    if (waiting[0] === 'letter') return `📮 A letter from ${them} is waiting at the post office!`;
    if (waiting[0] === 'arcade') return `🕹️ It's your turn at the arcade!`;
  } catch {
    /* no nudge then */
  }
  return null;
}
