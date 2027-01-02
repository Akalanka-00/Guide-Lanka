import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type WheelEvent } from 'react';
import { flushSync } from 'react-dom';
import { placeLink } from '../destinations';
import type { SpotId } from '../months';
import { places } from '../places';

type Props = {
  index: number;
  onChange: (index: number) => void;
  onOpen: (event: MouseEvent<HTMLElement>, id: SpotId) => void;
};

/**
 * fade: photos cross-fade (auto-play, dots, navbar)
 * drag: photos sit side by side and follow the finger
 * settle: they glide to their resting place after the finger lifts
 * reset: the side photos are hidden again, without a fade
 */
type Phase = 'fade' | 'drag' | 'settle' | 'reset';

const SLIDE_TIME = 7000;
const SETTLE_TIME = 800; // same as the transition in styles.css
const DRAG_START = 8;
const FLICK_SPEED = 0.4; // pixels per millisecond
const TOUCHPAD_DISTANCE = 40;
const TOUCHPAD_PAUSE = 160; // no movement for this long means the touchpad swipe is over

const count = places.length;
const wrap = (index: number) => (index + count) % count;

export function Carousel({ index, onChange, onOpen }: Props) {
  // Hovering the dots or moving to them with the keyboard holds the current place.
  const [held, setHeld] = useState(false);
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(new Set());
  const [phase, setPhase] = useState<Phase>('fade');
  const [swiped, setSwiped] = useState<{ index: number; step: number } | null>(null);
  const root = useRef<HTMLElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; time: number; active: boolean } | null>(null);
  // A swipe also ends with a click, which must not open the place.
  const swipedNow = useRef(false);
  const touchpad = useRef({ x: 0, done: false, timer: 0 });
  const settleTimer = useRef(0);
  const place = places[index]!;
  const ready = loaded.has(place.id);

  useEffect(() => {
    // People who ask for less motion change the photos themselves.
    if (held || !ready || phase !== 'fade' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => onChange(wrap(index + 1)), SLIDE_TIME);
    return () => window.clearTimeout(timer);
  }, [held, ready, phase, index, onChange]);

  useEffect(() => {
    if (phase !== 'reset') return;
    // Wait until the side photos are hidden before fades are allowed again.
    const frame = requestAnimationFrame(() => setPhase('fade'));
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  useEffect(() => setSwiped((last) => (last?.index === index ? last : null)), [index]);
  useEffect(() => () => window.clearTimeout(settleTimer.current), []);

  // Set directly on the element, so following the finger does not re-render the page.
  const moveTo = (x: number) => {
    const width = root.current!.clientWidth;
    root.current!.style.setProperty('--drag', `${x}px`);
    root.current!.style.setProperty('--away', String(Math.min(1, (Math.abs(x) / width) * 2)));
  };

  /** Finishes a swipe that is `x` pixels along: step 1 is the next place, -1 the previous, 0 goes back. */
  const settle = (step: number, x: number) => {
    const element = root.current!;
    window.clearTimeout(settleTimer.current);
    flushSync(() => {
      setPhase('drag');
      if (step) {
        const next = wrap(index + step);
        setSwiped({ index: next, step });
        onChange(next);
      }
    });
    // The new place is the middle one now. Shift everything so the photos stay where the finger left them.
    moveTo(x + step * element.clientWidth);
    if (step) element.style.setProperty('--away', '0');
    void element.offsetWidth;
    flushSync(() => setPhase('settle'));
    moveTo(0);
    settleTimer.current = window.setTimeout(() => setPhase('reset'), SETTLE_TIME);
  };

  const onPointerDown = (event: PointerEvent) => {
    swipedNow.current = false;
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, active: false };
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const x = event.clientX - start.x;
    if (!start.active) {
      if (Math.abs(x) < DRAG_START || Math.abs(x) < Math.abs(event.clientY - start.y)) return;
      start.active = true;
      swipedNow.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      window.clearTimeout(settleTimer.current);
      setPhase('drag');
    }
    moveTo(x);
  };

  const endDrag = (event: PointerEvent, cancelled = false) => {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    if (!start.active) return;
    const x = event.clientX - start.x;
    const far = Math.abs(x) > root.current!.clientWidth * 0.2;
    const flicked = Math.abs(x) > 25 && Math.abs(x) / Math.max(1, event.timeStamp - start.time) > FLICK_SPEED;
    if (cancelled) settle(0, 0);
    else settle(far || flicked ? (x < 0 ? 1 : -1) : 0, x);
  };

  // A two-finger swipe on a touchpad arrives as sideways scrolling. One swipe moves one place.
  const onWheel = (event: WheelEvent) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const swipe = touchpad.current;
    window.clearTimeout(swipe.timer);
    swipe.timer = window.setTimeout(() => (touchpad.current = { x: 0, done: false, timer: 0 }), TOUCHPAD_PAUSE);
    if (swipe.done) return;
    swipe.x += event.deltaX;
    if (Math.abs(swipe.x) < TOUCHPAD_DISTANCE) return;
    swipe.done = true;
    settle(swipe.x > 0 ? 1 : -1, 0);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') settle(1, 0);
    if (event.key === 'ArrowLeft') settle(-1, 0);
  };

  return (
    <section
      ref={root}
      className="carousel"
      data-phase={phase}
      aria-roledescription="carousel"
      aria-label="Places to see in Sri Lanka"
      onKeyDown={onKeyDown}
      onWheel={onWheel}
    >
      <div
        className="slides"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={(event) => endDrag(event, true)}
        onClick={(event) => !swipedNow.current && onOpen(event, place.id)}
      >
        {places.map((item, i) => {
          const side = i === wrap(index + 1) ? 1 : i === wrap(index - 1) ? -1 : 0;
          // The places on each side load as soon as the current photo is there.
          if (i !== index && !(side && ready) && !loaded.has(item.id)) return null;
          const className = i === index ? 'slide is-current' : side ? 'slide is-side' : 'slide';
          return (
            <div key={item.id} className={className} style={{ '--side': side } as CSSProperties}>
              <img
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
            </div>
          );
        })}
      </div>

      <div
        className="caption"
        key={place.id}
        aria-live={held ? 'polite' : 'off'}
        style={{ '--from': `${swiped?.index === index ? swiped.step * 5 : 0}rem` } as CSSProperties}
      >
        <h1>
          <a href={placeLink(place.id)} onClick={(event) => onOpen(event, place.id)}>
            {place.name}
          </a>
        </h1>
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
