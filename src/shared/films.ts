// Well-loved movies for the projector's suggestions: "title|year|moods".
// Moods: r romance, c comedy, a animated, v adventure, t thriller, s sci-fi,
// f feel-good, w weepy, k spooky, o classic, m musical, y mystery.

const RAW = `
About Time|2013|r f w
The Princess Bride|1987|r v c o
When Harry Met Sally|1989|r c o
Notting Hill|1999|r c
La La Land|2016|r m w
Pride & Prejudice|2005|r o
Before Sunrise|1995|r o
Crazy Rich Asians|2018|r c f
10 Things I Hate About You|1999|r c
The Notebook|2004|r w
Past Lives|2023|r w
Amélie|2001|r c f
Roman Holiday|1953|r o c
Casablanca|1942|r o w
Sleepless in Seattle|1993|r o
You've Got Mail|1998|r c
Eternal Sunshine of the Spotless Mind|2004|r s w
The Big Sick|2017|r c
Palm Springs|2020|r c s
Always Be My Maybe|2019|r c
To All the Boys I've Loved Before|2018|r f
Titanic|1997|r w o
Dirty Dancing|1987|r m o
Moonstruck|1987|r c o
Brooklyn|2015|r w
The Holiday|2006|r c f
Love Actually|2003|r c f
Silver Linings Playbook|2012|r c
A Star Is Born|2018|r m w
Me Before You|2016|r w
Up|2009|a v w f
WALL·E|2008|a s r
Ratatouille|2007|a f c
Spirited Away|2001|a v
Howl's Moving Castle|2004|a r v
My Neighbor Totoro|1988|a f
Kiki's Delivery Service|1989|a f
Coco|2017|a m w
Inside Out|2015|a w f
Tangled|2010|a r m
Moana|2016|a v m
Zootopia|2016|a c y
How to Train Your Dragon|2010|a v f
Spider-Man: Into the Spider-Verse|2018|a v
The Lion King|1994|a m o
Finding Nemo|2003|a v f
Toy Story|1995|a c o
Shrek|2001|a c
Your Name|2016|a r s
Encanto|2021|a m f
Soul|2020|a f
Paddington 2|2017|c f v
The Grand Budapest Hotel|2014|c v
Superbad|2007|c
Bridesmaids|2011|c
Mean Girls|2004|c
Game Night|2018|c t
The Proposal|2009|c r
Booksmart|2019|c
Hunt for the Wilderpeople|2016|c v f
School of Rock|2003|c m f
Mrs. Doubtfire|1993|c f o
Ferris Bueller's Day Off|1986|c o
Groundhog Day|1993|c r o
The Devil Wears Prada|2006|c
Legally Blonde|2001|c f
21 Jump Street|2012|c
Jumanji: Welcome to the Jungle|2017|c v
Free Guy|2021|c s v
Barbie|2023|c f
Chef|2014|c f
Little Miss Sunshine|2006|c f w
The Secret Life of Walter Mitty|2013|v f
Indiana Jones: Raiders of the Lost Ark|1981|v o
Pirates of the Caribbean: The Curse of the Black Pearl|2003|v c
The Lord of the Rings: The Fellowship of the Ring|2001|v o
Jurassic Park|1993|v s o
Back to the Future|1985|v s c o
Top Gun: Maverick|2022|v
Mad Max: Fury Road|2015|v s
The Mummy|1999|v c
National Treasure|2004|v y
Life of Pi|2012|v w
Dune|2021|s v
Interstellar|2014|s w
Inception|2010|s t
The Martian|2015|s f
Arrival|2016|s w
Everything Everywhere All at Once|2022|s c w
Edge of Tomorrow|2014|s v
The Matrix|1999|s o
Her|2013|s r
Ex Machina|2014|s t
E.T. the Extra-Terrestrial|1982|s f o
Knives Out|2019|y c t
Glass Onion|2022|y c
Gone Girl|2014|t y
Parasite|2019|t
Prisoners|2013|t y
Shutter Island|2010|t y
The Prestige|2006|t y
Se7en|1995|t y
Rear Window|1954|t y o
Ocean's Eleven|2001|t c
Baby Driver|2017|t m
The Silence of the Lambs|1991|t k o
Get Out|2017|k t
A Quiet Place|2018|k t
The Sixth Sense|1999|k y
Coraline|2009|k a
Hocus Pocus|1993|k c f
Scream|1996|k y
The Conjuring|2013|k
Ready or Not|2019|k c
The Others|2001|k y
Beetlejuice|1988|k c o
The Shawshank Redemption|1994|w o
Forrest Gump|1994|w f o
Good Will Hunting|1997|w f
Dead Poets Society|1989|w o
Hachi: A Dog's Tale|2009|w
The Pursuit of Happyness|2006|w f
Little Women|2019|w r f
CODA|2021|w f m
Singin' in the Rain|1952|m o f c
Mamma Mia!|2008|m f c
The Greatest Showman|2017|m f
Grease|1978|m r o
The Sound of Music|1965|m o f
Sing Street|2016|m r f
Julie & Julia|2009|f
The Intern|2015|f c
Yes Day|2021|f c
The Hundred-Foot Journey|2014|f r
Sing|2016|a m f
`;

export interface Film {
  title: string;
  year: number;
  moods: string[];
}
export const FILMS: Film[] = RAW.trim()
  .split('\n')
  .map((l) => {
    const [title, year, moods] = l.split('|');
    return { title, year: Number(year), moods: moods.split(' ') };
  });

export const FILM_MOODS: { key: string; label: string }[] = [
  { key: 'r', label: '💕 Romance' },
  { key: 'c', label: '😂 Comedy' },
  { key: 'f', label: '☀️ Feel-good' },
  { key: 'a', label: '✨ Animated' },
  { key: 'v', label: '🗺️ Adventure' },
  { key: 's', label: '🚀 Sci-fi' },
  { key: 'y', label: '🔎 Mystery' },
  { key: 't', label: '😮 Thriller' },
  { key: 'k', label: '👻 Spooky' },
  { key: 'w', label: '🥹 Tearjerker' },
  { key: 'm', label: '🎶 Musical' },
  { key: 'o', label: '🎞️ Classic' },
];
