# Guide Lanka

A website for people visiting Sri Lanka, built with React, TypeScript and Vite.

- `npm install`, then `npm run dev` to work on it
- `npm run build` checks the types and builds the site into `dist/`
- A push to `main` publishes the site to GitHub Pages

`src/places.ts` holds the carousel places and the photo credits. The photos come from
Unsplash, whose licence allows free commercial use without a credit.

`src/months.ts` holds the best places for each month. The page
shows one note with all sources, and a reason may only say what its sources say. They follow the usual yearly weather,
so they need no regular updates. The Trincomalee photo must keep its visible credit.

`src/destinations.ts` holds the page of each destination. It has no prices or opening times,
because those change often.

`src/live.ts` collects nearby places, photos, opening times and places to eat from Wikipedia, Wikivoyage and
OpenStreetMap. They need no key. `src/hours.ts` works out what is open now. The weather comes live from MET Norway.

Once a month, `scripts/update-places.mjs` saves the places in Firebase (Firestore, `places/{slug}`), started by
`.github/workflows/update-places.yml`. It needs the repository secret `FIREBASE_SERVICE_ACCOUNT`. The pages read the
saved copy when `VITE_FIREBASE_PROJECT` is set during the build. Each browser keeps its copy for a week.
What is not saved is loaded live. Data from Google
(reviews, times, photos) must not be saved there, because Google does not allow it.

The first version of the site (Astro) is saved under the tag `v1-astro-site`.
