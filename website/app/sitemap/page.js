import React from 'react';
import { apiUrl } from '../../lib/api';

async function fetchSitemapData() {
  try {
    const pagesRes = await fetch(apiUrl('/api/pages'), { cache: 'no-store' });
    const pagesJson = await pagesRes.json();
    const pages = pagesJson.data || [];

    const schemesRes = await fetch(apiUrl('/api/schemes?status=published'), { cache: 'no-store' });
    const schemesJson = await schemesRes.json();
    const schemes = schemesJson.data || [];

    return { pages, schemes };
  } catch (e) {
    console.error(e);
    return { pages: [], schemes: [] };
  }
}

export default async function HumanSitemap() {
  const { pages, schemes } = await fetchSitemapData();

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Sitemap | AP Fisheries Department</title>
        <meta name="description" content="Human-readable index map listing all pages, directories, and schemes of the AP Department of Fisheries portal." />
      </head>

      <div style={{ background: '#fff', padding: '2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <h2 className="section-title" style={{ fontSize: '2rem' }}>Portal Sitemap</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
          An index directory of all public routes and content pages published on this portal.
        </p>

        <div className="grid-cols-3">
          <div>
            <h4 style={{ color: 'var(--primary-color)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Main Sections
            </h4>
            <ul style={{ paddingLeft: '1rem', lineHeight: '2' }}>
              <li><a href="/" style={{ color: 'var(--text-color)' }}>Home Page</a></li>
              <li><a href="/about-us" style={{ color: 'var(--text-color)' }}>About Us</a></li>
              <li><a href="/about-us/vision-mission" style={{ color: 'var(--text-color)' }}>Vision & Mission</a></li>
              <li><a href="/organization-structure" style={{ color: 'var(--text-color)' }}>Headquarters Directory</a></li>
              <li><a href="/organization-structure/district-offices" style={{ color: 'var(--text-color)' }}>District Offices Directory</a></li>
              <li><a href="/contact-us" style={{ color: 'var(--text-color)' }}>Contact Us</a></li>
              <li><a href="/grievance" style={{ color: 'var(--text-color)' }}>Submit Grievance</a></li>
              <li><a href="/rti" style={{ color: 'var(--text-color)' }}>Right to Information (RTI)</a></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: 'var(--primary-color)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Departmental Schemes
            </h4>
            <ul style={{ paddingLeft: '1rem', lineHeight: '2' }}>
              <li><a href="/schemes" style={{ color: 'var(--text-color)' }}>All Schemes Index</a></li>
              {schemes.map(s => (
                <li key={s.id}>
                  <a href={`/schemes/${s.slug}`} style={{ color: 'var(--text-color)' }}>{s.title_en}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 style={{ color: 'var(--primary-color)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Legislative & Press
            </h4>
            <ul style={{ paddingLeft: '1rem', lineHeight: '2' }}>
              <li><a href="/acts-and-gos" style={{ color: 'var(--text-color)' }}>Acts & Government Orders (G.O.)</a></li>
              <li><a href="/notifications" style={{ color: 'var(--text-color)' }}>Notifications & Tenders</a></li>
              <li><a href="/events-and-gallery" style={{ color: 'var(--text-color)' }}>Events & Photo Gallery</a></li>
              <li><a href="/publications" style={{ color: 'var(--text-color)' }}>Publications & Annual Reports</a></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
