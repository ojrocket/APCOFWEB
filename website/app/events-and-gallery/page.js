import React from 'react';
import { apiUrl } from '../../lib/api';

async function fetchEvents() {
  try {
    const res = await fetch(apiUrl('/api/events?status=published'), { cache: 'no-store' });
    const json = await res.json();
    return json.data || [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export default async function EventsGallery() {
  const events = await fetchEvents();

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Photo Gallery & Department Events | AP Fisheries</title>
        <meta name="description" content="View photo galleries and details from recent programs, field visits, and community initiatives of the AP Department of Fisheries." />
      </head>

      <div style={{ marginBottom: '2rem' }}>
        <h2 className="section-title" style={{ fontSize: '2rem' }}>Events & Photo Gallery</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Glimpses from workshops, community programs, training sessions, and developmental activities conducted by the Department of Fisheries across Andhra Pradesh.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
        {events.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', padding: '2rem', background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', textAlign: 'center' }}>
            No gallery events found.
          </p>
        ) : (
          events.map((event) => (
            <div key={event.id} style={{ background: '#fff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '2rem' }}>
              <div style={{ marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Event Date: {event.date} | Location: {event.location_en}
                </span>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--primary-color)', marginTop: '0.25rem', fontWeight: 700 }}>
                  {event.title_en}
                </h3>
                {event.description_en && (
                  <p style={{ color: 'var(--text-color)', marginTop: '0.5rem', fontSize: '0.95rem' }}>
                    {event.description_en}
                  </p>
                )}
              </div>

              {event.images && event.images.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                  {event.images.map((img) => (
                    <div key={img.id} style={{ border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden', background: '#f3f4f6' }}>
                      <div style={{ aspectRatio: '1.4', overflow: 'hidden' }}>
                        <img src={img.image_path} alt={img.alt_text} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      {img.caption && (
                        <div style={{ padding: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                          {img.caption}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
