import React from 'react';
import { apiUrl } from '../../lib/api';

async function fetchActs() {
  try {
    const res = await fetch(apiUrl('/api/acts?status=published'), { cache: 'no-store' });
    const json = await res.json();
    return json.data || [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export default async function ActsGos() {
  const acts = await fetchActs();

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Government Orders (G.O.s) & Acts | AP Fisheries</title>
        <meta name="description" content="Search and access official Government Orders (G.O.s), legislative acts, and rules issued by the Department of Fisheries." />
      </head>

      <div style={{ marginBottom: '2rem' }}>
        <h2 className="section-title" style={{ fontSize: '2rem' }}>Acts & Government Orders (G.O.s)</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Search and download official acts, policies, regulations, and Government Orders (G.O.s) issued by the Department of Fisheries, Government of Andhra Pradesh.
        </p>
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
        <table className="details-table" style={{ margin: 0 }}>
          <thead>
            <tr>
              <th>G.O. Number / Ref</th>
              <th>Document Title</th>
              <th>Issue Date</th>
              <th>Category</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {acts.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No documents found.
                </td>
              </tr>
            ) : (
              acts.map((act) => (
                <tr key={act.id}>
                  <td style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{act.go_number || 'N/A'}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{act.title_en}</div>
                    {act.summary_en && (
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        {act.summary_en}
                      </div>
                    )}
                  </td>
                  <td>{act.date || 'N/A'}</td>
                  <td style={{ textTransform: 'capitalize' }}>{act.category}</td>
                  <td>
                    {act.pdf_path ? (
                      <a href={act.pdf_path} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap' }}>
                        Download PDF
                      </a>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No File</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
