// Place data saved once a month by scripts/update-places.mjs. Anyone may read it, so it needs no key.
// Each visitor's browser keeps a copy for a week, so opening a page again does not read Firebase.
import type { Place } from './live';

/** The Firebase project. While this is empty, the pages load everything live. */
const PROJECT: string = import.meta.env.VITE_FIREBASE_PROJECT ?? '';
const HOST: string = import.meta.env.VITE_FIRESTORE_HOST ?? 'https://firestore.googleapis.com';
const WEEK = 7 * 24 * 3600_000;

export const documentPath = (project: string, slug: string) => `/v1/projects/${project}/databases/(default)/documents/places/${slug}`;

type Saved = Partial<Place>;
type Copy = { at: number; place: Saved };

// The number changes when the shape of the data changes, so an old copy cannot break the page.
const keyOf = (slug: string) => `place-1-${slug}`;

function readCopy(slug: string): Copy | null {
  try {
    const copy = JSON.parse(localStorage.getItem(keyOf(slug)) ?? 'null') as Copy | null;
    return copy && typeof copy.at === 'number' && copy.place ? copy : null;
  } catch {
    return null; // Storage can be switched off.
  }
}

function keepCopy(slug: string, place: Saved) {
  try {
    localStorage.setItem(keyOf(slug), JSON.stringify({ at: Date.now(), place } satisfies Copy));
  } catch {
    // Full or switched off. The page works without it.
  }
}

async function load(slug: string): Promise<Saved> {
  const copy = readCopy(slug);
  const age = copy ? Date.now() - copy.at : Infinity;
  if (copy && age >= 0 && age < WEEK) return copy.place;
  try {
    const response = await fetch(HOST + documentPath(PROJECT, slug), { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`Firebase answered ${response.status}`);
    const place = JSON.parse((await response.json()).fields.data.stringValue) as Saved;
    keepCopy(slug, place);
    return place;
  } catch {
    // For example when the free reads of today are used up. An old copy is better than none.
    answers.delete(slug);
    return copy?.place ?? {};
  }
}

const answers = new Map<string, Promise<Saved>>();

/** The saved copy, or nothing when there is none. The page then loads that part live. */
export function readSaved(slug: string): Promise<Saved> {
  if (!PROJECT) return Promise.resolve({});
  let answer = answers.get(slug);
  if (!answer) {
    answer = load(slug);
    answers.set(slug, answer);
  }
  return answer;
}
