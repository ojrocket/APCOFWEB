import React from 'react';
import { apiUrl } from '../../lib/api';

async function fetchSchemes() {
  try {
    const res = await fetch(apiUrl('/api/schemes?status=published'), { cache: 'no-store' });
    const json = await res.json();
    return json.data || [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export default async function Schemes() {
  const schemes = await fetchSchemes();

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Government Schemes & Subsidies | AP Fisheries</title>
        <meta name="description" content="Explore state and central government welfare programs and subsidies for AP aquaculture and marine fishermen." />
      </head>

      <div style={{ marginBottom: '2rem' }}>
        <h2 className="section-title" style={{ fontSize: '2rem' }}>Welfare & Subsidy Schemes</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          The Department of Fisheries implements various schemes under state plan and centrally sponsored programs like PMMSY to uplift the socio-economic status of fishermen.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {schemes.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No active schemes published.</p>
        ) : (
          schemes.map(s => (
            <div key={s.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <span className={`badge badge-${s.category === 'central' ? 'published' : 'review'}`} style={{ fontSize: '0.65rem', marginBottom: '0.5rem' }}>
                  {s.category} Scheme
                </span>
                <h3 className="card-title" style={{ marginTop: '0.25rem' }}>{s.title_en}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{s.summary_en}</p>
              </div>
              <a href={`/schemes/${s.slug}`} className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }}>
                View Scheme →
              </a>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
