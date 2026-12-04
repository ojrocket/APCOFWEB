import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const UserLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [resetUsername, setResetUsername] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await login(username, password, 'user');
      navigate('/student/library');
    } catch (error) {
      setErr(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();
    setErr('');
    setResetMessage('');
    if (resetPassword !== confirmPassword) {
      setErr('The passwords do not match.');
      return;
    }
    if (resetPassword.length < 6) {
      setErr('The new password must contain at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/student-password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: resetUsername, password: resetPassword })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to submit password reset request.');
      setResetMessage(data.message);
      setResetUsername('');
      setResetPassword('');
      setConfirmPassword('');
    } catch (error) {
      setErr(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-login-container">
      <div className="user-login-card">
        <div className="login-header">
          <div className="login-logo">📚</div>
          <h1 className="login-title">{resetMode ? 'Reset Student Password' : 'AP Fisheries Library'}</h1>
          <p className="login-subtitle">
            {resetMode ? 'Approved students only. The administrator must approve the change.' : 'Sign in to browse and borrow publications'}
          </p>
        </div>
        {err && <div className="user-login-error">{err}</div>}
        {resetMessage && <div className="user-login-success">{resetMessage}</div>}
        {resetMode ? (
          <form onSubmit={handleReset}>
            <div className="form-group">
              <label htmlFor="reset-username">Roll Number / Username</label>
              <input id="reset-username" className="form-control" value={resetUsername} onChange={(e) => setResetUsername(e.target.value)} required autoFocus />
            </div>
            <div className="form-group">
              <label htmlFor="reset-password">New Password</label>
              <input id="reset-password" type="password" className="form-control" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} minLength="6" required />
            </div>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="reset-confirm-password">Confirm New Password</label>
              <input id="reset-confirm-password" type="password" className="form-control" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength="6" required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Reset Request'}
            </button>
            <button type="button" className="btn btn-secondary" style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => { setResetMode(false); setErr(''); setResetMessage(''); }}>
              Back to login
            </button>
          </form>
        ) : (
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="user-username">Username</label>
            <input id="user-username" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
          </div>
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label htmlFor="user-password">Password</label>
            <input id="user-password" type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Signing In...' : 'Open Library'}
          </button>
        </form>
        )}
        {!resetMode && (
          <>
        <p className="user-login-help">
          New student? <Link to="/user/request-access">Request access</Link>
        </p>
        <p className="user-login-help">
          <button type="button" onClick={() => { setResetMode(true); setErr(''); setResetMessage(''); }} style={{ background: 'transparent', border: 'none', padding: 0, color: 'var(--primary-600, #2563eb)', cursor: 'pointer', fontWeight: 600 }}>
            Forgot password?
          </button>
        </p>
          </>
        )}
      </div>
    </div>
  );
};

export default UserLogin;
