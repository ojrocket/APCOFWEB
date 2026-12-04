'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import AuthBanner from './AuthBanner';
import SiteNavigation from './SiteNavigation';
import SiteControls from './SiteControls';
import LastUpdated from './LastUpdated';

export default function SiteChrome({ settings, headerLinks, footerLinks, userJson, lastUpdated, children }) {
  const pathname = usePathname();
  const isTelugu = pathname === '/te' || pathname?.startsWith('/te/');
  const localizedHref = (href) => isTelugu ? `/te${href === '/' ? '' : href}` : href;
  const siteName = isTelugu ? settings.site_name_te : settings.site_name_en;
  const tagline = isTelugu ? settings.site_tagline_te : settings.site_tagline_en;

  useEffect(() => {
    document.documentElement.lang = isTelugu ? 'te' : 'en';
  }, [isTelugu]);

  return (
    <>
      <div className="govt-banner">
        <div className="container govt-banner-inner">
          <span>GOVERNMENT OF ANDHRA PRADESH | ఆంధ్రప్రదేశ్ ప్రభుత్వం</span>
          <div className="govt-banner-actions">
            <AuthBanner userJson={userJson} />
            <a href="#main-content" className="govt-banner-link">
              {isTelugu ? 'ముఖ్యమైన విషయానికి వెళ్ళండి' : 'Skip to main content'}
            </a>
          </div>
        </div>
      </div>

      <header className="main-header">
        <div className="container header-inner">
          <div className="logo-section">
            <span style={{ fontSize: '2.25rem' }} aria-hidden="true">🏛️</span>
            <div className="logo-text">
              <h1 className="logo-title">{siteName}</h1>
              <span className="logo-subtitle">{tagline}</span>
            </div>
          </div>
          <div className="lang-switcher" aria-label="Language">
            <a href="/" className={`lang-btn${isTelugu ? '' : ' active'}`} aria-current={isTelugu ? undefined : 'page'}>English</a>
            <a href="/te" className={`lang-btn${isTelugu ? ' active' : ''}`} aria-current={isTelugu ? 'page' : undefined}>తెలుగు</a>
          </div>
          <SiteControls />
        </div>
      </header>

      <SiteNavigation
        language={isTelugu ? 'te' : 'en'}
        links={headerLinks.map((link) => ({ ...link, href: localizedHref(link.href) }))}
      />

      <main id="main-content" tabIndex="-1">
        {children}
      </main>

      <footer className="main-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <h4 className="footer-title">{siteName}</h4>
              <p style={{ color: '#d1d5db', fontSize: '0.85rem' }}>{settings.contact_address}</p>
              <p style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
                {isTelugu ? 'ఫోన్:' : 'Phone:'} {settings.contact_phone} | {isTelugu ? 'ఈమెయిల్:' : 'Email:'} {settings.contact_email}
              </p>
            </div>
            <div>
              <h4 className="footer-title">{isTelugu ? 'త్వరిత నావిగేషన్' : 'Quick Navigation'}</h4>
              <ul className="footer-links">
                {headerLinks.slice(0, 5).map((link, index) => (
                  <li key={`${link.href}-${index}`}><a href={localizedHref(link.href)}>{isTelugu ? link.label_te : link.label_en}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="footer-title">{isTelugu ? 'సహాయం & విధానాలు' : 'Help & Policies'}</h4>
              <ul className="footer-links">
                {footerLinks.map((link, index) => (
                  <li key={`${link.href}-${index}`}><a href={localizedHref(link.href)}>{isTelugu ? link.label_te : link.label_en}</a></li>
                ))}
                <li><a href="/privacy-policy">{isTelugu ? 'గోప్యతా విధానం' : 'Privacy Policy'}</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <LastUpdated date={lastUpdated} />
            <p>© {new Date().getFullYear()} {siteName}. {isTelugu ? 'అన్ని హక్కులు ప్రత్యేకించబడ్డాయి.' : 'All rights reserved.'}</p>
            <p style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>
              {isTelugu ? 'ఈ వెబ్‌సైట్ WCAG 2.1 AA మరియు GIGW మార్గదర్శకాలకు అనుగుణంగా నిర్మించబడింది.' : 'Website built to comply with WCAG 2.1 AA & GIGW guidelines.'}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
