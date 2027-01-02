import { useEffect, useState } from 'react';
import { Carousel } from './components/Carousel';
import { ComingNext } from './components/ComingNext';
import { MonthPicker } from './components/MonthPicker';
import { Navbar } from './components/Navbar';
import { pages } from './pages';

const readHash = () => window.location.hash.replace(/^#\/?/, '');

export function App() {
  const [route, setRoute] = useState(readHash);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const update = () => setRoute(readHash());
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  const page = pages.find((item) => item.path === route);

  const showPlace = (index: number) => {
    setSlide(index);
    if (page) window.location.hash = '/';
  };

  return (
    <>
      <Navbar route={route} onPlace={showPlace} />
      <main>
        {page ? (
          <ComingNext page={page} />
        ) : (
          <>
            <Carousel index={slide} onChange={setSlide} />
            <MonthPicker />
          </>
        )}
      </main>
    </>
  );
}
