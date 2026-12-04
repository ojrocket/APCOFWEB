'use client';

import { useEffect, useRef, useState } from 'react';

export default function SiteNavigation({ links, language = 'en' }) {
  const [open, setOpen] = useState(false);
  const navigationRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        closeButtonRef.current?.focus();
      }
    };
    const handlePointerDown = (event) => {
      if (!navigationRef.current?.contains(event.target)) setOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open]);

  return (
    <nav className="site-navigation" aria-label={language === 'te' ? 'ప్రధాన నావిగేషన్' : 'Main navigation'} ref={navigationRef}>
      <div className="container site-navigation-inner">
        <button
          ref={closeButtonRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls={`site-menu-${language}`}
          onClick={() => setOpen((isOpen) => !isOpen)}
        >
          <span className="menu-toggle-icon" aria-hidden="true">{open ? '×' : '☰'}</span>
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
        <ul id={`site-menu-${language}`} className={`main-nav${open ? ' is-open' : ''}`}>
          {links.map((link, index) => (
            <li key={`${link.href}-${index}`}>
              <a className="nav-link" href={link.href} onClick={() => setOpen(false)}>
                {language === 'te' ? link.label_te : link.label_en}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
