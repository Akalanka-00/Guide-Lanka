import { useEffect, useState } from 'react';
import type { Destination } from '../destinations';
import { openNow, sayWeek } from '../hours';
import { addTimes, loadMap, loadSights, loadStory, loadWeather, type Hours, type Sight, type Sky } from '../live';

type Props = { place: Destination };
type Loaded<T> = { state: 'loading' } | { state: 'failed' } | { state: 'ready'; value: T };

function useLive<T>(load: () => Promise<T>, attempt = 0): Loaded<T> {
  const [result, setResult] = useState<Loaded<T>>({ state: 'loading' });
  // Each page has its own copy of these parts, so the place never changes here.
  useEffect(() => {
    let left = false;
    setResult({ state: 'loading' });
    load().then(
      (value) => left || setResult({ state: 'ready', value }),
      () => left || setResult({ state: 'failed' }),
    );
    return () => void (left = true);
  }, [attempt]);
  return result;
}

const skies: Record<Sky, [name: string, drawing: string]> = {
  sun: ['Sunny', 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1'],
  part: ['Partly cloudy', 'M8 11a4 4 0 1 1 6.5-4.6M9 1v1.5M2.5 4.5l1 1M1 11h1.5M8 20h9a4 4 0 0 0 .5-8 6 6 0 0 0-11.3 1.5A3.3 3.3 0 0 0 8 20'],
  cloud: ['Cloudy', 'M7 19h10.5a4.5 4.5 0 0 0 .5-9 6.5 6.5 0 0 0-12.4 1.8A3.7 3.7 0 0 0 7 19'],
  rain: ['Rain', 'M7 15h10.5a4.3 4.3 0 0 0 .5-8.6A6.3 6.3 0 0 0 6 8.2 3.5 3.5 0 0 0 7 15M8 18l-1 3M12.5 18l-1 3M17 18l-1 3'],
  storm: ['Thunderstorms', 'M7 14h10.5a4.3 4.3 0 0 0 .5-8.6A6.3 6.3 0 0 0 6 7.2 3.5 3.5 0 0 0 7 14M13 12l-3 5h4l-3 5'],
};

const SkyIcon = ({ sky }: { sky: Sky }) => (
  <svg viewBox="0 0 24 24" role="img" aria-label={skies[sky][0]}>
    <path d={skies[sky][1]} />
  </svg>
);

export function WeatherNow({ place }: Props) {
  const weather = useLive(() => loadWeather(place));
  if (weather.state === 'failed') return null;
  const value = weather.state === 'ready' ? weather.value : undefined;
  return (
    <section className="weather-now" aria-label={`Weather in ${place.name}`} aria-busy={!value}>
      {value && (
        <>
          <p className="now">
            <SkyIcon sky={value.sky} />
            <strong>{value.now}°</strong>
            <span>{skies[value.sky][0]} now</span>
          </p>
          <ol>
            {value.days.map((day) => (
              <li key={day.name}>
                <span>{day.name}</span>
                <SkyIcon sky={day.sky} />
                <strong>{day.high}°</strong>
                <span>{Math.round(day.rain)} mm rain</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

export function Story({ place }: Props) {
  const story = useLive(() => loadStory(place));
  if (story.state !== 'ready' || !story.value.length) return null;
  return (
    <div className="story">
      <h2>More about {place.town ?? place.name}</h2>
      {story.value.map((part) => (
        <p key={part}>{part}</p>
      ))}
    </div>
  );
}

function Times({ hours }: { hours?: Hours }) {
  if (!hours) return null;
  const now = hours.week && openNow(hours.week);
  return (
    <p className="times">
      {now && <strong className={now.open ? 'is-open' : undefined}>{now.text}</strong>}
      <span>
        {hours.week ? sayWeek(hours.week) : `Open: ${hours.text.replace(/^sunrise-sunset$/, 'sunrise to sunset')}`}
        {hours.year && ` (listed in ${hours.year})`}
      </span>
    </p>
  );
}

/** Google Maps shows the reviews, photos and current opening times of a place. */
function GoogleLink({ name, near }: { name: string; near?: string }) {
  const query = encodeURIComponent([name, !name.includes(near ?? '') && near, 'Sri Lanka'].filter(Boolean).join(', '));
  return (
    <a href={`https://www.google.com/maps/search/?api=1&query=${query}`} target="_blank" rel="noopener">
      Reviews and times on Google Maps<span className="sr-only"> for {name}, opens in a new tab</span>
    </a>
  );
}

const away = (km: number, from: string) => (km < 1 ? `Less than 1 km from ${from}` : `About ${Math.round(km)} km from ${from}`);

function Links({ sight, town }: { sight: Sight; town: string }) {
  return (
    <p className="links">
      {/* A place far away belongs to another town, and the wrong town would confuse the search. */}
      <GoogleLink name={sight.name} near={sight.km !== undefined && sight.km < 8 ? town : undefined} />
      {sight.article && (
        <a href={`https://en.wikipedia.org/wiki/${encodeURIComponent(sight.article.replace(/ /g, '_'))}`}>
          Wikipedia<span className="sr-only"> on {sight.name}</span>
        </a>
      )}
    </p>
  );
}

export function NearbyPlaces({ place }: Props) {
  const [attempt, setAttempt] = useState(0);
  const town = place.town ?? place.name;
  const found = useLive(() => loadSights(place), attempt);
  const map = useLive(() => loadMap(place), attempt);
  const base = found.state === 'ready' ? found.value : { sights: [], others: [] };
  const { sights, others } = map.state === 'ready' ? addTimes(place, base, map.value.times) : base;
  const food = map.state === 'ready' ? map.value.food : [];

  return (
    <>
      <section aria-busy={found.state === 'loading'}>
        <h2>Places to visit near {place.name}</h2>
        {found.state === 'loading' && <p className="loading">Finding places near {place.name}…</p>}
        {found.state === 'failed' && (
          <p>
            The places could not be loaded. Check your connection, then{' '}
            <button type="button" className="again" onClick={() => setAttempt(attempt + 1)}>
              try again
            </button>
            .
          </p>
        )}
        <ul className="sights">
          {sights.map((sight) => (
            <li key={sight.name}>
              <img src={sight.photo!.src} alt={sight.name} loading="lazy" />
              <h3>{sight.name}</h3>
              {sight.km !== undefined && <p className="away">{away(sight.km, town)}</p>}
              <Times hours={sight.hours} />
              {sight.text && <p>{sight.text}</p>}
              <Links sight={sight} town={town} />
              <p className="photo-credit">
                <a href={sight.photo!.page}>Photo</a>: {sight.photo!.credit}
              </p>
            </li>
          ))}
        </ul>
        {others.length > 0 && (
          <>
            <h3 className="others-title">{sights.length ? 'More places' : 'Places without a photo'}</h3>
            <ul className="others">
              {others.map((sight) => (
                <li key={sight.name}>
                  <h4>{sight.name}</h4>
                  <Times hours={sight.hours} />
                  {sight.text && <p>{sight.text}</p>}
                  <Links sight={sight} town={town} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {food.length > 0 && (
        <section>
          <h2>Places to eat</h2>
          <ul className="others">
            {food.map((item) => (
              <li key={item.name + item.km}>
                <h4>{item.name}</h4>
                <p className="away">{item.kind[0]!.toUpperCase() + item.kind.slice(1)}</p>
                <Times hours={item.hours} />
                <p className="links">
                  <GoogleLink name={item.name} near={town} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
