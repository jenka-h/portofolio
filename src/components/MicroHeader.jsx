import { useState } from 'react';
import { PlaceholderIcon } from './Icons';

export function MicroHeader({ activeId, onNavigate, name }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id: 'intro', label: 'About' },
    { id: 'projects', label: 'Projects' },
    { id: 'awards', label: 'Writing' },
    { id: 'experience', label: 'Experience' },
  ];

  const handleSelect = (id) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="pill-nav">
      <div className="pill-nav__bar">
        <button
          type="button"
          className="pill-nav__brand"
          onClick={() => handleSelect('intro')}
          aria-label="Scroll to top"
        >
          {name}
        </button>

        <nav className="pill-nav__links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="pill-nav__link"
              data-active={activeId === item.id}
              onClick={() => handleSelect(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="pill-nav__right">
          <button
            type="button"
            className="pill-nav__cta"
            data-active={activeId === 'contact'}
            onClick={() => handleSelect('contact')}
          >
            <span>Let&apos;s Talk</span>
            <PlaceholderIcon name="external" />
          </button>

          <button
            type="button"
            className="pill-nav__menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <PlaceholderIcon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="pill-nav__drawer" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="pill-nav__drawer-link"
              data-active={activeId === item.id}
              onClick={() => handleSelect(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
