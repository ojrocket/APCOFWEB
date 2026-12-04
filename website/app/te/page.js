import React from 'react';
import { apiUrl } from '../../lib/api';

async function fetchData() {
  try {
    const settingsRes = await fetch(apiUrl('/api/settings'), { cache: 'no-store' });
    const settingsJson = await settingsRes.json();
    const settings = settingsJson.data || {};

    const schemesRes = await fetch(apiUrl('/api/schemes?status=published'), { cache: 'no-store' });
    const schemesJson = await schemesRes.json();
    const schemes = schemesJson.data || [];

    const noticesRes = await fetch(apiUrl('/api/notifications?status=published'), { cache: 'no-store' });
    const noticesJson = await noticesRes.json();
    const notifications = noticesJson.data || [];

    return { settings, schemes: schemes.slice(0, 3), notifications: notifications.slice(0, 5) };
  } catch (e) {
    console.error(e);
    return { settings: {}, schemes: [], notifications: [] };
  }
}

export default async function TeluguHome() {
  const { settings, schemes, notifications } = await fetchData();

  return (
    <div>
      <section className="hero">
        <div className="container">
          <h2 className="hero-title">{settings.site_name_te || 'మత్స్యశాఖ'}</h2>
          <p className="hero-subtitle">{settings.site_tagline_te || 'ఆంధ్రప్రదేశ్ ప్రభుత్వం'}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-cols-2">
            
            {/* Welfare & Subsidy Schemes */}
            <div>
              <h3 className="section-title">మత్స్యకార సంక్షేమ పథకాలు</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {schemes.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>ఎటువంటి క్రియాశీల పథకాలు కనుగొనబడలేదు.</p>
                ) : (
                  schemes.map((scheme) => {
                    const title = scheme.title_te.trim() || scheme.title_en;
                    const summary = scheme.summary_te.trim() || scheme.summary_en;
                    const hasTe = !!scheme.summary_te.trim();
                    return (
                      <div key={scheme.id} className="card">
                        {!hasTe && (
                          <div style={{ fontSize: '0.75rem', color: '#b91c1c', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                            ⚠️ అనువాదం అందుబాటులో లేదు - English Version
                          </div>
                        )}
                        <h4 className="card-title">{title}</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                          {summary}
                        </p>
                        <a href={`/te/schemes/${scheme.slug}`} className="nav-link" style={{ display: 'inline-block', padding: '0.25rem 0', color: 'var(--primary-color)', fontWeight: 700 }}>
                          వివరాలు చూడండి & దరఖాస్తు చేయండి →
                        </a>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Notifications */}
            <div>
              <h3 className="section-title">తాజా ప్రకటనలు</h3>
              <div style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
                {notifications.length === 0 ? (
                  <p style={{ padding: '2rem', color: 'var(--text-muted)' }}>ప్రస్తుతం ఎటువంటి తాజా ప్రకటనలు లేవు.</p>
                ) : (
                  notifications.map((notice) => {
                    const title = notice.title_te.trim() || notice.title_en;
                    return (
                      <div key={notice.id} style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <span className="badge badge-review" style={{ alignSelf: 'flex-start', fontSize: '0.65rem' }}>
                          {notice.type}
                        </span>
                        <a href={`/te/notifications/${notice.slug}`} style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-color)', textDecoration: 'none' }}>
                          {title}
                        </a>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          ప్రచురించబడిన తేదీ: {notice.publish_date || notice.created_at?.slice(0, 10)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* AP Statistics section */}
      <section style={{ background: '#0f4c81', color: '#fff', padding: '3.5rem 0', textAlign: 'center' }}>
        <div className="container">
          <h3 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1.5rem' }}>ఆంధ్రప్రదేశ్ మత్స్య రంగం</h3>
          <div className="grid-cols-3">
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--secondary-color)' }}>974 కి.మీ</div>
              <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '0.25rem' }}>భారతదేశ తూర్పు తీరంలో తీరరేఖ పొడవు</div>
            </div>
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--secondary-color)' }}>నం. 1</div>
              <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '0.25rem' }}>దేశంలో ఆక్వా మరియు రొయ్యల ఉత్పత్తిలో ప్రథమ స్థానం</div>
            </div>
            <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '6px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--secondary-color)' }}>3 లక్షలు+</div>
              <div style={{ fontSize: '0.9rem', color: '#cbd5e1', marginTop: '0.25rem' }}>ప్రత్యక్షంగా ఉపాధి పొందుతున్న మత్స్యకారుల కుటుంబాలు</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
