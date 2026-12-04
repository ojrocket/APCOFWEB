import React from 'react';
import '../styles/globals.css';

import SiteChrome from '../components/SiteChrome';
import SiteEnhancements from '../components/SiteEnhancements';
import { cookies } from 'next/headers';
import { apiUrl } from '../lib/api';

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
    const res = await fetch(apiUrl('/api/settings'), { cache: 'no-store' });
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
        <SiteChrome
          settings={settings}
          headerLinks={headerLinks}
          footerLinks={footerLinks}
          userJson={userJson}
          lastUpdated={new Date().toISOString()}
        >
          {children}
        </SiteChrome>
        <SiteEnhancements contactEmail={settings.contact_email} />
      </body>
    </html>
  );
}
