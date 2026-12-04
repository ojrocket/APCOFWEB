'use client';

import { useEffect, useRef, useState } from 'react';

const searchPages = [
  { title: 'Home', href: '/', description: 'Department of Fisheries, Andhra Pradesh; schemes and announcements' },
  { title: 'About Us', href: '/about-us', description: 'Department history, mission and services' },
  { title: 'Organization', href: '/organization-structure', description: 'Department officers and organizational structure' },
  { title: 'Schemes', href: '/schemes', description: 'Welfare and subsidy schemes for fisheries' },
  { title: 'Acts & G.O.s', href: '/acts-and-gos', description: 'Acts, government orders and guidelines' },
  { title: 'Notifications', href: '/notifications', description: 'Latest recruitment, tender and public notices' },
  { title: 'Events & Gallery', href: '/events-and-gallery', description: 'Department events and photo gallery' },
  { title: 'Publications', href: '/publications', description: 'Reports, publications and digital library' },
  { title: 'Contact Us', href: '/contact-us', description: 'Headquarters contact details and location' },
  { title: 'Submit a Grievance', href: '/grievance', description: 'Submit a suggestion, complaint or grievance' },
  { title: 'RTI', href: '/rti', description: 'Right to Information resources' },
  { title: 'Privacy Policy', href: '/privacy-policy', description: 'Privacy and website preference information' }
];

const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id'];

export default function SiteEnhancements({ contactEmail }) {
  const [cookieChoice, setCookieChoice] = useState('pending');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [currentPageContent, setCurrentPageContent] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const attribution = {};
    const cookiePreference = window.localStorage.getItem('apcof-cookie-choice');
    utmKeys.forEach((key) => {
      const value = params.get(key);
      if (value) attribution[key] = value;
    });
    if (cookiePreference === 'accepted' && Object.keys(attribution).length) {
      window.localStorage.setItem('apcof-utm', JSON.stringify(attribution));
    }

    setCookieChoice(cookiePreference || 'pending');
    const openSearch = () => {
      setCurrentPageContent(document.querySelector('#main-content')?.innerText || '');
      setSearchOpen(true);
    };
    window.addEventListener('site:open-search', openSearch);
    return () => window.removeEventListener('site:open-search', openSearch);
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0);
      setShowTop(window.scrollY > 320);
      document.querySelector('.main-header')?.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    if (!searchOpen) return undefined;
    searchInputRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSearchOpen(false);
      if (event.key === 'Tab') {
        const dialog = document.querySelector('.search-dialog');
        const focusable = dialog?.querySelectorAll('input, button, a[href]');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen]);

  const currentPage = currentPageContent
    ? [{ title: 'Current page content', href: window.location.pathname, description: currentPageContent.slice(0, 400) }]
    : [];
  const results = [...searchPages, ...currentPage].filter((page) => `${page.title} ${page.description}`.toLowerCase().includes(query.trim().toLowerCase()));
  const chooseCookie = (choice) => {
    window.localStorage.setItem('apcof-cookie-choice', choice);
    if (choice === 'accepted') {
      const params = new URLSearchParams(window.location.search);
      const attribution = Object.fromEntries(utmKeys.map((key) => [key, params.get(key)]).filter(([, value]) => value));
      if (Object.keys(attribution).length) window.localStorage.setItem('apcof-utm', JSON.stringify(attribution));
    } else {
      window.localStorage.removeItem('apcof-utm');
    }
    setCookieChoice(choice);
  };

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" style={{ transform: `scaleX(${scrollProgress / 100})` }} />
      {showTop && (
        <button className="back-to-top" type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          ↑
        </button>
      )}
      <a className="floating-contact" href={`mailto:${contactEmail || 'commr-fisheries@ap.gov.in'}`} aria-label="Contact the Department">
        <span aria-hidden="true">✉</span><span className="floating-contact-label">Contact</span>
      </a>

      {cookieChoice === 'pending' && (
        <section className="cookie-banner" aria-label="Cookie preferences">
          <p>We store your theme and this choice in your browser. Accept to save campaign attribution for forms; decline to skip it. See our <a href="/privacy-policy">Privacy Policy</a>.</p>
          <div className="cookie-actions">
            <button type="button" className="btn btn-secondary" onClick={() => chooseCookie('declined')}>Decline</button>
            <button type="button" className="btn btn-primary" onClick={() => chooseCookie('accepted')}>Accept</button>
          </div>
        </section>
      )}

      {searchOpen && (
        <div className="search-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}>
          <section className="search-dialog" role="dialog" aria-modal="true" aria-labelledby="site-search-title">
            <div className="search-dialog-heading">
              <h2 id="site-search-title">Search the website</h2>
              <button type="button" className="icon-button" aria-label="Close search" onClick={() => setSearchOpen(false)}>×</button>
            </div>
            <label htmlFor="site-search-input">Search pages and topics</label>
            <input
              ref={searchInputRef}
              id="site-search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try schemes, publications, grievance..."
            />
            <ul className="search-results" aria-live="polite">
              {results.map((result) => (
                <li key={`${result.href}-${result.title}`}>
                  <a href={result.href} onClick={() => setSearchOpen(false)}>
                    <strong>{result.title}</strong><span>{result.description}</span>
                  </a>
                </li>
              ))}
              {results.length === 0 && <li className="search-empty">No matching pages. Try a different search.</li>}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}
