import { useEffect, useRef, useState } from 'react';
import { pages } from '../pages';
import { places } from '../places';

type Props = { route: string; onHome: () => void; onPlace: (index: number) => void };

export function Navbar({ route, onHome, onPlace }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [placesOpen, setPlacesOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const placesButton = useRef<HTMLButtonElement>(null);

  const close = () => {
    setMenuOpen(false);
    setPlacesOpen(false);
  };

  useEffect(() => {
    if (!menuOpen && !placesOpen) return;
    const onPointer = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      (menuOpen ? menuButton : placesButton).current?.focus();
      close();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, placesOpen]);

  return (
    <header className={menuOpen ? 'navbar is-open' : 'navbar'} ref={header}>
      <a
        className="brand"
        href="#/"
        onClick={() => {
          close();
          onHome();
        }}
      >
        Guide Lanka
      </a>

      <button
        ref={menuButton}
        type="button"
        className="menu-button"
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={() => (menuOpen ? close() : setMenuOpen(true))}
      >
        {menuOpen ? 'Close' : 'Menu'}
      </button>

      <nav id="site-menu" aria-label="Main">
        <div className="places">
          <button
            ref={placesButton}
            type="button"
            aria-expanded={placesOpen}
            aria-controls="places-menu"
            onClick={() => setPlacesOpen(!placesOpen)}
          >
            Places
            <svg viewBox="0 0 12 8" aria-hidden="true">
              <path d="m1 1.5 5 5 5-5" />
            </svg>
          </button>
          <ul id="places-menu" hidden={!placesOpen}>
            {places.map((place, index) => (
              <li key={place.id}>
                <button
                  type="button"
                  onClick={() => {
                    onPlace(index);
                    close();
                  }}
                >
                  {place.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
        {pages.map((page) => (
          <a
            key={page.path}
            href={`#/${page.path}`}
            aria-current={route === page.path ? 'page' : undefined}
            onClick={close}
          >
            {page.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
