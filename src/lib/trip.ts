import { stops, byId, monthNames } from '../data/stops.ts';
import drive from '../data/drive.json' with { type: 'json' };

export interface Leg { id: string; nights: number }
export interface Trip { month: number; legs: Leg[] }
export interface Fix { label: string; trip: Trip }
export interface Finding { level: 'fix' | 'watch' | 'good'; title: string; text: string; fix?: Fix; link?: [string, string] }

const col = Object.fromEntries(drive.keys.map((k, i) => [k, i]));
// Map services assume clear roads. Expressway towns run close to that; everywhere else takes about 40% longer.
const expressway = new Set(['airport', 'negombo', 'colombo', 'bentota', 'galle', 'mirissa']);
export const hours = (a: string, b: string) =>
  a === b ? 0 : (drive.min[col[a]][col[b]] / 60) * (expressway.has(a) && expressway.has(b) ? 1.15 : 1.4);
export const sayHours = (h: number) => {
  const r = Math.max(0.5, Math.round(h * 2) / 2), w = Math.floor(r);
  return r === 0.5 ? 'half an hour' : `${w}${r % 1 ? '½' : ''} hour${r === 1 ? '' : 's'}`;
};
export const totalHours = (ids: string[]) => ['airport', ...ids, 'airport'].reduce((n, id, i, a) => (i ? n + hours(a[i - 1], id) : 0), 0);
export const rating = (id: string, month: number) => Number(byId[id].r[month]);

// Shortest order that keeps the same places. Skipped for long lists, where trying every order is too slow.
export function bestOrder(ids: string[]) {
  if (ids.length < 3 || ids.length > 8 || new Set(ids).size !== ids.length) return null;
  let best = ids, cost = totalHours(ids);
  const walk = (done: string[], left: string[], sum: number) => {
    if (sum >= cost - 0.01) return;
    const last = done.at(-1) ?? 'airport';
    if (!left.length) { const c = sum + hours(last, 'airport'); if (c < cost - 0.01) { best = done; cost = c; } return; }
    for (const id of left) walk([...done, id], left.filter((x) => x !== id), sum + hours(last, id));
  };
  walk([], ids, 0);
  return best === ids ? null : { ids: best, saved: totalHours(ids) - cost };
}

// Replaces a stop, then moves stops around if that avoids a lot of driving.
function swap({ month, legs }: Trip, from: string, to: string): Trip {
  const next = legs.map((l) => (l.id === from ? { ...l, id: to } : l)), better = bestOrder(next.map((l) => l.id));
  return { month, legs: better && better.saved >= 1 ? better.ids.map((id) => next.find((l) => l.id === id)!) : next };
}
const roadHours = (t: Trip) => totalHours(t.legs.map((l) => l.id));

export function checkTrip({ month, legs }: Trip): Finding[] {
  const out: Finding[] = [];
  if (!legs.length) return out;
  const m = monthNames[month], ids = legs.map((l) => l.id), name = (id: string) => byId[id].name;
  const nights = legs.reduce((n, l) => n + l.nights, 0);
  const inTrip = new Set(ids), once = [...inTrip];
  const list = (a: string[]) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;

  // Season
  for (const id of once) {
    const r = rating(id, month), beach = byId[id].kind === 'beach';
    if (beach && r < 2) {
      const alt = stops.filter((s) => s.kind === 'beach' && !inTrip.has(s.id) && rating(s.id, month) === 2)
        .map((s) => ({ s, trip: swap({ month, legs }, id, s.id) })).sort((a, b) => roadHours(a.trip) - roadHours(b.trip))[0];
      out.push({
        level: r === 0 ? 'fix' : 'watch',
        title: r === 0 ? `${name(id)} is usually wet in ${m}` : `Beach days in ${name(id)} are hit and miss in ${m}`,
        text: (r === 0 ? 'Expect rain and rough sea that is often unsafe for swimming.' : 'Some days are sunny, but the sea can be rough and showers are common.')
          + (alt ? ` ${alt.s.name} is usually dry then, ${alt.s.id === 'arugam-bay' ? 'though it is better for surfing than calm swimming' : 'with calmer water'}.${alt.trip.legs.some((l, i) => l.id !== (ids[i] === id ? alt.s.id : ids[i])) ? ' We will also reorder your stops to cut the driving.' : ''}` : ' No beach area is reliably dry this month, so choose rooms you can cancel.'),
        fix: alt && { label: `Swap for ${alt.s.name}`, trip: alt.trip },
        link: [`See ${m} on the map`, `/when-to-visit/${m.toLowerCase()}/`],
      });
    }
  }
  const wet = once.filter((id) => byId[id].kind !== 'beach' && rating(id, month) === 0);
  if (wet.length) out.push({ level: 'watch', title: `Rain is likely in ${list(wet.map(name))}`, text: `${m} is usually one of the wetter months there. Plan outdoor sights for the morning and keep one flexible day.`, link: [`Sri Lanka in ${m}`, `/when-to-visit/${m.toLowerCase()}/`] });

  // Driving
  const path = ['airport', ...ids];
  const drives = path.slice(1).map((b, i) => ({ a: path[i], b, h: hours(path[i], b) }));
  for (const { a, b, h } of drives.filter((d) => d.h >= 4.75)) {
    const from = a === 'airport' ? 'The airport' : name(a);
    out.push({ level: h >= 6.5 ? 'fix' : 'watch', title: `${from} to ${name(b)} takes about ${sayHours(h)}`,
      text: h >= 6.5 ? 'That uses a whole day of your holiday. Add a stop between them, or choose somewhere closer.' : 'Treat this as a travel day and do not book anything for that afternoon.' });
  }
  const home = hours(ids.at(-1)!, 'airport');
  if (home >= 3.25) out.push({ level: home >= 5.5 ? 'fix' : 'watch', title: `Your last stop is about ${sayHours(home)} from the airport`,
    text: 'One delay on the road could cost you the flight. Spend the last night in Negombo, about 30 minutes from the airport.',
    fix: { label: 'Add a last night in Negombo', trip: { month, legs: [...legs, { id: 'negombo', nights: 1 }] } }, link: ['When should I leave?', '/going-home/'] });
  const better = bestOrder(ids);
  if (better && better.saved >= 2) out.push({ level: 'watch', title: `A different order saves about ${sayHours(better.saved)} of driving`,
    text: `Try ${better.ids.map(name).join(', ')}.`,
    fix: { label: 'Use this order', trip: { month, legs: better.ids.map((id) => legs.find((l) => l.id === id)!) } } });

  // Pace
  const short = legs.filter((l) => l.nights === 1 && l.id !== 'negombo');
  if (legs.length >= 4 && (short.length >= 3 || nights / legs.length < 1.6)) out.push({ level: 'watch', title: 'You will be packing your bag almost every day', text: `${legs.length} stops in ${nights} nights leaves little time to enjoy each one. Two nights or more per stop is more comfortable.` });

  // Trains. Status checked 15 December 2026.
  const pair = (a: string, b: string) => ids.some((id, i) => (id === a && ids[i + 1] === b) || (id === b && ids[i + 1] === a));
  if (pair('kandy', 'ella') || pair('kandy', 'nuwara-eliya')) out.push({ level: 'watch', title: 'There is no through train on this route',
    text: 'The line between Kandy and Nanu Oya was closed when checked on 15 December 2026. Go by road to Nanu Oya, near Nuwara Eliya, then take the open scenic section to Ella.',
    link: ['How to do it', '/guides/kandy-to-ella-train/'] });

  // Dates that catch people out
  if (month === 3) out.push({ level: 'watch', title: 'New Year closures around 13 and 14 April', text: 'Many shops and local restaurants close for several days and buses are full. Hotels stay open.', link: ['Sri Lanka in April', '/when-to-visit/april/'] });
  if (inTrip.has('yala') && (month === 8 || month === 9)) out.push({ level: 'fix', title: 'Yala’s main area often closes in September and October', text: 'Udawalawe stays open and is the more reliable place to see elephants.',
    fix: inTrip.has('udawalawe') ? undefined : { label: 'Swap for Udawalawe', trip: swap({ month, legs }, 'yala', 'udawalawe') }, link: ['Compare the safari parks', '/guides/best-safari-sri-lanka/'] });
  if (inTrip.has('kandy') && (month === 6 || month === 7)) out.push({ level: 'watch', title: 'Check the Kandy festival dates', text: 'The Esala Perahera is in July or August. Rooms sell out months ahead and cost several times more on those nights.' });
  if (nights > 30) out.push({ level: 'fix', title: 'You will need a visa extension', text: 'A tourist ETA normally covers 30 days. Apply to extend it before those days run out.', link: ['Visa guide', '/guides/sri-lanka-visa-eta/'] });

  // What works
  const dry = once.filter((id) => rating(id, month) === 2);
  if (dry.length) out.push({ level: 'good', title: `Good season for ${list(dry.map(name))}`, text: `Usually dry in ${m}.` });
  if (!drives.some((d) => d.h >= 4.75)) out.push({ level: 'good', title: 'No very long drives', text: `Your longest is about ${sayHours(Math.max(...drives.map((d) => d.h)))}.` });
  if (home < 3.25) out.push({ level: 'good', title: 'Easy last day', text: `The airport is about ${sayHours(home)} from ${name(ids.at(-1)!)}.` });
  if (pair('nuwara-eliya', 'ella')) out.push({ level: 'good', title: 'You can take the famous train', text: 'Nanu Oya to Ella, the scenic part, was open when checked on 15 December 2026.', link: ['Train guide', '/guides/kandy-to-ella-train/'] });
  const rank = { fix: 0, watch: 1, good: 2 };
  return out.sort((a, b) => rank[a.level] - rank[b.level]);
}

// Reads a pasted plan such as "Day 1-2 Sigiriya, 2 nights in Kandy".
export function readPlan(text: string): { month?: number; legs: Leg[]; near: [string, string][] } {
  const names = stops.flatMap((s) => [s.name, ...s.also].map((n) => ({ id: s.id, n: n.toLowerCase() }))).sort((a, b) => b.n.length - a.n.length);
  const re = new RegExp(`\\b(${names.map((x) => x.n.replace(/ /g, '\\s+')).join('|')})\\b(?!\\s+(?:international\\s+)?airport)`, 'gi');
  const hits = [...text.matchAll(re)].map((h) => {
    const word = h[1].toLowerCase().replace(/\s+/g, ' ');
    return { id: names.find((x) => x.n === word)!.id, word, at: h.index!, end: h.index! + h[0].length };
  });
  const near: [string, string][] = [], legs: (Leg & { day?: number; said?: boolean })[] = [];
  const days = [...text.matchAll(/\bday\s*(\d+)(?:\s*(?:-|–|to|and|&)\s*(?:day\s*)?(\d+))?/gi)].map((d) => ({ at: d.index!, from: +d[1], to: +(d[2] ?? d[1]) }));
  hits.forEach((h, i) => {
    if (byId[h.id].name.toLowerCase() !== h.word && !near.some(([w]) => w === h.word)) near.push([h.word, byId[h.id].name]);
    const before = text.slice(i ? hits[i - 1].end : 0, h.at).match(/(\d+)\s*(?:nights?|n)\s*(?:in|at|:|-)?\s*$/i);
    const after = text.slice(h.end, hits[i + 1]?.at).match(/^[^\n\d]{0,12}(\d+)\s*(?:nights?|n\b)(?!\s*(?:in|at)\b)/i);
    const said = Number((before ?? after)?.[1]) || undefined;
    const day = days.filter((d) => d.at < h.at).at(-1);
    const last = legs.at(-1);
    if (last?.id === h.id) { if (said) { last.nights = said; last.said = true; } return; }
    legs.push({ id: h.id, nights: said ?? 1, said: !!said, day: day?.from });
  });
  const end = Math.max(0, ...days.map((d) => d.to));
  legs.forEach((l, i) => {
    if (l.said || !l.day) return;
    const next = legs.slice(i + 1).find((x) => x.day && x.day > l.day!)?.day ?? end;
    l.nights = Math.max(1, next - l.day);
  });
  const month = monthNames.findIndex((n) => new RegExp(`\\b(?:${n}|${n.slice(0, 3)})\\b`, n === 'May' ? '' : 'i').test(text));
  return { month: month < 0 ? undefined : month, legs: legs.slice(0, 12).map(({ id, nights }) => ({ id, nights: Math.min(30, nights) })), near };
}

export const toHash = (t: Trip) => `m=${t.month + 1}&s=${t.legs.map((l) => `${l.id}.${l.nights}`).join(',')}`;
export function fromHash(hash: string): Trip | null {
  const q = new URLSearchParams(hash.replace(/^#/, '')), month = Number(q.get('m')) - 1;
  if (!(month >= 0 && month < 12)) return null;
  const legs = (q.get('s') ?? '').split(',').map((x) => x.split('.')).filter(([id]) => Object.hasOwn(byId, id)).slice(0, 12)
    .map(([id, n]) => ({ id, nights: Math.min(30, Math.max(1, Math.round(Number(n)) || 1)) }));
  return { month: Math.floor(month), legs };
}
