// Questions for "Blind reveal": you both answer in secret, then flip your
// cards together. Most are "this or that", so you can see if you match.
// General, light questions only: anything personal is typed into the app.

export interface RevealQuestion {
  q: string;
  choices?: [string, string];
}

export const REVEAL_QUESTIONS: RevealQuestion[] = [
  { q: 'A lazy Sunday:', choices: ['Movie marathon', 'Long walk outside'] },
  { q: 'Which would you rather have?', choices: ['A cabin in the snow', 'A hut on the beach'] },
  { q: 'Breakfast in bed:', choices: ['Pancakes', 'Eggs and toast'] },
  { q: 'Would you rather…', choices: ['Read minds', 'Be invisible'] },
  { q: 'Dream trip:', choices: ['Big city lights', 'Quiet countryside'] },
  { q: 'Which pet?', choices: ['A cat', 'A dog'] },
  { q: 'Perfect date night:', choices: ['Fancy dinner out', 'Cooking together at home'] },
  { q: 'Pick a superpower:', choices: ['Flying', 'Teleporting'] },
  { q: 'Which is better?', choices: ['Sunrise', 'Sunset'] },
  { q: 'Movie night snack:', choices: ['Popcorn', 'Candy'] },
  { q: 'Would you rather visit…', choices: ['The past', 'The future'] },
  { q: 'On vacation:', choices: ['Plan every day', 'See what happens'] },
  { q: 'Which would you give up first?', choices: ['Coffee', 'Chocolate'] },
  { q: 'Rainy day plan:', choices: ['Blanket and a book', 'Dancing in the rain'] },
  { q: 'Pick a home:', choices: ['Cozy cottage', 'City apartment'] },
  { q: 'Learn something new together:', choices: ['Dancing', 'Cooking'] },
  { q: 'Road trip:', choices: ['Sing-along songs', 'Talking for hours'] },
  { q: 'Would you rather explore…', choices: ['The deep ocean', 'Outer space'] },
  { q: 'Best kind of gift:', choices: ['Something handmade', 'A surprise day out'] },
  { q: 'Morning or night?', choices: ['Early morning', 'Late night'] },
  { q: 'Pick a dessert:', choices: ['Ice cream', 'Cake'] },
  { q: 'A free afternoon in a new city:', choices: ['Museums', 'Street food'] },
  { q: 'At home, you would rather have…', choices: ['A hot tub', 'A movie room'] },
  { q: 'Pick one:', choices: ['Mountains', 'Beach'] },
  { q: 'Weekend away:', choices: ['Camping under the stars', 'A fancy hotel'] },
  { q: 'Which is cozier?', choices: ['A crackling fireplace', 'Rain on the window'] },
  { q: 'Would you rather…', choices: ['Talk to animals', 'Speak every language'] },
  { q: 'Pizza night:', choices: ['Order in', 'Make it ourselves'] },
  { q: 'Music at a party:', choices: ['Dance floor', 'Chill in the corner'] },
  { q: 'Which would you rather win?', choices: ['A trip anywhere', 'A year of free food'] },
  { q: 'Describe a perfect day in three words' },
  { q: 'What song should play when we walk into a room?' },
  { q: 'If we had a café, what would its special drink be called?' },
  { q: 'Name a place you want us to go one day' },
  { q: 'What should we cook together next?' },
  { q: 'Pick a movie for our next movie night' },
  { q: 'One word that describes us' },
  { q: 'Which emoji is your mood today?' },
  { q: 'What would our team name be?' },
  { q: 'A new hobby we should try together' },
];
