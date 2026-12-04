import React from 'react';
import { apiUrl } from '../../lib/api';

async function fetchRtiData() {
  try {
    const res = await fetch(apiUrl('/api/pages/rti'), { cache: 'no-store' });
    const json = await res.json();
    return json.data || {};
  } catch (e) {
    console.error(e);
    return {};
  }
}

export default async function Rti() {
  const page = await fetchRtiData();

  const title = page.seo_title || page.title_en || 'Right to Information (RTI)';
  const desc = page.seo_description || 'Right to Information details for the Department of Fisheries, Government of Andhra Pradesh.';

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>{title}</title>
        <meta name="description" content={desc} />
        {page.og_image && <meta property="og:image" content={page.og_image} />}
      </head>
      <div style={{ background: '#fff', padding: '2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <h2 className="section-title" style={{ fontSize: '2rem' }}>{page.title_en || 'Right to Information (RTI)'}</h2>
        <div
          className="rti-content"
          dangerouslySetInnerHTML={{ __html: page.body_en || '<p>Content is loading or not yet published.</p>' }}
          style={{ marginTop: '1.5rem' }}
        />
      </div>
    </div>
  );
}
