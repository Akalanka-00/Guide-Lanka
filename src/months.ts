import { photo, places } from './places';

const trincomalee = {
  id: 'trincomalee',
  name: 'Trincomalee',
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

// Usual weather, January to December: 2 = usually dry, 1 = mixed, 0 = usually wet.
// These are long-term patterns from the two monsoons, not forecasts, so they need no updates.
const weather = {
  sigiriya: '122122222100',
  ella: '122112221000',
  galle: '222200110012',
  kandy: '222111111001',
  tea: '222110011001',
  yala: '122222221101',
  coast: '222200110012',
  trincomalee: '012222222100',
};

type PlaceId = keyof typeof weather;
type Pick = [place: PlaceId, reason: string];

const list: { name: string; text: string; picks: Pick[] }[] = [
  {
    name: 'January',
    text: 'The south coast and the hills are usually dry. The east coast can still be wet, with rough sea.',
    picks: [
      ['coast', 'Calm sea for swimming, and whale-watching boats leave from Mirissa.'],
      ['tea', 'Clear mornings over the tea hills. Nights can drop below 10°C, so bring a warm layer.'],
      ['kandy', 'Dry days for the temple and the lake, and an easy stop on the way to the hills.'],
    ],
  },
  {
    name: 'February',
    text: 'The driest month for most of the island. It is also one of the busiest, so book early.',
    picks: [
      ['sigiriya', 'Dry weather for the climb. Start at opening time, before the heat.'],
      ['ella', 'A good month for the hill train and walks with clear views.'],
      ['yala', 'Water levels begin to fall, which brings animals to the pools that are left.'],
    ],
  },
  {
    name: 'March',
    text: 'Hot and dry almost everywhere. This is a rare month when both coasts can be good.',
    picks: [
      ['coast', 'The sea is at its calmest, and whale watching at Mirissa is near its best.'],
      ['trincomalee', 'The east coast season is starting, before the crowds come.'],
      ['ella', 'Cooler than the lowlands. Walk in the morning, as storms can come late in the month.'],
    ],
  },
  {
    name: 'April',
    text: 'Bright mornings, then heat and afternoon storms. Many shops close around New Year, 13 and 14 April.',
    picks: [
      ['yala', 'The park is dry, and this is a strong month for seeing animals.'],
      ['trincomalee', 'The east coast is coming into season, with dry days and calm water.'],
      ['galle', 'Still good for the fort and a swim, best early in the month.'],
    ],
  },
  {
    name: 'May',
    text: 'Rain reaches the south-west in the second half of the month. The east is starting its best season.',
    picks: [
      ['trincomalee', 'Dry days and calm water while the south coast gets rough.'],
      ['sigiriya', 'Mostly clear skies. Climb early, because middays are hot.'],
      ['yala', 'Usually still dry, so safaris go well.'],
    ],
  },
  {
    name: 'June',
    text: 'The south-west is wet, but the east coast and the ancient cities get weeks of sun.',
    picks: [
      ['trincomalee', 'In season for snorkelling at Pigeon Island.'],
      ['sigiriya', 'Dry, with fewer visitors. It can be windy near the top.'],
      ['ella', 'On the dry side of the hills, and often clear when Nuwara Eliya is in cloud.'],
    ],
  },
  {
    name: 'July',
    text: 'Dry in the east and busy with holiday visitors. The south coast sea is still rough.',
    picks: [
      ['trincomalee', 'Beach weather at its most reliable. Rooms are few, so book early.'],
      ['sigiriya', 'Dry days, and wild elephants begin to gather at Minneriya nearby.'],
      ['ella', 'Usually dry, and an easy stop between the hills and the east coast.'],
    ],
  },
  {
    name: 'August',
    text: 'Peak season in the east. It is hot and dry around the ancient cities.',
    picks: [
      ['trincomalee', 'Calm, shallow water that suits families.'],
      ['sigiriya', 'See the rock in the morning and the Minneriya elephants in the afternoon.'],
      ['kandy', 'The great Perahera procession is in July or August. Check the dates and book far ahead.'],
    ],
  },
  {
    name: 'September',
    text: 'The east stays dry and the holiday crowds leave. Yala’s main area often closes this month.',
    picks: [
      ['trincomalee', 'Dry beach days with more space.'],
      ['sigiriya', 'Dry and quieter, with many elephants still at Minneriya.'],
      ['kandy', 'Some showers, but the temple is a good visit in any weather.'],
    ],
  },
  {
    name: 'October',
    text: 'Storms can come anywhere, mostly in the afternoon. The first half is usually better.',
    picks: [
      ['sigiriya', 'Climb in the morning, before the afternoon storms.'],
      ['kandy', 'The temple and museums are easy to enjoy between showers.'],
      ['yala', 'The main area usually opens again around the middle of the month. Check before you book.'],
    ],
  },
  {
    name: 'November',
    text: 'The wettest month for much of the island. The south-west coast gets better first.',
    picks: [
      ['galle', 'Walk the fort between showers. The last week often has more sun than rain.'],
      ['coast', 'Whale-watching boats start again at Mirissa, before high-season prices.'],
    ],
  },
  {
    name: 'December',
    text: 'The south coast is sunny again, while the north and east are wet. Prices jump from about 20 December.',
    picks: [
      ['coast', 'Beach weather is back, and whale-watching boats leave from Mirissa.'],
      ['galle', 'Dry evenings on the fort walls. Early December costs less.'],
      ['kandy', 'Some rain, but usually drier than Ella at this time.'],
    ],
  },
];

const photos = [...places, trincomalee];

export const months = list.map((month, index) => ({
  ...month,
  picks: month.picks.map(([id, reason]) => ({
    place: photos.find((place) => place.id === id)!,
    reason,
    weather: weather[id][index] === '2' ? 'Usually dry' : 'Sun and rain',
  })),
}));

/** The month it is now in Sri Lanka, 0 to 11. */
export const currentMonth = () =>
  Number(new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'Asia/Colombo' }).format(new Date())) - 1;
