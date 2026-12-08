// Where everything sits on the island. Coordinates are art pixels in a
// world that is W x H. Positions are "feet": the point that touches the ground.

export const W = 288;
export const H = 640;

export type PlaceId = 'house' | 'cafe' | 'cinema' | 'post' | 'arcade' | 'lighthouse';

export interface PlaceInfo {
  id: PlaceId;
  name: string;
  tagline: string;
  x: number;
  y: number;
  rooms: Array<{ name: string; detail: string }>;
}

export const PLACES: PlaceInfo[] = [
  {
    id: 'lighthouse',
    name: 'Lighthouse',
    tagline: 'Dreams & mysteries',
    x: 226,
    y: 152,
    rooms: [
      { name: 'The lookout', detail: 'A travel map, an adventure passport and a sky full of shared dreams.' },
      { name: "Keeper's room", detail: 'Escape the lighthouse, and messages in bottles.' },
    ],
  },
  {
    id: 'house',
    name: 'Beach house',
    tagline: 'Home & keepsakes',
    x: 140,
    y: 254,
    rooms: [
      { name: 'Kitchen', detail: 'A jar of date ideas you both fill and draw from.' },
      { name: 'Living room', detail: 'A little tray of hugs, kisses and thinking-of-you notes.' },
      { name: 'Attic', detail: 'Trunks, a scrapbook, souvenirs, time capsules and your timeline.' },
    ],
  },
  {
    id: 'cafe',
    name: 'Beach café',
    tagline: 'Questions & little stories',
    x: 52,
    y: 256,
    rooms: [
      { name: 'Blind reveal', detail: 'Answer separately. See both answers once you each have.' },
      { name: 'Guess my answer', detail: 'How well do you know each other today?' },
      { name: 'Imaginary lives', detail: 'Who would we be in another world?' },
      { name: 'Little daily stories', detail: 'A sentence or two about your day, at your own pace.' },
    ],
  },
  {
    id: 'cinema',
    name: 'Cinema',
    tagline: 'Movie nights',
    x: 52,
    y: 376,
    rooms: [
      { name: 'Movie picker', detail: 'Swipe through films and find the ones you both like.' },
      { name: 'Our theater', detail: 'Your own photos and videos on the big screen.' },
      { name: 'Movie-date invitations', detail: 'Pick a time, choose the snacks, send the ticket.' },
    ],
  },
  {
    id: 'post',
    name: 'Post office',
    tagline: 'Letters & parcels',
    x: 144,
    y: 376,
    rooms: [
      { name: 'Postcards', detail: 'A photo and a few words, sent across town.' },
      { name: 'Surprise packages', detail: 'A note, a photo, a voice clip or a real-life coupon.' },
      { name: 'Letters for later', detail: 'Sealed until the day you choose.' },
    ],
  },
  {
    id: 'arcade',
    name: 'Arcade',
    tagline: 'Games for two',
    x: 234,
    y: 376,
    rooms: [
      { name: 'Game cabinets', detail: 'Quick plays, word games, drawing games and more.' },
      { name: 'Scoreboard', detail: 'Wins, draws and bragging rights.' },
      { name: 'Game history', detail: 'Every creation and result, kept.' },
    ],
  },
];

// Path network. Avatars walk along these edges; most are also drawn as streets.
export const NODES: Record<string, [number, number]> = {
  dockEnd: [40, 572],
  dockTop: [40, 420],
  bw98: [98, 420],
  bw190: [190, 420],
  beach: [128, 462],
  beach2: [214, 470],
  st98: [98, 388],
  st190: [190, 388],
  stCinema: [52, 388],
  stPost: [144, 388],
  stArcade: [234, 388],
  up98: [98, 264],
  up190: [190, 264],
  upCafe: [52, 264],
  upHouse: [140, 264],
  upEast: [254, 264],
  lh1: [262, 232],
  lh2: [252, 196],
  lh3: [236, 166],
  // doors
  cafe: [52, 258],
  house: [140, 256],
  cinema: [52, 378],
  post: [144, 378],
  arcade: [234, 378],
  lighthouse: [226, 154],
};

export interface Edge {
  a: string;
  b: string;
  /** width of the drawn street, 0 = not drawn (sand, boardwalk, dock) */
  width: number;
  stairs?: boolean;
}

export const EDGES: Edge[] = [
  { a: 'dockEnd', b: 'dockTop', width: 0 },
  { a: 'dockTop', b: 'bw98', width: 0 },
  { a: 'bw98', b: 'bw190', width: 0 },
  { a: 'bw98', b: 'beach', width: 0 },
  { a: 'bw190', b: 'beach2', width: 0 },
  { a: 'bw98', b: 'st98', width: 7, stairs: true },
  { a: 'bw190', b: 'st190', width: 7, stairs: true },
  { a: 'stCinema', b: 'st98', width: 8 },
  { a: 'st98', b: 'stPost', width: 8 },
  { a: 'stPost', b: 'st190', width: 8 },
  { a: 'st190', b: 'stArcade', width: 8 },
  { a: 'st98', b: 'up98', width: 7 },
  { a: 'st190', b: 'up190', width: 7 },
  { a: 'upCafe', b: 'up98', width: 8 },
  { a: 'up98', b: 'upHouse', width: 8 },
  { a: 'upHouse', b: 'up190', width: 8 },
  { a: 'up190', b: 'upEast', width: 8 },
  { a: 'upEast', b: 'lh1', width: 6, stairs: true },
  { a: 'lh1', b: 'lh2', width: 6, stairs: true },
  { a: 'lh2', b: 'lh3', width: 6, stairs: true },
  { a: 'lh3', b: 'lighthouse', width: 6 },
  { a: 'cafe', b: 'upCafe', width: 6 },
  { a: 'house', b: 'upHouse', width: 6 },
  { a: 'cinema', b: 'stCinema', width: 6 },
  { a: 'post', b: 'stPost', width: 6 },
  { a: 'arcade', b: 'stArcade', width: 6 },
];

export const BOARDWALK = { x: 8, y: 412, w: 272, h: 16 };
export const DOCK = { x: 34, y: 426, w: 13, h: 160 };
export const FERRY_POS = { x: 88, y: 566 };

// Decorations: [kind, x, y, seed]
export type DecorKind = 'pine' | 'tree' | 'palm' | 'bush' | 'lamp' | 'bench' | 'table' | 'mailbox' | 'umbrella' | 'towel' | 'castle' | 'beachboat';

export const DECOR: Array<[DecorKind, number, number, number]> = [
  // northern woods
  ['pine', 30, 96, 1], ['pine', 46, 84, 2], ['pine', 62, 100, 3], ['pine', 22, 124, 4], ['pine', 80, 82, 5],
  ['pine', 98, 96, 6], ['pine', 40, 140, 7], ['pine', 118, 84, 8], ['pine', 136, 100, 9], ['pine', 160, 86, 10],
  ['pine', 176, 104, 11], ['pine', 70, 128, 12], ['pine', 154, 124, 13], ['pine', 192, 92, 14], ['pine', 268, 120, 15],
  ['pine', 20, 170, 16], ['tree', 100, 140, 17], ['tree', 184, 148, 18], ['tree', 128, 150, 19], ['tree', 70, 170, 20],
  ['bush', 200, 170, 21], ['bush', 90, 182, 22], ['bush', 260, 160, 23],
  // between rows
  ['tree', 18, 330, 24], ['tree', 268, 306, 25], ['tree', 96, 238, 26], ['tree', 186, 238, 27],
  ['bush', 112, 250, 28], ['bush', 170, 250, 29], ['bush', 30, 228, 30], ['bush', 86, 312, 31], ['bush', 208, 300, 32],
  ['tree', 120, 308, 33], ['tree', 166, 306, 34], ['bush', 262, 344, 35], ['bush', 16, 360, 36],
  ['tree', 222, 210, 37], ['bush', 240, 236, 38],
  // street furniture
  ['lamp', 76, 262, 0], ['lamp', 206, 262, 0], ['lamp', 76, 386, 0], ['lamp', 206, 386, 0], ['lamp', 116, 386, 0],
  ['lamp', 60, 418, 0], ['lamp', 160, 418, 0], ['lamp', 250, 418, 0], ['lamp', 246, 200, 0],
  ['bench', 118, 274, 0], ['bench', 164, 274, 0], ['bench', 128, 412, 0], ['bench', 222, 412, 0],
  ['table', 30, 292, 1], ['table', 66, 296, 2], ['table', 48, 306, 3],
  ['mailbox', 166, 382, 0],
  // beach
  ['palm', 14, 448, 40], ['palm', 270, 452, 41], ['palm', 246, 440, 42],
  ['umbrella', 150, 458, 43], ['umbrella', 236, 478, 44], ['towel', 160, 470, 45], ['towel', 246, 488, 46],
  ['castle', 196, 476, 0], ['beachboat', 92, 482, 47], ['beachboat', 270, 482, 48],
];
