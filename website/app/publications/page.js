import React from 'react';

async function fetchPublications() {
  try {
    const res = await fetch('http://localhost:4000/api/publications?status=published', { cache: 'no-store' });
    const json = await res.json();
    return json.data || [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export default async function Publications() {
  const publications = await fetchPublications();

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Department Publications, Reports & Diaries | AP Fisheries</title>
        <meta name="description" content="Access annual administrative reports, statistical booklets, news letters, and departmental diaries from the AP Department of Fisheries." />
      </head>

      <div style={{ marginBottom: '2rem' }}>
        <h2 className="section-title" style={{ fontSize: '2rem' }}>Publications & Reports</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Annual performance publications, statistical reviews, news magazines, and official departmental diaries issued for public view.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {publications.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No publications found.</p>
        ) : (
          publications.map((pub) => (
            <div key={pub.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <span className="badge badge-published" style={{ fontSize: '0.65rem', marginBottom: '0.5rem', textTransform: 'capitalize' }}>
                  {pub.category?.replace('_', ' ')}
                </span>
                <h3 className="card-title" style={{ marginTop: '0.25rem' }}>{pub.title_en}</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Reporting Year: {pub.year}
                </div>
              </div>
              {pub.pdf_path ? (
                <a href={pub.pdf_path} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }}>
                  Download PDF Report
                </a>
              ) : (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No File Available</span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
