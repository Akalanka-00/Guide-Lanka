import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { places } from '../places';

type Props = { index: number; onChange: (index: number) => void };

const SWIPE_DISTANCE = 45;
const wrap = (index: number) => (index + places.length) % places.length;

export function Carousel({ index, onChange }: Props) {
  // People who ask for less motion start with the slideshow paused.
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(new Set());
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const place = places[index]!;
  const ready = loaded.has(place.id);

  const go = (step: number) => onChange(wrap(index + step));

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') go(1);
    if (event.key === 'ArrowLeft') go(-1);
  };

  const onPointerUp = (event: PointerEvent) => {
    const start = dragStart.current;
    dragStart.current = null;
    if (!start) return;
    const x = event.clientX - start.x;
    if (Math.abs(x) > SWIPE_DISTANCE && Math.abs(x) > Math.abs(event.clientY - start.y)) go(x < 0 ? 1 : -1);
  };

  return (
    <section
      className={playing ? 'carousel' : 'carousel is-paused'}
      aria-roledescription="carousel"
      aria-label="Places to see in Sri Lanka"
      onKeyDown={onKeyDown}
    >
      <div
        className="slides"
        onPointerDown={(event) => (dragStart.current = { x: event.clientX, y: event.clientY })}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (dragStart.current = null)}
      >
        {places.map((item, i) => {
          const near = i === index || i === wrap(index + 1);
          if (!near && !loaded.has(item.id)) return null;
          return (
            <img
              key={item.id}
              className={i === index ? 'is-current' : undefined}
              alt={item.alt}
              aria-hidden={i !== index}
              // The photo is cropped to fill the screen, so tall screens need a wider file.
              sizes="max(100vw, 150vh)"
              srcSet={item.srcSet}
              src={item.src}
              style={{ objectPosition: item.focus, transformOrigin: item.focus }}
              fetchPriority={i === index ? 'high' : 'low'}
              draggable={false}
              onLoad={() => setLoaded((old) => new Set(old).add(item.id))}
            />
          );
        })}
      </div>

      <div className="caption" key={place.id} aria-live={playing ? 'off' : 'polite'}>
        <h1>{place.name}</h1>
        <p>{place.text}</p>
      </div>

      <div className="controls">
        <div className="buttons">
          <button type="button" aria-label="Previous place" onClick={() => go(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
          </button>
          <button type="button" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(!playing)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={playing ? 'M9 6v12M15 6v12' : 'M8 5.5v13l10-6.5z'} />
            </svg>
          </button>
          <button type="button" aria-label="Next place" onClick={() => go(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </div>

        <ol>
          {places.map((item, i) => (
            <li key={item.id}>
              <button type="button" aria-label={`Show ${item.name}`} aria-current={i === index || undefined} onClick={() => onChange(i)}>
                <span className="track">
                  {/* The bar filling up is the timer: when it ends, the next place shows. */}
                  {i === index && ready && <span className="fill" onAnimationEnd={() => go(1)} />}
                </span>
                <span className="label">{item.name}</span>
              </button>
            </li>
          ))}
        </ol>

        <p className="credit">
          Photo: <a href={place.credit.source}>{place.credit.author}</a>,{' '}
          <a href={place.credit.licenceUrl}>{place.credit.licence}</a>
        </p>
      </div>
    </section>
  );
}
