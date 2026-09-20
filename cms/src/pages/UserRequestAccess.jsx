import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const UserRequestAccess = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ roll_number: '', year_of_study: '', display_name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/auth/student-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to submit request.');
      setMessage(data.message);
      setForm({ roll_number: '', year_of_study: '', display_name: '', email: '', password: '' });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="user-login-container">
      <div className="user-login-card">
        <div className="login-header">
          <div className="login-logo">🎓</div>
          <h1 className="login-title">Request Student Access</h1>
          <p className="login-subtitle">Your request will be reviewed by the administrator.</p>
        </div>
        {message && <div className="user-login-success">{message}</div>}
        {error && <div className="user-login-error">{error}</div>}
        <form onSubmit={submit}>
          {[
            ['roll_number', 'Roll Number', 'e.g. AFC2026-001'],
            ['year_of_study', 'Year of Study', 'e.g. 2'],
            ['display_name', 'Full Name', 'Your name'],
            ['email', 'Email Address', 'student@example.com'],
            ['password', 'Password', 'Create a password']
          ].map(([field, label, placeholder]) => (
            <div className="form-group" key={field}>
              <label htmlFor={`request-${field}`}>{label}</label>
              <input id={`request-${field}`} className="form-control" type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'} value={form[field]} placeholder={placeholder} onChange={(event) => update(field, event.target.value)} required />
            </div>
          ))}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.75rem' }} disabled={saving}>
            {saving ? 'Submitting...' : 'Submit Access Request'}
          </button>
        </form>
        <p className="user-login-help"><Link to="/user/login">Back to student sign in</Link></p>
        {message && <button className="btn btn-secondary" onClick={() => navigate('/user/login')}>Go to sign in</button>}
      </div>
    </div>
  );
};

export default UserRequestAccess;
