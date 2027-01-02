import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { currentMonth, months } from '../months';

type PickProps = { pick: (typeof months)[number]['picks'][number]; column: number };

function PickCard({ pick: { name, reason, weather, photo }, column }: PickProps) {
  const card = useRef<HTMLLIElement>(null);
  const [seen, setSeen] = useState(false);

  // The photo opens the first time the card comes on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(card.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <li ref={card} className={seen ? 'is-seen' : undefined} style={{ '--column': column } as CSSProperties}>
      <div className="photo">
        <img
          alt={photo.alt}
          loading="lazy"
          sizes="(max-width: 50rem) 100vw, 50vw"
          srcSet={photo.srcSet}
          src={photo.src}
          style={{ objectPosition: photo.focus }}
        />
      </div>
      <h3>{name}</h3>
      <p className="weather">{weather}</p>
      <p>{reason}</p>
      {photo.credit.licence && (
        <p className="photo-credit">
          <a href={photo.credit.source}>Photo</a> by {photo.credit.author},{' '}
          <a href={photo.credit.licenceUrl}>{photo.credit.licence}</a>, resized
        </p>
      )}
    </li>
  );
}

export function MonthPicker() {
  const [selected, setSelected] = useState(currentMonth);
  const month = months[selected]!;

  return (
    <section className="month" aria-labelledby="month-title">
      <h2 id="month-title" aria-live="polite">
        Where to go in {month.name}
      </h2>

      <fieldset className="month-list">
        <legend className="sr-only">Choose a month</legend>
        {months.map(({ name }, index) => (
          <label key={name}>
            <input
              type="radio"
              name="month"
              aria-label={name}
              checked={index === selected}
              onChange={() => setSelected(index)}
            />
            <span aria-hidden="true">{name.slice(0, 3)}</span>
          </label>
        ))}
      </fieldset>

      <p className="month-text">{month.text}</p>

      <ul className="picks">
        {month.picks.map((pick, index) => (
          // The month is part of the key, so the photos open again when the month changes.
          <PickCard key={`${month.name}-${pick.id}`} pick={pick} column={index % 3} />
        ))}
      </ul>

      <div className="sources">
        <h3>Sources for {month.name}</h3>
        <ul>
          {month.sources.map(({ name, about, url, places }) => (
            <li key={url}>
              <a href={url}>
                {name}, {about}
              </a>
              <span>{places.length ? places.join(', ') : 'All places'}</span>
            </li>
          ))}
        </ul>
        <p>
          Rainy days are long-term averages from the nearest weather station, not a forecast. Sources read in January
          2027.
        </p>
      </div>
    </section>
  );
}
