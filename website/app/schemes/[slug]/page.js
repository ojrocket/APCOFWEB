import React from 'react';
import { apiUrl } from '../../../lib/api';

async function fetchSchemeDetails(slug) {
  try {
    const res = await fetch(apiUrl(`/api/schemes/${slug}`), { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch (e) {
    console.error(e);
    return null;
  }
}

export default async function SchemeDetails({ params }) {
  const scheme = await fetchSchemeDetails(params.slug);

  if (!scheme) {
    return (
      <div className="container" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
        <h2>Scheme not found</h2>
        <p>The scheme you are looking for does not exist or has been removed.</p>
        <a href="/schemes" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back to Schemes</a>
      </div>
    );
  }

  const title = scheme.seo_title || scheme.title_en;
  const desc = scheme.seo_description || scheme.summary_en;

  // Split documents required by newline
  const docs = scheme.documents_required ? scheme.documents_required.split('\n').filter(d => d.trim()) : [];

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        {scheme.og_image && <meta property="og:image" content={scheme.og_image} />}
      </head>

      <div style={{ background: '#fff', padding: '2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <span className={`badge badge-${scheme.category === 'central' ? 'published' : 'review'}`} style={{ marginBottom: '0.5rem' }}>
          {scheme.category} Scheme
        </span>
        <h2 className="section-title" style={{ fontSize: '2rem', borderBottom: 'none', margin: 0, padding: 0 }}>
          {scheme.title_en}
        </h2>
        <div style={{ borderBottom: '2px solid var(--secondary-color)', margin: '1rem 0' }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h4 style={{ color: 'var(--primary-color)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>Scheme Description</h4>
            <p>{scheme.summary_en}</p>
          </div>

          {scheme.eligibility_en && (
            <div>
              <h4 style={{ color: 'var(--primary-color)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>Eligibility Criteria</h4>
              <p style={{ whiteSpace: 'pre-line' }}>{scheme.eligibility_en}</p>
            </div>
          )}

          {scheme.benefits_en && (
            <div>
              <h4 style={{ color: 'var(--primary-color)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>Benefits Provided</h4>
              <p style={{ whiteSpace: 'pre-line' }}>{scheme.benefits_en}</p>
            </div>
          )}

          {docs.length > 0 && (
            <div>
              <h4 style={{ color: 'var(--primary-color)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Required Documents</h4>
              <ul style={{ marginLeft: '1.5rem', listStyleType: 'disc' }}>
                {docs.map((doc, idx) => <li key={idx}>{doc}</li>)}
              </ul>
            </div>
          )}

          {scheme.effective_from && (
            <div style={{ background: '#f3f4f6', padding: '1rem', borderRadius: '6px', fontSize: '0.85rem' }}>
              <strong>Effective Period:</strong> {scheme.effective_from} {scheme.effective_to ? `to ${scheme.effective_to}` : 'onwards'}
            </div>
          )}

          {scheme.application_link && (
            <div style={{ marginTop: '1.5rem' }}>
              <a href={scheme.application_link} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Apply Online / Download Form
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
