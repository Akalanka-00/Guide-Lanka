import { photo, places, unsplash } from './places';

const trincomalee = {
  id: 'trincomalee',
  alt: 'White sand and clear water at Pigeon Island near Trincomalee',
  focus: '50% 70%',
  ...photo('trincomalee', [900, 1280]),
  // This licence requires a visible credit wherever the photo is shown.
  credit: {
    author: 'Luboš Holič',
    source: 'https://commons.wikimedia.org/wiki/File:Pigeon_Island_Nature_Trail,_Sri_Lanka_-_panoramio.jpg',
    licence: 'CC BY-SA 3.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
  },
};

// Photos for places that are not in the carousel. Each one was taken at the place it shows.
const morePhotos = [
  {
    id: 'jaffna',
    alt: 'Old walls and a stone arch in the grass at Jaffna Fort, in low sun',
    focus: '50% 50%',
    credit: unsplash('eshan007', 'Z3XO2B2Db7Q'),
  },
  {
    id: 'arugamBay',
    alt: 'Surfers walking along the beach at Arugam Bay as the sun goes down',
    focus: '6% 50%',
    credit: unsplash('philippcamera', 'xiv45ieF41A'),
  },
  {
    id: 'minneriya',
    alt: 'Elephants feeding in the green grass at Minneriya',
    focus: '55% 50%',
    credit: unsplash('itsmepodda', 'd8Lw4p8MVOg'),
  },
  {
    id: 'udawalawe',
    alt: 'Four elephants walking through shallow water in Udawalawe National Park',
    focus: '60% 50%',
    credit: unsplash('shyam_lab', 'nDrkDvdC9kU'),
  },
  {
    id: 'kumana',
    alt: 'An elephant standing in a lagoon full of water lilies at Kumana',
    focus: '68% 60%',
    credit: unsplash('naveensnaidu25', '0l-K9WkkSxA'),
  },
  {
    id: 'anuradhapura',
    alt: 'The white Ruwanwelisaya stupa above the trees in Anuradhapura',
    focus: '44% 50%',
    credit: unsplash('ishan629', 'fQe-2x2YflU'),
  },
  {
    id: 'polonnaruwa',
    alt: 'Stone steps and carved guard stones at the round Vatadage temple in Polonnaruwa',
    focus: '55% 50%',
    credit: unsplash('sunethsilva', 'vuVmWNtLAaY'),
  },
  {
    id: 'hikkaduwa',
    alt: 'A rope swing hanging from a palm tree over the beach at Hikkaduwa',
    focus: '40% 50%',
    credit: unsplash('achrefkachti', 'P7sT0tzukYk'),
  },
  {
    id: 'negombo',
    alt: 'A painted fishing boat on the sand at Negombo at sunset',
    focus: '62% 50%',
    credit: unsplash('florianwehde', 'szpz0b1Q6IE'),
  },
  {
    id: 'adamsPeak',
    alt: 'The dark shape of Adam’s Peak against a purple sky, with lights on the path',
    focus: '88% 50%',
    credit: unsplash('nappy', 'TsLIyTDgkkY'),
  },
  {
    id: 'wilpattu',
    alt: 'A bare white tree in golden grass beside a lake in Wilpattu National Park',
    focus: '50% 50%',
    credit: unsplash('senux', 'Gh_xTWm4y-U'),
  },
  {
    id: 'pasikudah',
    alt: 'The front of a blue boat on calm water near Pasikudah',
    focus: '65% 50%',
    credit: unsplash('melishad', 'gksnjxD83cI'),
  },
].map((item) => ({ ...item, ...photo(item.id, [900, 1600]) }));

// Average days with rain, January to December, at the nearest weather station in our rainfall source.
// Long-term averages, not forecasts, so they need no updates.
const rainyDays = {
  colombo: [6, 5, 7, 13, 17, 16, 11, 10, 16, 19, 17, 10],
  hambantota: [5, 4, 4, 7, 7, 6, 4, 6, 8, 10, 13, 9],
  trincomalee: [8, 5, 4, 4, 4, 2, 3, 4, 6, 13, 18, 15],
  anuradhapura: [6, 4, 5, 11, 6, 2, 2, 4, 5, 14, 17, 12],
  jaffna: [4, 2, 4, 6, 4, 2, 2, 4, 5, 12, 17, 12],
  kandy: [8, 6, 7, 13, 10, 14, 12, 11, 12, 18, 16, 13],
  nuwaraEliya: [10, 7, 7, 13, 13, 15, 16, 14, 14, 19, 18, 15],
};

/** Every place a month can suggest. Each needs a photo with the same id. */
const spots = {
  coast: { name: 'South coast', station: 'colombo' },
  galle: { name: 'Galle', station: 'colombo' },
  hikkaduwa: { name: 'Hikkaduwa', station: 'colombo' },
  negombo: { name: 'Negombo', station: 'colombo' },
  kandy: { name: 'Kandy', station: 'kandy' },
  tea: { name: 'Nuwara Eliya', station: 'nuwaraEliya' },
  ella: { name: 'Ella', station: 'nuwaraEliya' },
  adamsPeak: { name: 'Adam’s Peak', station: 'nuwaraEliya' },
  sigiriya: { name: 'Sigiriya', station: 'anuradhapura' },
  anuradhapura: { name: 'Anuradhapura', station: 'anuradhapura' },
  polonnaruwa: { name: 'Polonnaruwa', station: 'anuradhapura' },
  minneriya: { name: 'Minneriya', station: 'anuradhapura' },
  wilpattu: { name: 'Wilpattu', station: 'anuradhapura' },
  trincomalee: { name: 'Trincomalee', station: 'trincomalee' },
  pasikudah: { name: 'Pasikudah', station: 'trincomalee' },
  arugamBay: { name: 'Arugam Bay', station: 'trincomalee' },
  yala: { name: 'Yala', station: 'hambantota' },
  udawalawe: { name: 'Udawalawe', station: 'hambantota' },
  kumana: { name: 'Kumana', station: 'hambantota' },
  jaffna: { name: 'Jaffna', station: 'jaffna' },
} satisfies Record<string, { name: string; station: keyof typeof rainyDays }>;

// All read in January 2027. Each reason below says only what its sources say.
const sources = {
  rain: {
    name: 'Climates to Travel',
    about: 'average rain and rainy days',
    url: 'https://www.climatestotravel.com/climate/sri-lanka',
  },
  rough: {
    name: 'Rough Guides',
    about: 'when to go',
    url: 'https://www.roughguides.com/sri-lanka/when-to-go/',
  },
  lonely: {
    name: 'Lonely Planet',
    about: 'best times to visit',
    url: 'https://www.lonelyplanet.com/articles/best-time-to-visit-sri-lanka',
  },
  safari: {
    name: 'Lonely Planet',
    about: 'where to see wildlife',
    url: 'https://www.lonelyplanet.com/articles/where-to-go-safari-sri-lanka',
  },
  intrepid: {
    name: 'Intrepid Travel',
    about: 'month by month',
    url: 'https://www.intrepidtravel.com/uk/sri-lanka/best-time-to-visit-sri-lanka',
  },
  parks: {
    name: 'Red Dot Tours',
    about: 'national parks and when to go',
    url: 'https://www.reddottours.com/travel-insights/the-best-national-parks-in-sri-lanka-and-when-to-go',
  },
  calendar: {
    name: 'FantAsia Tours',
    about: 'activity calendar',
    url: 'https://fantasiatours.com/activity-calendar',
  },
};

type SourceId = keyof typeof sources;
type Pick = [place: keyof typeof spots, reason: string, ...from: SourceId[]];

const list: { name: string; text: string; picks: Pick[] }[] = [
  {
    name: 'January',
    text: 'The south, the west and the hills are in their best season. The east coast can still be wet.',
    picks: [
      ['coast', 'Beach days, and whale-watching boats leave from Mirissa.', 'rough', 'calendar'],
      ['tea', 'A good time for the tea hills. Nights are about 10°C, so bring a warm layer.', 'rough', 'calendar'],
      ['kandy', 'One of the best months for the temple city and the hills around it.', 'rough', 'intrepid'],
      ['galle', 'Warm days for the old fort. The literary festival is in late January or early February.', 'rough', 'intrepid'],
      ['udawalawe', 'Animals come out to look for water, and elephants are here all year.', 'intrepid', 'parks'],
      ['hikkaduwa', 'Surf, snorkel and see sea turtles.', 'lonely', 'calendar'],
    ],
  },
  {
    name: 'February',
    text: 'One of the driest months for the whole island. It is also one of the busiest, so book early.',
    picks: [
      ['sigiriya', 'Dry weather for the climb, but expect large crowds.', 'intrepid', 'calendar'],
      ['ella', 'The hill country is in season. Mornings and evenings are cool.', 'rough', 'calendar'],
      ['yala', 'The drier months begin, and animals are easier to see.', 'parks', 'lonely'],
      ['coast', 'Dry beach days at Mirissa, and it is whale season.', 'rough', 'calendar'],
      ['adamsPeak', 'The best time for this pilgrim climb. Weekends are crowded.', 'rough', 'calendar'],
      ['anuradhapura', 'Ancient temples, with quieter Mihintale close by.', 'intrepid', 'calendar'],
    ],
  },
  {
    name: 'March',
    text: 'Dry almost everywhere. This is a rare month when both coasts can be good.',
    picks: [
      ['coast', 'Still lovely weather, and still whale season.', 'rough', 'calendar'],
      ['trincomalee', 'The rain has gone, and the east coast beaches are ready again.', 'rough'],
      ['ella', 'One of the least rainy months in the hills.', 'calendar'],
      ['polonnaruwa', 'Explore the old royal city while schools are open and crowds are smaller.', 'intrepid', 'calendar'],
      ['jaffna', 'A good time to go north, where fewer visitors go.', 'rough', 'calendar'],
      ['negombo', 'Easy beach days on the west coast, with smaller crowds.', 'intrepid', 'calendar'],
    ],
  },
  {
    name: 'April',
    text: 'Warm, with some afternoon storms. Many businesses close for New Year on 13 and 14 April.',
    picks: [
      ['yala', 'Still in the drier months, with good chances to see animals.', 'parks', 'lonely'],
      ['trincomalee', 'The east coast beach and whale season begins.', 'rough', 'calendar'],
      ['sigiriya', 'A good month for the climb. Go early, before the heat and storms.', 'lonely'],
      ['tea', 'New Year season, with flower shows and horse races. Walk in Horton Plains.', 'intrepid', 'calendar'],
      ['jaffna', 'Hot and mostly dry in the far north.', 'rough'],
      ['kumana', 'The best season for birds starts here.', 'parks', 'calendar'],
    ],
  },
  {
    name: 'May',
    text: 'Heavy rain comes to the south, the west and the hills. The north and east are in season.',
    picks: [
      ['trincomalee', 'Beaches, snorkelling and whales while the south coast is wet.', 'rough', 'calendar'],
      ['sigiriya', 'A good month for the ancient cities.', 'intrepid', 'calendar'],
      ['yala', 'The park is quieter, and this is the best season to see sloth bears.', 'parks'],
      ['arugamBay', 'The surf season begins.', 'lonely', 'calendar'],
      ['pasikudah', 'Beach, sailing and snorkelling in good weather.', 'calendar'],
      ['jaffna', 'A good time for Tamil culture and the islands.', 'lonely', 'calendar'],
    ],
  },
  {
    name: 'June',
    text: 'The south-west is wet, but the east coast and the ancient cities are dry.',
    picks: [
      ['trincomalee', 'Whale watching and snorkelling in the dry season.', 'intrepid', 'calendar'],
      ['sigiriya', 'Hot and dry, but it can be windy.', 'intrepid', 'calendar'],
      ['yala', 'Fewer jeeps than in high season, and a good chance to see sloth bears.', 'parks'],
      ['pasikudah', 'Warm, calm beach days on the east coast.', 'intrepid', 'calendar'],
      ['arugamBay', 'Steady waves and a relaxed surf village.', 'lonely', 'calendar'],
      ['anuradhapura', 'Pilgrims in white fill the city for the Poson full moon festival.', 'lonely', 'calendar'],
    ],
  },
  {
    name: 'July',
    text: 'The east coast is at its peak. In the south and west the sea is too rough for a swim.',
    picks: [
      ['trincomalee', 'Swimming, snorkelling and whales at the peak of the season.', 'intrepid', 'calendar'],
      ['sigiriya', 'Very little rain, and close to the elephants at Minneriya.', 'calendar'],
      ['kandy', 'The great Esala Perahera procession is in July or August. Check the dates.', 'rough', 'lonely'],
      ['minneriya', 'Large groups of elephants start to gather at the lake.', 'parks', 'calendar'],
      ['arugamBay', 'Beach and surf at the peak of the season.', 'lonely', 'calendar'],
      ['jaffna', 'Dry days for the city and the small islands around it.', 'rough', 'calendar'],
    ],
  },
  {
    name: 'August',
    text: 'Sunny in the north and east, with big festivals in Kandy and Jaffna.',
    picks: [
      ['trincomalee', 'Plenty of sun, with snorkelling and whale watching.', 'calendar'],
      ['sigiriya', 'Hot and dry. Start the climb early.', 'calendar'],
      ['kandy', 'The great Esala Perahera procession is in July or August. Check the dates.', 'rough', 'calendar'],
      ['jaffna', 'See the Nallur festival, with drums, dancing and huge chariots.', 'lonely', 'intrepid'],
      ['minneriya', 'The elephant gathering is at its peak. It can be busy with jeeps.', 'parks', 'lonely'],
      ['pasikudah', 'Sunny beach days and water sports.', 'calendar'],
    ],
  },
  {
    name: 'September',
    text: 'The north and east are still good, best early in the month. Yala often closes for a time.',
    picks: [
      ['trincomalee', 'The last good weeks of the east coast season.', 'rough', 'calendar'],
      ['sigiriya', 'Mostly dry, and a good time for the climb.', 'lonely', 'intrepid'],
      ['kandy', 'Good early in the month. More rain may come later.', 'calendar'],
      ['minneriya', 'Hundreds of elephants are still at the lake.', 'parks', 'calendar'],
      ['jaffna', 'The north still has good weather.', 'rough', 'calendar'],
      ['wilpattu', 'A quieter safari. Animals gather around the lakes in the dry months.', 'parks', 'calendar'],
    ],
  },
  {
    name: 'October',
    text: 'Rain and storms can come anywhere, mostly in the afternoon. Keep your plan flexible.',
    picks: [
      ['yala', 'Still good for a safari, and greener. Closing dates change, so check first.', 'parks'],
      ['sigiriya', 'Climb in the morning, before the afternoon storms. Bring a raincoat.', 'lonely', 'intrepid'],
      ['kandy', 'Fewer tourists and lower prices, but rain on many days.', 'lonely', 'intrepid'],
      ['arugamBay', 'There is still good surf on the east coast.', 'lonely'],
      ['minneriya', 'The last month of the elephant gathering.', 'parks', 'safari'],
      ['udawalawe', 'A reliable place to see elephants at any time of year.', 'parks'],
    ],
  },
  {
    name: 'November',
    text: 'One of the wettest months. The south and west get better first, mostly late in the month.',
    picks: [
      ['galle', 'The weather starts to improve here. Late November is the better choice.', 'intrepid', 'calendar'],
      ['coast', 'More sunny beach days, before the December crowds.', 'intrepid', 'calendar'],
      ['yala', 'The big parks are open. Some days are wet.', 'parks', 'lonely'],
      ['udawalawe', 'Elephants are here all year, so it is a safe choice.', 'parks', 'lonely'],
      ['tea', 'Visit a tea factory, which is good on a rainy day too.', 'intrepid'],
      ['hikkaduwa', 'The west coast beaches are getting better.', 'calendar'],
    ],
  },
  {
    name: 'December',
    text: 'High season starts in the south and west. The north and east are wet. Book early for Christmas.',
    picks: [
      ['coast', 'Beach season is back, and it is a top month for blue whales.', 'safari', 'intrepid'],
      ['galle', 'The old fort and the beaches near it are in season.', 'rough', 'calendar'],
      ['kandy', 'A popular time for the temple and the hills.', 'rough', 'intrepid'],
      ['hikkaduwa', 'Good surf, and sea turtles near the beach.', 'lonely', 'calendar'],
      ['udawalawe', 'Elephants are here all year, and the weather suits a safari.', 'parks', 'calendar'],
      ['adamsPeak', 'The pilgrim season opens on the December full moon.', 'lonely', 'calendar'],
    ],
  },
];

type Photo = {
  id: string;
  alt: string;
  focus: string;
  src: string;
  srcSet: string;
  credit: { author: string; source: string; licence?: string; licenceUrl?: string };
};

const photos: Photo[] = [...places, trincomalee, ...morePhotos];

const weather = (days: number) => {
  const label = days <= 8 ? 'Usually dry' : days <= 13 ? 'Sun and rain' : 'Rain likely';
  return `${label}, about ${days} rainy days`;
};

export const months = list.map(({ name, text, picks }, index) => ({
  name,
  text,
  picks: picks.map(([id, reason]) => ({
    id,
    name: spots[id].name,
    reason,
    weather: weather(rainyDays[spots[id].station][index]!),
    photo: photos.find((place) => place.id === id)!,
  })),
  sources: (Object.keys(sources) as SourceId[])
    .map((id) => ({
      ...sources[id],
      // The rainfall source is used for every place.
      places: id === 'rain' ? [] : picks.filter(([, , ...from]) => from.includes(id)).map(([place]) => spots[place].name),
      used: id === 'rain' || picks.some(([, , ...from]) => from.includes(id)),
    }))
    .filter((source) => source.used),
}));

/** The month it is now in Sri Lanka, 0 to 11. */
export const currentMonth = () =>
  Number(new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'Asia/Colombo' }).format(new Date())) - 1;
