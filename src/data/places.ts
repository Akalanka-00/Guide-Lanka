// Ratings, January to December: 2 = usually dry, 1 = mixed, 0 = usually wet.
// These are typical patterns from the two monsoons, not forecasts.
export const places = [
  { id: 'jaffna', name: 'Jaffna', lat: 9.66, lon: 80.02, side: 'end', r: '122222222000' },
  { id: 'trincomalee', name: 'Trincomalee', lat: 8.58, lon: 81.21, side: 'start', r: '012222222100' },
  { id: 'sigiriya', name: 'Sigiriya', lat: 7.96, lon: 80.76, side: 'start', r: '122122222100' },
  { id: 'kandy', name: 'Kandy', lat: 7.29, lon: 80.63, side: 'end', r: '222111111001' },
  { id: 'colombo', name: 'Colombo', lat: 6.93, lon: 79.86, side: 'end', r: '222101111002' },
  { id: 'nuwara-eliya', name: 'Nuwara Eliya', lat: 6.95, lon: 80.78, side: 'end', r: '222110011001' },
  { id: 'ella', name: 'Ella', lat: 6.7, lon: 81.05, side: 'start', r: '122112221000' },
  { id: 'arugam-bay', name: 'Arugam Bay', lat: 6.84, lon: 81.83, side: 'end', r: '011222222100' },
  { id: 'yala', name: 'Yala', lat: 6.37, lon: 81.52, side: 'start', r: '122222221101' },
  { id: 'galle', name: 'Galle and Mirissa', lat: 5.99, lon: 80.33, side: 'start', r: '222200110012' },
] as const;

export const px = (lon: number) => (lon - 79.45) * 99.1 + 10;
export const py = (lat: number) => (9.9 - lat) * 100 + 5;
export const placesByRating = (m: number) =>
  [2, 1, 0].map((n) => places.filter((p) => Number(p.r[m]) === n).map((p) => p.name));
