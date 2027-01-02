const files = import.meta.glob<string>('./photos/*.webp', { eager: true, import: 'default' });
const file = (id: string, width: number) => files[`./photos/${id}-${width}.webp`] ?? '';

// Photos are from Unsplash. Its licence allows free commercial use and does not require a credit.
export const unsplash = (user: string, photo: string) => ({ author: `@${user}`, source: `https://unsplash.com/photos/${photo}` });

const list = [
  {
    id: 'sigiriya' as const,
    name: 'Sigiriya',
    text: 'Climb a giant rock to the ruins of a fifth-century palace.',
    alt: 'Sigiriya rock and the palace ruins on top, seen from the air above dark forest',
    focus: '48% 40%',
    credit: unsplash('mike_swigunski', 'HKValBHChNM'),
  },
  {
    id: 'ella' as const,
    name: 'Ella',
    text: 'Watch the blue train cross Nine Arch Bridge, deep in the jungle.',
    alt: 'A blue train crossing Nine Arch Bridge near Ella in golden light',
    focus: '62% 50%',
    credit: unsplash('adamgoguru', 'Dw9dWTzzsUE'),
  },
  {
    id: 'galle' as const,
    name: 'Galle',
    text: 'Walk the old fort walls above the sea as the sun goes down.',
    alt: 'People watching the sunset from the grassy walls of Galle Fort',
    focus: '66% 45%',
    credit: unsplash('zoshuacolah', 'wU5nJW3vfC0'),
  },
  {
    id: 'kandy' as const,
    name: 'Kandy',
    text: 'Visit the temple that keeps the sacred tooth of the Buddha.',
    alt: 'Temple of the Tooth in Kandy, lit with small lights in the evening',
    focus: '58% 45%',
    credit: unsplash('chathuraanuradha', '40uQmE9Zq8g'),
  },
  {
    id: 'tea' as const,
    name: 'Nuwara Eliya',
    text: 'Cool mountain air and green tea hills in every direction.',
    alt: 'Rows of green tea bushes on a hillside, with a mountain under dark clouds behind',
    focus: '60% 50%',
    credit: unsplash('insolitus', 'Fh4CAo8ba6c'),
  },
  {
    id: 'yala' as const,
    name: 'Yala',
    text: 'Take a dawn safari in leopard country.',
    alt: 'A Sri Lankan leopard drinking at a waterhole and looking at the camera',
    focus: '52% 45%',
    credit: unsplash('itsmepodda', 'MXY2UUe1C4g'),
  },
  {
    id: 'coast' as const,
    name: 'South coast',
    text: 'Palm-covered hills, long beaches and warm blue water.',
    alt: 'Mirissa bay and its palm-covered headland from the air at sunset',
    focus: '66% 60%',
    credit: unsplash('batag_', 'cuZbrYoimv8'),
  },
];

export const photo = (id: string, widths: number[]) => ({
  src: file(id, widths[1]!),
  srcSet: widths.map((width) => `${file(id, width)} ${width}w`).join(', '),
});

export const places = list.map((place) => ({ ...place, ...photo(place.id, [900, 1600, 2560]) }));

export type Place = (typeof places)[number];
