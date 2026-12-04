import React from 'react';
import { apiUrl } from '../../lib/api';
import CopyButton from '../../components/CopyButton';
import Faq from '../../components/Faq';

async function fetchContactSettings() {
  try {
    const res = await fetch(apiUrl('/api/settings'), { cache: 'no-store' });
    const json = await res.json();
    return json.data || {};
  } catch (e) {
    console.error(e);
    return {};
  }
}

export default async function ContactUs() {
  const settings = await fetchContactSettings();

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Contact Us | AP Fisheries Department</title>
        <meta name="description" content="Reach out to the Headquarters Office of the Assistant Director and Commissioner of Fisheries in Vijayawada." />
      </head>

      <div className="contact-card" style={{ background: '#fff', padding: '2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <h2 className="section-title">Contact Headquarters</h2>
        
        <div className="grid-cols-2" style={{ marginTop: '2rem' }}>
          <div>
            <h4 style={{ color: 'var(--primary-color)', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Mailing Address
            </h4>
            <p style={{ whiteSpace: 'pre-line', marginBottom: '1.5rem' }}>
              {settings.contact_address || 'Vijayawada, Andhra Pradesh, India'}
            </p>

            <h4 style={{ color: 'var(--primary-color)', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Direct Contacts
            </h4>
            <p style={{ marginBottom: '0.5rem' }}>
              <strong>Phone Helpline:</strong> {settings.contact_phone || 'N/A'}
            </p>
            <p>
              <strong>Official Email:</strong> <a href={`mailto:${settings.contact_email || 'commr-fisheries@ap.gov.in'}`}>{settings.contact_email || 'N/A'}</a>{' '}
              {settings.contact_email && <CopyButton value={settings.contact_email} />}
            </p>
          </div>

          <div>
            <h4 style={{ color: 'var(--primary-color)', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Location Map
            </h4>
            {/* Simple fallback iframe or card */}
            <div style={{ width: '100%', height: '250px', background: '#f3f4f6', borderRadius: '6px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '3rem' }}>📍</span>
              <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Vijayawada HQ Location Map</span>
            </div>
            <Faq />
          </div>
        </div>
      </div>
    </div>
  );
}
