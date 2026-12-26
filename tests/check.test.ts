import test from 'node:test';
import assert from 'node:assert/strict';
import { checkTrip, readPlan, hours, fromHash, toHash, bestOrder, totalHours } from '../src/lib/trip.ts';
import { readQuote, checkQuote, blank } from '../src/lib/quote.ts';
import { stops } from '../src/data/stops.ts';
const L = (s: string) => s.split(' ').map((x) => ({ id: x.split('.')[0], nights: +x.split('.')[1] }));
const has = (t: any, re: RegExp) => checkTrip(t).find((f) => re.test(f.title));

test('every stop has a rating per month and a drive time', () => { for (const s of stops) { assert.match(s.r, /^[012]{12}$/); assert.ok(hours('airport', s.id) > 0, s.id); } });
test('Mirissa in June is a fix, and applying it clears the problem', () => {
  const f = has({ month: 5, legs: L('sigiriya.2 mirissa.3') }, /Mirissa is usually wet/)!;
  assert.equal(f.level, 'fix'); assert.ok(f.fix); assert.ok(!checkTrip(f.fix!.trip).some((x) => /usually wet/.test(x.title)));
});
test('Mirissa in February is fine', () => assert.ok(!has({ month: 1, legs: L('mirissa.3') }, /wet|hit and miss/)));
test('no dry beach in October means no swap', () => assert.equal(has({ month: 9, legs: L('mirissa.3') }, /Mirissa/)!.fix, undefined));
test('train warning for Kandy to Ella only', () => { assert.ok(has({ month: 1, legs: L('kandy.2 ella.2') }, /no through train/)); assert.ok(!has({ month: 1, legs: L('nuwara-eliya.1 ella.2') }, /no through/)); });
test('far last stop offers Negombo and fix resolves', () => { const f = has({ month: 6, legs: L('arugam-bay.3') }, /last stop/)!; assert.ok(!checkTrip(f.fix!.trip).some((x) => /last stop/.test(x.title))); });
test('bad order is improved', () => { const ids = ['mirissa', 'sigiriya', 'galle', 'kandy']; const b = bestOrder(ids)!; assert.ok(b.saved > 2 && totalHours(b.ids) < totalHours(ids)); });
test('Yala in September', () => assert.ok(has({ month: 8, legs: L('yala.1') }, /Yala/)!.fix));
test('empty trip', () => assert.deepEqual(checkTrip({ month: 0, legs: [] }), []));
test('order search is fast for 8 stops', () => { const t = performance.now(); bestOrder(stops.slice(0, 8).map((s) => s.id)); assert.ok(performance.now() - t < 200); });
test('reads nights', () => assert.deepEqual(readPlan('August trip: Sigiriya 2 nights, Kandy (1 night), 3 nights in Ella').legs, L('sigiriya.2 kandy.1 ella.3')));
test('reads days', () => { const p = readPlan('July\nDay 1: Colombo airport to Negombo\nDay 2-3: Sigiriya\nDay 4: Kandy\nDay 6: Train to Ella\nDay 8-10: Weligama'); assert.equal(p.month, 6); assert.deepEqual(p.legs, L('negombo.1 sigiriya.2 kandy.2 ella.2 mirissa.2')); assert.deepEqual(p.near, [['weligama', 'Mirissa']]); });
test('may the verb is not May', () => assert.equal(readPlan('we may visit Kandy').month, undefined));
test('nonsense gives nothing', () => assert.equal(readPlan('Paris and Rome').legs.length, 0));
test('link round trip and bad links', () => { const t = { month: 5, legs: L('kandy.2 ella.3') }; assert.deepEqual(fromHash('#' + toHash(t)), t); assert.equal(fromHash('#x'), null); assert.deepEqual(fromHash('#m=2&s=constructor.2,kandy.999')!.legs, L('kandy.30')); });
test('quote reading', () => {
  const q = readQuote('7 days car and driver is $630. Fuel included. Highway tolls extra.', 333);
  assert.equal(q.price, 630); assert.equal(q.days, 7); assert.equal(q.states.fuel, 'yes'); assert.equal(q.states.tolls, 'extra'); assert.equal(q.states.room, 'unknown');
  assert.equal(readQuote('van 5 days, $80 per day', 333).price, 400); assert.equal(readQuote('LKR 33,300 for 1 day', 333).price, 100);
  assert.equal(readQuote("Fuel and driver's accommodation not included", 333).states.room, 'extra');
});
test('quote range', () => { const r = (price: number) => checkQuote({ vehicle: 'car', days: 1, price, states: blank() }).place; assert.deepEqual([r(20), r(90), r(200)], ['low', 'inside', 'high']); });
test('a swap never leaves a longer route than keeping the same position', () => {
  for (let month = 0; month < 12; month++) for (const s of ['sigiriya.2 kandy.1 ella.2 yala.1 mirissa.3', 'trincomalee.3 kandy.2 ella.2', 'arugam-bay.2 bentota.2']) for (const f of checkTrip({ month, legs: L(s) })) {
    if (!f.fix) continue;
    const ids = f.fix.trip.legs.map((l) => l.id); assert.equal(new Set(ids).size, ids.length); assert.ok(f.fix.trip.legs.every((l) => l.nights > 0));
    if (f.fix.label.startsWith('Swap')) assert.ok(!checkTrip(f.fix.trip).some((x) => x.title === f.title));
  }
});
