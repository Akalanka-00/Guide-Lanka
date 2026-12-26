// Places the trip checker understands. "r" is the season rating for January to December:
// 2 = usually dry, 1 = mixed, 0 = usually wet. Typical patterns, not forecasts.
export type Kind = 'beach' | 'hills' | 'culture' | 'wildlife' | 'city';
export interface Stop { id: string; name: string; lat: number; lon: number; side: 'start' | 'end'; kind: Kind; r: string; also: string[] }
export const stops: Stop[] = [
  { id: 'negombo', name: 'Negombo', lat: 7.21, lon: 79.84, side: 'end', kind: 'city', r: '222101111002', also: [] },
  { id: 'colombo', name: 'Colombo', lat: 6.93, lon: 79.86, side: 'end', kind: 'city', r: '222101111002', also: ['mount lavinia'] },
  { id: 'sigiriya', name: 'Sigiriya', lat: 7.95, lon: 80.76, side: 'start', kind: 'culture', r: '122122222100', also: ['dambulla', 'habarana', 'polonnaruwa', 'minneriya'] },
  { id: 'anuradhapura', name: 'Anuradhapura', lat: 8.34, lon: 80.4, side: 'end', kind: 'culture', r: '122122222100', also: ['wilpattu', 'mihintale'] },
  { id: 'kandy', name: 'Kandy', lat: 7.29, lon: 80.64, side: 'end', kind: 'culture', r: '222111111001', also: ['peradeniya'] },
  { id: 'nuwara-eliya', name: 'Nuwara Eliya', lat: 6.95, lon: 80.78, side: 'end', kind: 'hills', r: '222110011001', also: ['nanu oya', 'horton plains', 'hatton'] },
  { id: 'ella', name: 'Ella', lat: 6.87, lon: 81.05, side: 'start', kind: 'hills', r: '122112221000', also: ['haputale', 'bandarawela'] },
  { id: 'yala', name: 'Yala', lat: 6.28, lon: 81.29, side: 'start', kind: 'wildlife', r: '122222221101', also: ['tissamaharama', 'tissa'] },
  { id: 'udawalawe', name: 'Udawalawe', lat: 6.43, lon: 80.89, side: 'end', kind: 'wildlife', r: '222112221101', also: ['uda walawe'] },
  { id: 'mirissa', name: 'Mirissa', lat: 5.95, lon: 80.46, side: 'start', kind: 'beach', r: '222200110012', also: ['weligama', 'ahangama', 'hiriketiya', 'tangalle'] },
  { id: 'galle', name: 'Galle', lat: 6.03, lon: 80.22, side: 'end', kind: 'culture', r: '222200110012', also: ['unawatuna'] },
  { id: 'bentota', name: 'Bentota', lat: 6.42, lon: 80.0, side: 'end', kind: 'beach', r: '222200110012', also: ['hikkaduwa', 'beruwala'] },
  { id: 'trincomalee', name: 'Trincomalee', lat: 8.58, lon: 81.21, side: 'start', kind: 'beach', r: '012222222100', also: ['trinco', 'nilaveli', 'uppuveli'] },
  { id: 'pasikudah', name: 'Pasikudah', lat: 7.93, lon: 81.56, side: 'start', kind: 'beach', r: '012222222100', also: ['passikudah', 'pasikuda', 'batticaloa'] },
  { id: 'arugam-bay', name: 'Arugam Bay', lat: 6.84, lon: 81.83, side: 'end', kind: 'beach', r: '011222222100', also: ['arugambay', 'pottuvil'] },
  { id: 'jaffna', name: 'Jaffna', lat: 9.66, lon: 80.02, side: 'end', kind: 'culture', r: '122222222000', also: [] },
];
export const byId = Object.fromEntries(stops.map((s) => [s.id, s]));
export const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
