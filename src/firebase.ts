// Place data saved once a month by scripts/update-places.mjs. Anyone may read it, so it needs no key.
import type { Place } from './live';

/** The Firebase project. While this is empty, the pages load everything live. */
const PROJECT: string = import.meta.env.VITE_FIREBASE_PROJECT ?? '';
const HOST: string = import.meta.env.VITE_FIRESTORE_HOST ?? 'https://firestore.googleapis.com';

export const documentPath = (project: string, slug: string) => `/v1/projects/${project}/databases/(default)/documents/places/${slug}`;

const answers = new Map<string, Promise<Partial<Place>>>();

/** The saved copy, or nothing when it cannot be read. The page then loads that part live. */
export function readSaved(slug: string): Promise<Partial<Place>> {
  if (!PROJECT) return Promise.resolve({});
  let answer = answers.get(slug);
  if (!answer) {
    answer = fetch(HOST + documentPath(PROJECT, slug), { signal: AbortSignal.timeout(5000) })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`Firebase answered ${response.status}`))))
      .then((document) => JSON.parse(document.fields.data.stringValue) as Partial<Place>)
      .catch(() => {
        answers.delete(slug);
        return {};
      });
    answers.set(slug, answer);
  }
  return answer;
}
