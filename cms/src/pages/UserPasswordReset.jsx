import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const UserPasswordReset = () => {
  const [form, setForm] = useState({ username: '', password: '', confirm_password: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    if (form.password !== form.confirm_password) {
      setError('The passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      setError('The new password must contain at least 6 characters.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/auth/student-password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: form.username, password: form.password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to submit password reset request.');
      setMessage(data.message);
      setForm({ username: '', password: '', confirm_password: '' });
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
          <div className="login-logo">🔑</div>
          <h1 className="login-title">Reset Student Password</h1>
          <p className="login-subtitle">Approved students only. An administrator must approve the change.</p>
        </div>
        {message && <div className="user-login-success">{message}</div>}
        {error && <div className="user-login-error">{error}</div>}
        <form onSubmit={submit}>
          <div className="form-group">
            <label htmlFor="reset-username">Roll Number / Username</label>
            <input id="reset-username" className="form-control" value={form.username} onChange={(event) => update('username', event.target.value)} required autoFocus />
          </div>
          <div className="form-group">
            <label htmlFor="reset-password">New Password</label>
            <input id="reset-password" type="password" className="form-control" value={form.password} onChange={(event) => update('password', event.target.value)} minLength="6" required />
          </div>
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="reset-confirm-password">Confirm New Password</label>
            <input id="reset-confirm-password" type="password" className="form-control" value={form.confirm_password} onChange={(event) => update('confirm_password', event.target.value)} minLength="6" required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={saving}>
            {saving ? 'Submitting...' : 'Submit Reset Request'}
          </button>
        </form>
        <p className="user-login-help"><Link to="/user/login">Back to student sign in</Link></p>
      </div>
    </div>
  );
};

export default UserPasswordReset;
