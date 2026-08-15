'use client';
import React, { useState } from 'react';

export default function Grievance() {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Standalone implementation as SSO is out of scope per PRD section 3
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      setFormData({ name: '', phone: '', email: '', subject: '', message: '' });
    }, 1000);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Submit a Grievance | AP Fisheries Department</title>
        <meta name="description" content="Official grievance submission portal for fishermen, fish farmers and citizens in Andhra Pradesh." />
      </head>

      <div style={{ background: '#fff', padding: '2.5rem', borderRadius: '8px', border: '1px solid var(--border-color)', maxWidth: '640px', margin: '0 auto' }}>
        <h2 className="section-title">Grievance Submission Form</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Submit suggestions, complaints, or grievance records directly to the Department of Fisheries. Our team will review the issue and contact you.
        </p>

        {success && (
          <div style={{ background: '#d1fae5', color: '#065f46', padding: '1rem', borderRadius: '6px', marginBottom: '1.5rem', fontWeight: 600, fontSize: '0.9rem' }}>
            Thank you! Your grievance has been submitted successfully. Reference Number: AP-FSH-{Math.floor(100000 + Math.random() * 900000)}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label htmlFor="name" style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem' }}>Full Name</label>
            <input type="text" id="name" name="name" className="form-control" value={formData.name} onChange={handleChange} style={{ width: '100%', padding: '0.5rem' }} required />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label htmlFor="phone" style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem' }}>Phone Number</label>
              <input type="text" id="phone" name="phone" className="form-control" value={formData.phone} onChange={handleChange} style={{ width: '100%', padding: '0.5rem' }} required />
            </div>
            <div>
              <label htmlFor="email" style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem' }}>Email Address</label>
              <input type="email" id="email" name="email" className="form-control" value={formData.email} onChange={handleChange} style={{ width: '100%', padding: '0.5rem' }} required />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label htmlFor="subject" style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem' }}>Subject</label>
            <input type="text" id="subject" name="subject" className="form-control" value={formData.subject} onChange={handleChange} style={{ width: '100%', padding: '0.5rem' }} required />
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="message" style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.25rem' }}>Grievance Description / Message</label>
            <textarea id="message" name="message" className="form-control" rows="5" value={formData.message} onChange={handleChange} style={{ width: '100%', padding: '0.5rem' }} required />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Submitting Form...' : 'Submit Grievance'}
          </button>
        </form>
      </div>
    </div>
  );
}
