import React from 'react';
import { apiUrl } from '../../lib/api';

async function fetchOrgData() {
  try {
    const staffRes = await fetch(apiUrl('/api/org-structure'), { cache: 'no-store' });
    const staffJson = await staffRes.json();
    const staff = staffJson.data || [];

    const officeRes = await fetch(apiUrl('/api/district-offices'), { cache: 'no-store' });
    const officeJson = await officeRes.json();
    const offices = officeJson.data || [];

    return { staff, offices };
  } catch (e) {
    console.error(e);
    return { staff: [], offices: [] };
  }
}

export default async function OrgStructure() {
  const { staff, offices } = await fetchOrgData();

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Organization Structure & Staff Directory | AP Fisheries</title>
        <meta name="description" content="Official directory of head office officers and assistant directors of fisheries across AP districts." />
      </head>

      {/* Staff directory section */}
      <section style={{ background: '#fff', padding: '2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '3rem' }}>
        <h2 className="section-title">Headquarters Directory</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
          {staff.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Staff listing not yet available.</p>
          ) : (
            staff.map(person => (
              <div key={person.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '6px' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', overflow: 'hidden' }}>
                  {person.photo_path ? (
                    <img src={person.photo_path} alt={person.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : '👤'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{person.name}</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{person.designation}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{person.office}</span>
                  {person.email && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{person.email}</span>}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* District offices section */}
      <section style={{ background: '#fff', padding: '2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <h2 className="section-title">District Offices Contacts</h2>
        <div style={{ overflowX: 'auto', marginTop: '1.5rem' }}>
          <table className="details-table" style={{ margin: 0 }}>
            <thead>
              <tr>
                <th>District</th>
                <th>Office Address</th>
                <th>Phone Number</th>
                <th>Email Address</th>
              </tr>
            </thead>
            <tbody>
              {offices.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No district offices configured.</td>
                </tr>
              ) : (
                offices.map(office => (
                  <tr key={office.id}>
                    <td style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{office.district}</td>
                    <td>{office.address}</td>
                    <td>{office.phone}</td>
                    <td>{office.email}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
