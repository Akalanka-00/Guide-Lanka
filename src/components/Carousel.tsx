import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { places } from '../places';

type Props = { index: number; onChange: (index: number) => void };

const SWIPE_DISTANCE = 45;
const SLIDE_TIME = 7000;
const wrap = (index: number) => (index + places.length) % places.length;

export function Carousel({ index, onChange }: Props) {
  // Hovering the dots or moving to them with the keyboard holds the current place.
  const [held, setHeld] = useState(false);
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(new Set());
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const place = places[index]!;
  const ready = loaded.has(place.id);

  const go = (step: number) => onChange(wrap(index + step));

  useEffect(() => {
    // People who ask for less motion change the photos themselves.
    if (held || !ready || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => onChange(wrap(index + 1)), SLIDE_TIME);
    return () => window.clearTimeout(timer);
  }, [held, ready, index, onChange]);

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
      className="carousel"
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

      <div className="caption" key={place.id} aria-live={held ? 'polite' : 'off'}>
        <h1>{place.name}</h1>
        <p>{place.text}</p>
      </div>

      <div
        className="dots"
        onPointerEnter={(event) => event.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={(event) => event.target.matches(':focus-visible') && setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        {places.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Show ${item.name}`}
            aria-current={i === index || undefined}
            onClick={() => onChange(i)}
          />
        ))}
      </div>
    </section>
  );
}
