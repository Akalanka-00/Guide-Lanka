// Collects the places, photos, opening times and places to eat for every destination, and saves them in Firebase.
// GitHub runs it once a month (.github/workflows/update-places.yml).
//   node scripts/update-places.mjs          all destinations
//   node scripts/update-places.mjs kandy    only this one
import { createSign } from 'node:crypto';
import { createServer } from 'vite';

const wait = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));
const emulator = process.env.FIRESTORE_EMULATOR_HOST;
const host = emulator ? `http://${emulator}` : 'https://firestore.googleapis.com';
const pause = emulator ? 0 : 8; // the free map server asks for few requests

// The services want to know that a program is asking.
const plainFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  for (let attempt = 1; ; attempt++) {
    const answer = await plainFetch(url, {
      ...init,
      signal: AbortSignal.timeout(30_000),
      headers: { 'User-Agent': 'travel-page-updater/1.0', ...init.headers },
    });
    // A busy service asks us to wait. Nobody is waiting for this program, so it can.
    if (![429, 502, 503, 504].includes(answer.status) || attempt === 4) return answer;
    await wait(Math.min(Number(answer.headers.get('retry-after')) || attempt * 10, 60));
  }
};

/** Changes the service account file into a pass that works for one hour. */
async function signIn() {
  if (emulator) return { project: process.env.FIREBASE_PROJECT ?? 'demo-test', token: 'owner' };
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) throw new Error('FIREBASE_SERVICE_ACCOUNT is missing');
  let account;
  try {
    account = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } catch {
    // The normal error would print a part of the secret.
    throw new Error('FIREBASE_SERVICE_ACCOUNT is not the full JSON file');
  }
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const claim = {
    iss: account.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  };
  const text = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode(claim)}`;
  const signature = createSign('RSA-SHA256').update(text).sign(account.private_key, 'base64url');
  const answer = await fetch(claim.aud, {
    method: 'POST',
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${text}.${signature}` }),
  });
  if (!answer.ok) throw new Error(`Google did not accept the service account (${answer.status})`);
  return { project: account.project_id, token: (await answer.json()).access_token };
}

const { project, token } = await signIn();
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

// Vite reads the same TypeScript files as the site, so both collect the data in the same way.
const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const { destinations } = await vite.ssrLoadModule('/src/destinations.ts');
const { collectSights, collectMap, collectStory } = await vite.ssrLoadModule('/src/live.ts');
const { documentPath } = await vite.ssrLoadModule('/src/firebase.ts');

const only = process.argv.slice(2);
const chosen = destinations.filter((place) => !only.length || only.includes(place.slug));
if (!chosen.length) throw new Error(`No destination is called ${only.join(', ')}`);

const size = { sights: (value) => value.sights.length + value.others.length, map: (value) => value.times.length + value.food.length, story: (value) => value.length };
let failed = 0;

for (const place of chosen) {
  const url = host + documentPath(project, place.slug);
  try {
    const before = await fetch(url, { headers });
    if (!before.ok && before.status !== 404) throw new Error(`Firebase answered ${before.status}`);
    const old = before.ok ? JSON.parse((await before.json()).fields.data.stringValue) : {};

    const collected = [];
    for (const collect of [() => collectSights(place, true), () => collectMap(place), () => collectStory(place)]) {
      collected.push(...(await Promise.allSettled([collect()])));
    }
    const [sights, map, story] = collected;
    const data = { ...old };
    const notes = [];
    for (const [part, answer] of Object.entries({ sights, map, story })) {
      // A service that fails, or suddenly knows much less, must not remove what we have.
      const fresh = answer.status === 'fulfilled' && size[part](answer.value);
      const good = answer.status === 'fulfilled' && (!old[part] || fresh >= size[part](old[part]) / 2);
      if (good) data[part] = answer.value;
      else if (answer.status === 'rejected' || fresh === 0) failed++;
      notes.push(`${part} ${good ? fresh : `not updated (${answer.reason?.message ?? `only ${fresh}`})`}`);
    }
    const after = await fetch(url, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(data) }, updated: { timestampValue: new Date().toISOString() } } }),
    });
    if (!after.ok) throw new Error(`Firebase answered ${after.status}`);
    console.log(`${place.slug}: ${notes.join(', ')}`);
  } catch (error) {
    failed += 3;
    console.log(`${place.slug}: not saved (${error.message})`);
  }
  if (place !== chosen.at(-1)) await wait(pause);
}

await vite.close();
console.log(`${chosen.length} destinations, ${failed} of ${chosen.length * 3} parts not updated.`);
// Report a problem only when most of it failed. A busy service for one place is normal.
process.exit(failed > chosen.length * 1.5 ? 1 : 0);
