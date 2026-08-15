import React from 'react';

async function fetchData() {
  try {
    // Fetch settings
    const settingsRes = await fetch('http://localhost:4000/api/settings', { cache: 'no-store' });
    const settingsJson = await settingsRes.json();
    const settings = settingsJson.data || {};

    // Fetch latest schemes
    const schemesRes = await fetch('http://localhost:4000/api/schemes?status=published', { cache: 'no-store' });
    const schemesJson = await schemesRes.json();
    const schemes = schemesJson.data || [];

    // Fetch latest notifications
    const noticesRes = await fetch('http://localhost:4000/api/notifications?status=published', { cache: 'no-store' });
    const noticesJson = await noticesRes.json();
    const notifications = noticesJson.data || [];

    return { settings, schemes: schemes.slice(0, 3), notifications: notifications.slice(0, 5) };
  } catch (e) {
    console.error('Failed to fetch homepage data:', e);
    return { settings: {}, schemes: [], notifications: [] };
  }
}

export default async function Home() {
  const { settings, schemes, notifications } = await fetchData();

  return (
    <div>
      {/* Hero section */}
      <section className="hero">
        <div className="container">
          <h2 className="hero-title">{settings.site_name_en || 'Department of Fisheries'}</h2>
          <p className="hero-subtitle">{settings.site_tagline_en || 'Government of Andhra Pradesh'}</p>
        </div>
      </section>

      {/* Main Home Grid */}
      <section className="section">
        <div className="container">
          <div className="grid-cols-2">
            
            {/* Left Side: Welfare & Subsidy Schemes */}
            <div>
              <h3 className="section-title">Welfare & Subsidy Schemes</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {schemes.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No active schemes found.</p>
                ) : (
                  schemes.map((scheme) => (
                    <div key={scheme.id} className="card">
                      <h4 className="card-title">{scheme.title_en}</h4>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                        {scheme.summary_en}
                      </p>
                      <a href={`/schemes/${scheme.slug}`} className="nav-link" style={{ display: 'inline-block', padding: '0.25rem 0', color: 'var(--primary-color)', fontWeight: 700 }}>
                        View Details & Apply →
                      </a>
                    </div>
                  ))
                )}
              </div>
              <div style={{ marginTop: '1.5rem' }}>
                <a href="/schemes" className="btn btn-secondary">View All Schemes</a>
              </div>
            </div>

            {/* Right Side: Latest Announcements / Notifications */}
            <div>
              <h3 className="section-title">Latest Announcements</h3>
              <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
                {notifications.length === 0 ? (
                  <p style={{ padding: '2rem', color: 'var(--text-muted)' }}>No recent announcements.</p>
                ) : (
                  notifications.map((notice) => (
                    <div key={notice.id} style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <span className={`badge badge-${notice.type === 'tender' ? 'review' : notice.type === 'recruitment' ? 'published' : 'draft'}`} style={{ alignSelf: 'flex-start', fontSize: '0.65rem' }}>
                        {notice.type}
                      </span>
                      <a href={`/notifications/${notice.slug}`} style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-color)', textDecoration: 'none' }}>
                        {notice.title_en}
                      </a>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Published on: {notice.publish_date || notice.created_at?.slice(0, 10)}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <div style={{ marginTop: '1.5rem' }}>
                <a href="/notifications" className="btn btn-secondary">View All Announcements</a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Coastline Info section */}
      <section style={{ background: '#0f4c81', color: '#fff', padding: '3.5rem 0', textAlign: 'center' }}>
        <div className="container">
          <h3 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1.5rem' }}>Andhra Pradesh Fisheries Sector</h3>
          <div className="grid-cols-3">
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--secondary-color)' }}>974 KM</div>
              <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '0.25rem' }}>Coastline length along East Coast of India</div>
            </div>
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--secondary-color)' }}>No. 1</div>
              <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '0.25rem' }}>Rank in Aqua & Shrimp Production in India</div>
            </div>
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--secondary-color)' }}>3 Lakh+</div>
              <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '0.25rem' }}>Active Fishermen families directly employed</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
