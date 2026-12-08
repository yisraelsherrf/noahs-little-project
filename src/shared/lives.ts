// Pretend lives for "Imaginary lives": pick one and fill it in together.
// "who" prompts are answered by picking one of you (or both); the rest are
// written. General ideas only: anything personal is typed into the app.

export interface LifePrompt {
  q: string;
  who?: boolean;
}
export interface Scenario {
  title: string;
  icon: string;
  prompts: LifePrompt[];
}

export const SCENARIOS: Scenario[] = [
  {
    title: 'We run a little bakery by the sea',
    icon: '🥐',
    prompts: [
      { q: "What's our bakery called?" },
      { q: 'Who gets up at 4am to bake?', who: true },
      { q: "What's our best seller?" },
      { q: 'Who chats with every single customer?', who: true },
      { q: 'Who sneaks the broken cookies?', who: true },
      { q: 'What do we do after closing time?' },
    ],
  },
  {
    title: 'We live in a lighthouse',
    icon: '🌊',
    prompts: [
      { q: 'Where in the world is our lighthouse?' },
      { q: 'Who climbs up to light the lamp every night?', who: true },
      { q: "What's our cozy spot inside?" },
      { q: 'Who keeps a diary of every passing ship?', who: true },
      { q: 'What do we do on stormy nights?' },
      { q: 'Who befriends the seagulls?', who: true },
    ],
  },
  {
    title: "We're travelling the world in a camper van",
    icon: '🚐',
    prompts: [
      { q: 'What do we name the van?' },
      { q: 'Who does most of the driving?', who: true },
      { q: 'Where do we go first?' },
      { q: 'Who is in charge of the music?', who: true },
      { q: 'Who gets us a little bit lost?', who: true },
      { q: "What's the best place we park for the night?" },
    ],
  },
  {
    title: 'We own a tiny farm',
    icon: '🐐',
    prompts: [
      { q: 'What animals do we have?' },
      { q: 'Who names every single animal?', who: true },
      { q: 'What do we grow in the garden?' },
      { q: 'Who wakes up with the rooster?', who: true },
      { q: 'Who gets chased by the goat?', who: true },
      { q: 'What do we sell at the farmers market?' },
    ],
  },
  {
    title: 'We run a bookshop with a cat',
    icon: '📚',
    prompts: [
      { q: "What's the cat's name?" },
      { q: "What's the bookshop called?" },
      { q: 'Who reads the books instead of selling them?', who: true },
      { q: 'Who recommends the perfect book to every customer?', who: true },
      { q: "What's in the reading corner?" },
      { q: 'Who does the cat secretly like more?', who: true },
    ],
  },
  {
    title: "We're famous musicians on tour",
    icon: '🎸',
    prompts: [
      { q: "What's our band called?" },
      { q: 'Who sings?', who: true },
      { q: "What's our biggest hit called?" },
      { q: 'Who forgets the words on stage?', who: true },
      { q: 'Who is the fans’ favorite?', who: true },
      { q: 'What do we always do before a show?' },
    ],
  },
  {
    title: 'We live on a houseboat',
    icon: '⛵',
    prompts: [
      { q: 'What river or harbor are we on?' },
      { q: 'What color is our boat?' },
      { q: 'Who steers?', who: true },
      { q: 'Who falls in the water first?', who: true },
      { q: 'What grows in our tiny deck garden?' },
      { q: 'What do we do on a sunny evening?' },
    ],
  },
  {
    title: 'We run a cozy inn in the mountains',
    icon: '🏔️',
    prompts: [
      { q: "What's the inn called?" },
      { q: 'Who cooks for the guests?', who: true },
      { q: 'What is on the menu?' },
      { q: 'Who tells the guests ghost stories by the fire?', who: true },
      { q: 'Who shovels the snow?', who: true },
      { q: "What's special about our inn?" },
    ],
  },
  {
    title: "We're detectives solving a mystery",
    icon: '🔍',
    prompts: [
      { q: 'What mystery are we solving?' },
      { q: 'Who notices the tiny clues?', who: true },
      { q: 'Who does the dramatic reveal?', who: true },
      { q: 'What do we call our detective agency?' },
      { q: 'Who gets distracted by snacks during a stakeout?', who: true },
      { q: 'Who did it?' },
    ],
  },
  {
    title: "We're astronauts on a long space trip",
    icon: '🚀',
    prompts: [
      { q: 'Where are we flying to?' },
      { q: "What's our spaceship called?" },
      { q: 'Who flies the ship?', who: true },
      { q: 'Who talks to the aliens first?', who: true },
      { q: 'What food do we miss most from Earth?' },
      { q: 'Who floats around for fun instead of working?', who: true },
    ],
  },
  {
    title: 'We open a little restaurant',
    icon: '🍝',
    prompts: [
      { q: 'What kind of food do we serve?' },
      { q: "What's the restaurant called?" },
      { q: 'Who is the head chef?', who: true },
      { q: 'Who greets the guests at the door?', who: true },
      { q: "What's our signature dish?" },
      { q: 'Who taste-tests way too much?', who: true },
    ],
  },
  {
    title: 'We live in a treehouse in the forest',
    icon: '🌳',
    prompts: [
      { q: 'How do we get up to the treehouse?' },
      { q: 'What does it look like inside?' },
      { q: 'Who builds the extra rooms?', who: true },
      { q: 'Which forest animals visit us?' },
      { q: 'Who is scared of the owl at night?', who: true },
      { q: 'What do we do on a lazy day up there?' },
    ],
  },
];

/** for a life you dream up yourselves */
export const CUSTOM_PROMPTS: LifePrompt[] = [
  { q: 'Where are we?' },
  { q: 'What does a normal day look like?' },
  { q: 'Who is in charge?', who: true },
  { q: 'Who gets us into trouble?', who: true },
  { q: "What's our home like?" },
  { q: "What's the best part of this life?" },
];

export const promptsFor = (scenario: number | null) =>
  scenario != null && SCENARIOS[scenario] ? SCENARIOS[scenario].prompts : CUSTOM_PROMPTS;
