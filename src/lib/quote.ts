// Day rates from 15 listings read by Our A Travel on 19 October 2026.
export const listed = { car: [45, 118], van: [44, 136] } as const;
export const items = {
  fuel: ['Fuel', 'Is fuel included?', 'fuel|petrol|diesel|gas'],
  tolls: ['Expressway tolls and parking', 'Are expressway tolls and parking included?', 'tolls?|highway|expressway|parking'],
  room: ['Driver’s room and meals', 'Are your room and meals included?', "driver(?:['’]?s)?\\s+(?:room|accommodation|stay|meals?|food|lodging|expenses)|(?:room|accommodation|meals?|food)\\s+(?:for|of)\\s+(?:the\\s+)?driver"],
  km: ['Distance limit', 'How many kilometres are included, and what does each extra kilometre cost?', '\\d+\\s*km|kilomet|mileage|unlimited'],
  vat: ['Taxes', 'Is VAT included in the price?', 'vat|tax(?:es)?'],
} as const;
export type Item = keyof typeof items;
export type State = 'yes' | 'extra' | 'unknown';
export interface Quote { vehicle: 'car' | 'van'; days: number; price: number; states: Record<Item, State> }
export const blank = (): Record<Item, State> => ({ fuel: 'unknown', tolls: 'unknown', room: 'unknown', km: 'unknown', vat: 'unknown' });

export function readQuote(text: string, rate: number) {
  const states = blank();
  const parts = text.split(/[.;!\n]+|,?\s+but\s+/i);
  for (const k of Object.keys(items) as Item[]) {
    const hit = parts.find((p) => new RegExp(`\\b(?:${items[k][2]})`, 'i').test(p));
    if (hit) states[k] = /\b(?:not|exclud\w*|extra|without|additional|separate\w*|plus)\b/i.test(hit) ? 'extra' : 'yes';
  }
  const num = (s?: string) => (s ? Number(s.replace(/,/g, '')) : undefined);
  const usd = text.match(/(?:US\s*\$|\$|USD)\s*(\d[\d,]*(?:\.\d+)?)|(\d[\d,]*(?:\.\d+)?)\s*(?:USD|US\$|dollars|\$)/i);
  const lkr = text.match(/(?:LKR|Rs\.?)\s*(\d[\d,]*)|(\d[\d,]*)\s*(?:LKR|rupees)/i);
  const days = num(text.match(/(\d+)\s*(?:-\s*)?days?/i)?.[1]);
  let price = num(usd?.[1] ?? usd?.[2]) ?? (lkr ? num(lkr[1] ?? lkr[2])! / rate : undefined);
  if (price && days && /(?:per|a|each|\/)\s*day/i.test(text)) price *= days;
  return { states, days, price: price && Math.round(price), vehicle: /\bvan\b|kdh|hiace/i.test(text) ? ('van' as const) : undefined };
}
export function checkQuote(q: Quote) {
  const [lo, hi] = listed[q.vehicle], perDay = q.price / q.days;
  const place = perDay < lo ? 'low' : perDay > hi ? 'high' : 'inside';
  const keys = Object.keys(items) as Item[];
  return { perDay, lo, hi, place, unknown: keys.filter((k) => q.states[k] === 'unknown'), extra: keys.filter((k) => q.states[k] === 'extra') };
}
export const message = (unknown: Item[], extra: Item[]) =>
  ['Hello, thank you for the price. Before I confirm, please tell me:', ...unknown.map((k) => `- ${items[k][1]}`),
    ...extra.map((k) => k === 'km' ? '- What does each extra kilometre cost?' : `- What will I pay for ${items[k][0].toLowerCase()}?`),
    '- What is your SLTDA licence number?', '- What happens if I need to cancel?', 'Please send the final total in writing. Thank you.'].join('\n');
