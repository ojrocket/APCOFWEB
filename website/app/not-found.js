import React from 'react';

export default function NotFound() {
  return (
    <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
      <head>
        <title>Page Not Found | 404 Error</title>
      </head>
      <div style={{ background: '#fff', padding: '3.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', maxWidth: '480px', margin: '0 auto' }}>
        <span style={{ fontSize: '4rem' }}>🐟</span>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary-color)', marginTop: '1rem', marginBottom: '0.5rem' }}>
          Page Not Found (404)
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          We could not find the page you are looking for. It may have been relocated or deleted.
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
          <a href="/" className="btn btn-primary btn-sm">Go to Home</a>
          <a href="/sitemap" className="btn btn-secondary btn-sm">View Sitemap</a>
        </div>
      </div>
    </div>
  );
}
