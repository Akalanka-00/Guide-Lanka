import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { placeLink, type Destination } from '../destinations';
import type { SpotId } from '../months';
import { NearbyPlaces, Story, WeatherNow } from './LivePlace';

type Props = { place: Destination; onOpen: (event: MouseEvent<HTMLElement>, id: SpotId) => void };

const list = new Intl.ListFormat('en');

export function PlacePage({ place, onOpen }: Props) {
  const title = useRef<HTMLHeadingElement>(null);
  const { photo, year } = place;
  const best = year.filter((month) => month.reason);
  const [lat, lon] = place.map;

  // Screen readers start at the name of the new page.
  useEffect(() => title.current?.focus({ preventScroll: true }), []);

  return (
    <article className="place">
      <header className="place-top">
        <div className="place-title">
          <h1 ref={title} tabIndex={-1}>
            {place.name}
          </h1>
          <p>{place.intro}</p>
          <WeatherNow place={place} />
          <dl>
            <div>
              <dt>Best months</dt>
              <dd>{list.format(best.map((month) => month.name))}</dd>
            </div>
            <div>
              <dt>How long to stay</dt>
              <dd>{place.stay}</dd>
            </div>
            <div>
              <dt>From Colombo airport</dt>
              <dd>
                {place.drive[0]} km, about {place.drive[1]} by car
              </dd>
            </div>
          </dl>
        </div>
        <img
          className="place-photo"
          alt={photo.alt}
          sizes="(max-width: 50rem) 100vw, 60vw"
          srcSet={photo.srcSet}
          src={photo.src}
          style={{ objectPosition: photo.focus }}
        />
      </header>

      <div className="place-body">
        <section className="place-about">
          <p>{place.about}</p>
          <Story place={place} />
        </section>

        <NearbyPlaces place={place} />

        <section>
          <h2>What to do</h2>
          <ul className="todo">
            {place.todo.map(([name, text]) => (
              <li key={name}>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>When to go</h2>
          <p>The bars show how many days it usually rains in each month. Yellow months are our suggestions.</p>
          <ol className="year">
            {year.map(({ name, rainyDays, reason }) => (
              <li key={name} className={reason && 'is-best'} style={{ '--days': rainyDays } as CSSProperties}>
                <span className="sr-only">
                  {name}: {rainyDays} rainy days{reason && ', suggested'}
                </span>
                <span className="bar" aria-hidden="true">
                  {rainyDays}
                </span>
                <span className="label" aria-hidden="true">
                  {name.slice(0, 3)}
                </span>
              </li>
            ))}
          </ol>
          <ul className="reasons">
            {best.map(({ name, reason }) => (
              <li key={name}>
                <strong>{name}</strong> {reason}
              </li>
            ))}
          </ul>
        </section>

        <div className="place-pair">
          <section>
            <h2>Getting there</h2>
            <p>{place.getting}</p>
            <p>
              <a href={`https://www.google.com/maps/search/?api=1&query=${lat}%2C${lon}`}>Open {place.name} on the map</a>
            </p>
          </section>
          <section>
            <h2>Good to know</h2>
            <ul className="tips">
              {place.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </section>
        </div>

        <section>
          <h2>Where to go next</h2>
          <ul className="near">
            {place.near.map((next) => (
              <li key={next.id}>
                <a href={placeLink(next.id)} onClick={(event) => onOpen(event, next.id)}>
                  <img
                    className="near-photo"
                    alt=""
                    loading="lazy"
                    sizes="(max-width: 50rem) 100vw, 33vw"
                    srcSet={next.photo.srcSet}
                    src={next.photo.src}
                    style={{ objectPosition: next.photo.focus }}
                  />
                  <h3>{next.name}</h3>
                </a>
                <p>{next.intro}</p>
              </li>
            ))}
          </ul>
          <p>
            <a href="#/">Back to all places</a>
          </p>
        </section>

        <p className="sources">
          Facts about {place.name} come from{' '}
          {place.voyage && (
            <>
              <a href={`https://en.wikivoyage.org/wiki/${place.voyage}`}>Wikivoyage</a> and{' '}
            </>
          )}
          <a href={`https://en.wikipedia.org/wiki/${place.pedia}`}>Wikipedia</a>, and the month advice from the sources on the
          home page, read in January 2027. The nearby places, their photos and text are loaded now from Wikipedia and
          Wikivoyage (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, shortened), the map times and
          places to eat from <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>, and the weather
          from <a href="https://www.met.no/en">MET Norway</a>. Driving times are estimates and can be longer in traffic. Opening
          times can change, so check them before you go.
          {photo.credit.licence && (
            <>
              {' '}
              <a href={photo.credit.source}>Photo</a> by {photo.credit.author},{' '}
              <a href={photo.credit.licenceUrl}>{photo.credit.licence}</a>, resized.
            </>
          )}
        </p>
      </div>
    </article>
  );
}
