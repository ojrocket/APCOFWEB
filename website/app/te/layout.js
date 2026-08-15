import React from 'react';
import '../../styles/globals.css';

export const metadata = {
  title: 'మత్స్యశాఖ, ఆంధ్రప్రదేశ్ ప్రభుత్వం',
  description: 'ఆంధ్రప్రదేశ్ ప్రభుత్వ మత్స్యశాఖ అధికారిక పోర్టల్. సబ్సిడీ పథకాలు, మార్గదర్శకాలు, చట్టాలు & జీ.ఓ.లు మరియు నోటిఫికేషన్ ప్రకటనలను ఇక్కడ కనుగొనండి.',
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
};

async function fetchSettings() {
  try {
    const res = await fetch('http://localhost:4000/api/settings', { cache: 'no-store' });
    const json = await res.json();
    return json.data || {};
  } catch (e) {
    console.error('Failed to fetch settings:', e);
    return {
      site_name_en: 'Department of Fisheries, Government of Andhra Pradesh',
      site_name_te: 'ఆంధ్రప్రదేశ్ ప్రభుత్వ మత్స్యశాఖ',
      site_tagline_en: 'Empowering Fisheries, Enriching Livelihoods',
      site_tagline_te: 'మత్స్యసంపదను शक्तिవంతం చేయడం, జీవనోపాధిని సుసంపన్నం చేయడం',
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

export default async function TeluguLayout({ children }) {
  const settings = await fetchSettings();
  const headerLinks = JSON.parse(settings.header_nav || '[]');
  const footerLinks = JSON.parse(settings.footer_nav || '[]');

  return (
    <html lang="te">
      <body>
        {/* Top banner */}
        <div className="govt-banner">
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>GOVERNMENT OF ANDHRA PRADESH | ఆంధ్రప్రదేశ్ ప్రభుత్వం</span>
            <div>
              <a href="/admin/login" className="govt-banner-link" style={{ marginRight: '1rem' }}>CMS లాగిన్</a>
              <a href="#main-content" className="govt-banner-link">ముఖ్యమైన విషయానికి వెళ్ళండి</a>
            </div>
          </div>
        </div>

        {/* Header */}
        <header className="main-header">
          <div className="container header-inner">
            <div className="logo-section">
              <span style={{ fontSize: '2.25rem' }}>🏛️</span>
              <div className="logo-text">
                <h1 className="logo-title">{settings.site_name_te}</h1>
                <span className="logo-subtitle">{settings.site_tagline_te}</span>
              </div>
            </div>
            
            {/* Lang toggle */}
            <div className="lang-switcher">
              <a href="/" className="lang-btn">English</a>
              <a href="/te" className="lang-btn active">తెలుగు</a>
            </div>
          </div>
        </header>

        {/* Nav */}
        <nav style={{ background: '#0f4c81', padding: '0.5rem 0' }}>
          <div className="container">
            <ul className="main-nav">
              {headerLinks.map((link, idx) => (
                <li key={idx}>
                  <a href={`/te${link.href === '/' ? '' : link.href}`} className="nav-link" style={{ color: '#fff' }}>
                    {link.label_te}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <main id="main-content">
          {children}
        </main>

        {/* Footer */}
        <footer className="main-footer">
          <div className="container">
            <div className="footer-grid">
              <div>
                <h4 className="footer-title">{settings.site_name_te}</h4>
                <p style={{ color: '#d1d5db', fontSize: '0.85rem' }}>{settings.contact_address}</p>
                <p style={{ marginTop: '1rem', fontSize: '0.85rem' }}>
                  ఫోన్: {settings.contact_phone} | ఈమెయిల్: {settings.contact_email}
                </p>
              </div>
              <div>
                <h4 className="footer-title">త్వరిత నావిగేషన్</h4>
                <ul className="footer-links">
                  {headerLinks.slice(0, 5).map((link, idx) => (
                    <li key={idx}>
                      <a href={`/te${link.href === '/' ? '' : link.href}`}>{link.label_te}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="footer-title">సహాయం & విధానాలు</h4>
                <ul className="footer-links">
                  {footerLinks.map((link, idx) => (
                    <li key={idx}>
                      <a href={`/te${link.href === '/' ? '' : link.href}`}>{link.label_te}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="footer-bottom">
              <p>© {new Date().getFullYear()} మత్స్యశాఖ, ఆంధ్రప్రదేశ్ ప్రభుత్వం. అన్ని హక్కులు ప్రత్యేకించబడ్డాయి.</p>
              <p style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>ఈ వెబ్‌సైట్ WCAG 2.1 AA మరియు GIGW మార్గదర్శకాలకు అనుగుణంగా నిర్మించబడింది.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
