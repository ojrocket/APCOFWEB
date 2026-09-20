import React from 'react';
import '../styles/globals.css';

import AuthBanner from '../components/AuthBanner';
import { cookies } from 'next/headers';

export const metadata = {
  title: 'Department of Fisheries, Government of Andhra Pradesh',
  description: 'Official Portal of the Department of Fisheries, Government of Andhra Pradesh. Find subsidy schemes, guidelines, Acts & G.O.s, and notification announcements.',
  robots: 'index, follow',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

async function fetchSettings() {
  try {
    const res = await fetch('http://localhost:4000/api/settings', { cache: 'no-store' });
    const json = await res.json();
    return json.data || {};
  } catch (e) {
    console.error('Failed to fetch settings, using defaults:', e);
    return {
      site_name_en: 'Department of Fisheries, Government of Andhra Pradesh',
      site_name_te: 'ఆంధ్రప్రదేశ్ ప్రభుత్వ మత్స్యశాఖ',
      site_tagline_en: 'Empowering Fisheries, Enriching Livelihoods',
      site_tagline_te: 'మత్స్యసంపదను శక్తివంతం చేయడం, జీవనోపాధిని సుసంపన్నం చేయడం',
      contact_address: 'M.G. Road, Vijayawada - 520010, Andhra Pradesh, India',
      contact_phone: '+91-0866-2578382',
      contact_email: 'commr-fisheries@ap.gov.in',
      header_nav: JSON.stringify([
        { label_en: 'Home', label_te: 'హోమ్', href: '/' },
        { label_en: 'About Us', label_te: 'మా గురించి', href: '/about-us' },
        { label_en: 'Organization', label_te: 'సంస్థ', href: '/organization-structure' },
        { label_en: 'Schemes', label_te: 'పథకాలు', href: '/schemes' },
        { label_en: 'Acts & G.O.s', label_te: 'చట్టాలు & జీ.ఓ.లు', href: '/acts-and-gos' },
        { label_en: 'Notifications', label_te: 'నోటిఫికేషన్లు', href: '/notifications' },
        { label_en: 'Events & Gallery', label_te: 'ఈవెంట్లు & గ్యాలరీ', href: '/events-and-gallery' },
        { label_en: 'Publications', label_te: 'ప్రచురణలు', href: '/publications' },
        { label_en: 'Contact', label_te: 'సంప్రదించండి', href: '/contact-us' }
      ]),
      footer_nav: JSON.stringify([
        { label_en: 'RTI', label_te: 'ఆర్.టి.ఐ', href: '/rti' },
        { label_en: 'Grievance', label_te: 'ఫిర్యాదు', href: '/grievance' },
        { label_en: 'Sitemap', label_te: 'సైట్‌మ్యాప్', href: '/sitemap' }
      ])
    };
  }
}

export default async function RootLayout({ children }) {
  const settings = await fetchSettings();
  const headerLinks = JSON.parse(settings.header_nav || '[]');
  const footerLinks = JSON.parse(settings.footer_nav || '[]');
  
  const cookieStore = cookies();
  const userJson = cookieStore.get('reader_user')?.value;

  // JSON-LD structured data for SEO compliance
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'GovernmentOrganization',
    'name': settings.site_name_en,
    'alternateName': settings.site_name_te,
    'url': 'https://fisheries.ap.gov.in',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': settings.contact_address,
      'addressCountry': 'IN'
    },
    'contactPoint': {
      '@type': 'ContactPoint',
      'telephone': settings.contact_phone,
      'contactType': 'customer service',
      'email': settings.contact_email
    }
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {/* Top official banner */}
        <div className="govt-banner">
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>GOVERNMENT OF ANDHRA PRADESH | ఆంధ్రప్రదేశ్ ప్రభుత్వం</span>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <AuthBanner userJson={userJson} />
              <div style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.3)', margin: '0 1rem' }}></div>
              <a href="#main-content" className="govt-banner-link">Skip to main content</a>
            </div>
          </div>
        </div>

        {/* Main Brand Header */}
        <header className="main-header">
          <div className="container header-inner">
            <div className="logo-section">
              <span style={{ fontSize: '2.25rem' }}>🏛️</span>
              <div className="logo-text">
                <h1 className="logo-title">{settings.site_name_en}</h1>
                <span className="logo-subtitle">{settings.site_tagline_en}</span>
              </div>
            </div>
            
            {/* Language Selection */}
            <div className="lang-switcher">
              <a href="/" className="lang-btn active">English</a>
              <a href="/te" className="lang-btn">తెలుగు</a>
            </div>
          </div>
        </header>

        {/* Navigation Menu */}
        <nav style={{ background: '#0f4c81', padding: '0.5rem 0' }}>
          <div className="container">
            <ul className="main-nav">
              {headerLinks.map((link, idx) => (
                <li key={idx}>
                  <a href={link.href} className="nav-link" style={{ color: '#fff' }}>
                    {link.label_en}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Main Content Body */}
        <main id="main-content">
          {children}
        </main>

        {/* Footer */}
        <footer className="main-footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <h4 className="footer-title">{settings.site_name_en}</h4>
                <p style={{ color: '#d1d5db', fontSize: '0.85rem' }}>{settings.contact_address}</p>
                <p style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
                  Phone: {settings.contact_phone} | Email: {settings.contact_email}
                </p>
              </div>
              <div>
                <h4 className="footer-title">Quick Navigation</h4>
                <ul className="footer-links">
                  {headerLinks.slice(0, 5).map((link, idx) => (
                    <li key={idx}><a href={link.href}>{link.label_en}</a></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="footer-title">Help & Policies</h4>
                <ul className="footer-links">
                  {footerLinks.map((link, idx) => (
                    <li key={idx}><a href={link.href}>{link.label_en}</a></li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="footer-bottom">
              <p>© {new Date().getFullYear()} Department of Fisheries, Government of Andhra Pradesh. All rights reserved.</p>
              <p style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>Website built to comply with WCAG 2.1 AA & GIGW guidelines.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
