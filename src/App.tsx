import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { Carousel } from './components/Carousel';
import { ComingNext } from './components/ComingNext';
import { MonthPicker } from './components/MonthPicker';
import { Navbar } from './components/Navbar';
import { PlacePage } from './components/PlacePage';
import { destinations, placeLink } from './destinations';
import { currentMonth, type SpotId } from './months';
import { pages } from './pages';

const HOME_TITLE = document.title;
const readHash = () => window.location.hash.replace(/^#\/?/, '');

export function App() {
  const [route, setRoute] = useState(readHash);
  const [slide, setSlide] = useState(0);
  const [month, setMonth] = useState(currentMonth);
  // Where the visitor was on the home page, so going back returns them to the same photo.
  const homeScroll = useRef(0);

  const page = pages.find((item) => item.path === route);
  const place = destinations.find((item) => `places/${item.slug}` === route);
  const isHome = !page && !place;

  const show = () => {
    if (isHome) homeScroll.current = window.scrollY;
    setRoute(readHash());
  };

  useEffect(() => {
    window.addEventListener('hashchange', show);
    return () => window.removeEventListener('hashchange', show);
  });

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, isHome ? homeScroll.current : 0);
    document.title = place
      ? `${place.name}, Sri Lanka: what to do and when to go | Guide Lanka`
      : page
        ? `${page.label} | Guide Lanka`
        : HOME_TITLE;
  }, [route]);

  const goToTop = () => {
    homeScroll.current = 0;
    window.scrollTo(0, 0);
  };

  const showPlace = (index: number) => {
    setSlide(index);
    goToTop();
    if (!isHome) window.location.hash = '/';
  };

  /** Opens a destination. The photo that was clicked grows into the photo on the new page. */
  const openPlace = (event: MouseEvent<HTMLElement>, id: SpotId) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const open = () => {
      window.history.pushState(null, '', placeLink(id));
      flushSync(show);
    };
    const photo = event.currentTarget.querySelector<HTMLElement>('.photo, .near-photo, .is-current');
    if (!photo || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return open();

    // Only one element may carry the name, so the big photo of the current page gives it up.
    document.querySelector<HTMLElement>('.place-photo')?.style.setProperty('view-transition-name', 'none');
    photo.style.setProperty('view-transition-name', 'place-photo');
    const transition = document.startViewTransition(async () => {
      open();
      const image = document.querySelector<HTMLImageElement>('.place-photo');
      const wait = new Promise((done) => window.setTimeout(done, 500));
      await Promise.race([image?.decode().catch(() => {}), wait]);
    });
    // A skipped animation is fine: the page has still opened.
    transition.ready.catch(() => {});
  };

  return (
    <>
      <Navbar route={route} onHome={goToTop} onPlace={showPlace} />
      <main>
        {page ? (
          <ComingNext page={page} />
        ) : place ? (
          <PlacePage key={place.id} place={place} onOpen={openPlace} />
        ) : (
          <>
            <Carousel index={slide} onChange={setSlide} onOpen={openPlace} />
            <MonthPicker selected={month} onSelect={setMonth} onOpen={openPlace} />
          </>
        )}
      </main>
    </>
  );
}
