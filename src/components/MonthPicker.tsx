import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { placeLink } from '../destinations';
import { months, sources, type SpotId } from '../months';

const link = (id: keyof typeof sources, text = sources[id].name) => <a href={sources[id].url}>{text}</a>;

type Open = (event: MouseEvent<HTMLElement>, id: SpotId) => void;
type PickProps = { pick: (typeof months)[number]['picks'][number]; column: number; onOpen: Open };
type Props = { selected: number; onSelect: (month: number) => void; onOpen: Open };

function PickCard({ pick: { id, name, reason, weather, photo }, column, onOpen }: PickProps) {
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
      <a href={placeLink(id)} onClick={(event) => onOpen(event, id)}>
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
      </a>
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

export function MonthPicker({ selected, onSelect, onOpen }: Props) {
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
              onChange={() => onSelect(index)}
            />
            <span aria-hidden="true">{name.slice(0, 3)}</span>
          </label>
        ))}
      </fieldset>

      <p className="month-text">{month.text}</p>

      <ul className="picks">
        {month.picks.map((pick, index) => (
          // The month is part of the key, so the photos open again when the month changes.
          <PickCard key={`${month.name}-${pick.id}`} pick={pick} column={index % 3} onOpen={onOpen} />
        ))}
      </ul>

      <p className="sources">
        The places and reasons come from {link('rough')}, Lonely Planet ({link('lonely', 'when to go')} and{' '}
        {link('safari', 'wildlife')}), {link('intrepid')}, {link('parks')} and {link('calendar')}. Rainy days are long-term
        averages from the nearest weather station in {link('rain')}, not a forecast. All read in January 2027.
      </p>
    </section>
  );
}
