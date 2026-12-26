const files = import.meta.glob<string>('./photos/*.webp', { eager: true, import: 'default' });
const file = (id: string, width: number) => files[`./photos/${id}-${width}.webp`] ?? '';

const by = (version: string, shareAlike = true) => ({
  licence: `CC BY${shareAlike ? '-SA' : ''} ${version}`,
  licenceUrl: `https://creativecommons.org/licenses/by${shareAlike ? '-sa' : ''}/${version}/`,
});

const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${name}`;

// The credits are not shown on the site yet. The photo licences require them, so add them back.
const list = [
  {
    id: 'sigiriya',
    name: 'Sigiriya',
    text: 'Climb a giant rock to the ruins of a fifth-century palace.',
    alt: 'Sigiriya rock rising out of forest and low cloud',
    focus: '47% 40%',
    credit: { author: 'Eswar1996', source: commons('Sigiriya_on_a_rainy_day.jpg'), ...by('4.0') },
  },
  {
    id: 'ella',
    name: 'Ella',
    text: 'Watch the hill train cross Nine Arch Bridge, deep in the jungle.',
    alt: 'Morning light falling through mist onto Nine Arch Bridge near Ella',
    focus: '44% 60%',
    credit: { author: 'Fuardhazra', source: commons('Nine_arch_bridge_in_srilanka.jpg'), ...by('4.0') },
  },
  {
    id: 'galle',
    name: 'Galle',
    text: 'Walk the old fort walls above the sea as the sun goes down.',
    alt: 'Galle Fort wall and lighthouse beside the sea under a red evening sky',
    focus: '46% 45%',
    credit: {
      author: 'calflier001',
      source: commons('GALLE_FORT_AND_LIGHTHOUSE_GALLE_SRI_LANKA_JAN2013_(8510167078).jpg'),
      ...by('2.0'),
    },
  },
  {
    id: 'kandy',
    name: 'Kandy',
    text: 'Visit the lakeside temple that keeps the sacred tooth of the Buddha.',
    alt: 'Temple of the Tooth beside the lake in Kandy, with forest behind it',
    focus: '76% 55%',
    credit: { author: 'Philip Nalangan', source: commons('Sacred_Tooth_Relic_Temple.jpg'), ...by('4.0', false) },
  },
  {
    id: 'tea',
    name: 'Nuwara Eliya',
    text: 'Cool air, waterfalls and green tea hills in every direction.',
    alt: 'Waterfall running through green tea hills near Nuwara Eliya',
    focus: '24% 60%',
    credit: {
      author: 'Department of Foreign Affairs and Trade',
      source: commons('Tea_Estates_in_Nuwara_Eliya,_Sri_Lanka._(10728330404).jpg'),
      ...by('2.0', false),
    },
  },
  {
    id: 'yala',
    name: 'Yala',
    text: 'Take a dawn safari in leopard country.',
    alt: 'A leopard sitting in dark green forest in Yala National Park',
    focus: '55% 30%',
    credit: {
      author: 'AdrianRanasinghe',
      source: commons('Srilankan_leopard_in_Yala_National_Park_1.jpg'),
      ...by('4.0'),
    },
  },
  {
    id: 'coast',
    name: 'South coast',
    text: 'Warm sea, long beaches and the old craft of stilt fishing.',
    alt: 'Fishermen sitting on tall stilts above a bright blue sea',
    focus: '93% 50%',
    credit: { author: 'Mstyslav Chernov', source: commons('Stick_fishermen_of_Sri_Lanka.jpg'), ...by('3.0') },
  },
];

export const places = list.map((place) => ({
  ...place,
  src: file(place.id, 1600),
  srcSet: [900, 1600, 2560].map((width) => `${file(place.id, width)} ${width}w`).join(', '),
}));

export type Place = (typeof places)[number];
