import React from 'react';
import { apiUrl } from '../../lib/api';

async function fetchNotifications() {
  try {
    const res = await fetch(apiUrl('/api/notifications?status=published'), { cache: 'no-store' });
    const json = await res.json();
    return json.data || [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export default async function Notifications() {
  const notifications = await fetchNotifications();

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Announcements, Tenders & Recruitments | AP Fisheries</title>
        <meta name="description" content="View active tender notices, recruitment advertisements, circulars, and notifications from the Department of Fisheries." />
      </head>

      <div style={{ marginBottom: '2rem' }}>
        <h2 className="section-title" style={{ fontSize: '2rem' }}>Notifications & Tenders</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Active circulars, job recruitments, tender notices, and general announcements issued by the Department of Fisheries.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {notifications.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', padding: '2rem', background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', textAlign: 'center' }}>
            No active announcements.
          </p>
        ) : (
          notifications.map((notice) => (
            <div key={notice.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span className={`badge badge-${notice.type === 'tender' ? 'review' : notice.type === 'recruitment' ? 'published' : 'draft'}`}>
                  {notice.type}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Published: {notice.publish_date || notice.created_at?.slice(0, 10)}
                </span>
              </div>
              <h3 className="card-title" style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{notice.title_en}</h3>
              {notice.body_en && (
                <p style={{ color: 'var(--text-color)', fontSize: '0.9rem', marginBottom: '1rem', whiteSpace: 'pre-line' }}>
                  {notice.body_en}
                </p>
              )}
              {notice.expiry_date && (
                <div style={{ fontSize: '0.8rem', color: '#b91c1c', fontWeight: 600, marginBottom: '1rem' }}>
                  Closing Date / Expiry: {notice.expiry_date}
                </div>
              )}
              {notice.attachment_path && (
                <a href={notice.attachment_path} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }}>
                  Download Attachment (PDF)
                </a>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
