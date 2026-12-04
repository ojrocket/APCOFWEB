'use client';

import { useEffect, useState } from 'react';

export default function SiteControls() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem('apcof-theme');
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = (enabled) => {
      setDarkMode(enabled);
      document.documentElement.dataset.theme = enabled ? 'dark' : 'light';
    };
    applyTheme(stored ? stored === 'dark' : colorScheme.matches);
    const handleSystemThemeChange = (event) => {
      if (!window.localStorage.getItem('apcof-theme')) applyTheme(event.matches);
    };
    colorScheme.addEventListener('change', handleSystemThemeChange);
    return () => colorScheme.removeEventListener('change', handleSystemThemeChange);
  }, []);

  const toggleTheme = () => {
    const next = document.documentElement.dataset.theme !== 'dark';
    setDarkMode(next);
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    window.localStorage.setItem('apcof-theme', next ? 'dark' : 'light');
  };

  return (
    <div className="site-controls" aria-label="Site tools">
      <button type="button" className="utility-button" onClick={() => window.dispatchEvent(new Event('site:open-search'))}>
        <span aria-hidden="true">⌕</span> <span>Search</span>
      </button>
      <button type="button" className="utility-button" onClick={toggleTheme} aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}>
        <span aria-hidden="true">{darkMode ? '☀' : '☾'}</span> <span>{darkMode ? 'Light' : 'Dark'} mode</span>
      </button>
    </div>
  );
}
