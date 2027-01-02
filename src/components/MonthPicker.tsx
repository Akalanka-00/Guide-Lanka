import { useState } from 'react';
import { currentMonth, months } from '../months';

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
        {month.picks.map(({ place, reason, weather }) => (
          <li key={place.id}>
            <img
              alt={place.alt}
              loading="lazy"
              sizes="(max-width: 50rem) 100vw, 50vw"
              srcSet={place.srcSet}
              src={place.src}
              style={{ objectPosition: place.focus }}
            />
            <h3>{place.name}</h3>
            <p className="weather">{weather}</p>
            <p>{reason}</p>
            {'licence' in place.credit && (
              <p className="photo-credit">
                <a href={place.credit.source}>Photo</a> by {place.credit.author},{' '}
                <a href={place.credit.licenceUrl}>{place.credit.licence}</a>, resized
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
