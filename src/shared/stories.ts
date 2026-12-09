// "Today's story": one little question a day, the same for both of you, to
// tell each other a story from your lives. General prompts only.

export const STORY_PROMPTS = [
  'Tell me about a time you laughed so hard you cried.',
  "What's the best meal you've ever had? Where were you?",
  'Describe your bedroom when you were little.',
  'Tell me about a teacher you still remember.',
  'What was your favorite toy as a kid, and why?',
  'Tell me about a time you got completely lost.',
  "What's a smell that takes you right back to childhood?",
  'Tell me about the best birthday you ever had.',
  'What was the first concert or show you went to?',
  'Tell me about a time you were really proud of yourself.',
  'What did you want to be when you grew up?',
  'Tell me about a trip that changed how you see things.',
  "What's the most embarrassing thing that happened to you at school?",
  'Tell me about a friend you had as a kid.',
  'What was your favorite thing to do on summer holidays?',
  'Tell me about a time something went hilariously wrong.',
  "What's a song that reminds you of a special moment? Tell me the moment.",
  'Tell me about your favorite place to be alone.',
  'What was the best surprise you ever got?',
  'Tell me about a time you were brave.',
  "What's a family tradition you love?",
  'Tell me about the first time you cooked something by yourself.',
  'What was your favorite book or show growing up?',
  'Tell me about a day you wish you could live again.',
  'What was the hardest thing you ever learned to do?',
  'Tell me about a time a stranger was kind to you.',
  'What did you do on rainy days as a kid?',
  'Tell me about a pet you had, or one you always wanted.',
  'What was your first job like?',
  'Tell me about a time you got in trouble as a kid.',
  "What's the most beautiful place you've ever seen?",
  'Tell me about a habit you picked up from your family.',
  'What was the scariest thing you did on purpose?',
  'Tell me about a holiday you remember well.',
  'What made you happy today, even a tiny thing?',
  'Tell me about a time you changed your mind about something big.',
  'What was your favorite snack as a kid?',
  'Tell me about a game you used to play with friends.',
  'What is a small thing that always makes your day better? When did you notice it?',
  'Tell me about the best gift you ever gave someone.',
  'What was a dream you had that you still remember?',
  'Tell me about a moment you felt really at home.',
  'What was the funniest thing you ever saw happen in public?',
  'Tell me about a skill you are secretly proud of.',
  'What did a perfect Saturday look like when you were ten?',
  'Tell me about a time you made a new friend in an unexpected way.',
  'What was the best advice anyone ever gave you?',
  'Tell me about something you collected.',
  'What was the most fun you ever had in the snow, rain or sun?',
  'Tell me about a time you tried something new and loved it.',
  'What is a memory of a grandparent or older relative you love?',
  'Tell me about your favorite outfit ever.',
  'What was the first thing you bought with your own money?',
  'Tell me about a place you used to go all the time.',
  'What was a time you felt completely free?',
  'Tell me about a movie that made a big impression on you.',
  'What is something you used to believe as a kid that was totally wrong?',
  'Tell me about a time you helped someone.',
  'What was your favorite room in the house you grew up in?',
  'Tell me about the best day of this past week.',
];

/** the day number for a date like 2026-12-08 (days since 1970-01-01) */
export function dayNumber(day: string) {
  const [y, m, d] = day.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** today's date where you are, like 2026-12-08 */
export function localDay(date = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

// a fixed shuffled order, so the questions come in a mixed-up sequence
// that is still the same for both of you
const ORDER = (() => {
  const idx = STORY_PROMPTS.map((_, i) => i);
  let seed = 7331;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
})();

/** the day's question; each swap moves to another one far from nearby days */
export function promptForDay(day: string, swaps = 0) {
  const n = dayNumber(day) + swaps * 23;
  return STORY_PROMPTS[ORDER[((n % ORDER.length) + ORDER.length) % ORDER.length]];
}
