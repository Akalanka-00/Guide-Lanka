# Guide Lanka

A static Astro site that checks a tourist’s Sri Lanka plan and driver quotes.

- `npm run dev`: work on the site at http://localhost:4321
- `npm run build`: create the site in `dist/`
- `npm test`: test the checking rules
- `npm run launch-check`: list settings still missing from `site.config.mjs`
- `node scripts/check-links.mjs`: check links and page titles after a build

Pushing to `main` tests the site and publishes it to GitHub Pages
(`.github/workflows/deploy.yml`).

Guides are Markdown files in `src/content/guides`. Copy one to start a new guide.
Update `checked` only when you have re-verified the facts. Season ratings are in
`src/data/places.ts` and month text is in `src/data/months.ts`.

Recheck often: the visa list (eta.gov.lk), the Kandy to Ella train, and entry fees.

## The checkers

- Trip rules: `src/lib/trip.ts`. Places and seasons: `src/data/stops.ts`.
- Quote rules and the published price range: `src/lib/quote.ts`.
- Drive times: `src/data/drive.json`, from OSRM and OpenStreetMap, December 2026.
- The train warning and driver price range are dated facts. Update them when they change.
- Live weather, exchange rate and UK advice: `src/components/Today.astro`.
