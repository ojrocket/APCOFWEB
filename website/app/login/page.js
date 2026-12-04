'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Head from 'next/head';
import { getStoredUtmParams } from '../../lib/utm';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetUsername, setResetUsername] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setResetMessage('');
    if (resetPassword !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    if (resetPassword.length < 6) {
      setError('The new password must contain at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: resetUsername, password: resetPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to submit password reset request.');
      setResetMessage(data.message);
      setResetUsername('');
      setResetPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, source: 'user', ...getStoredUtmParams() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (data.user.role !== 'reader') {
        throw new Error('Only approved students can access the library.');
      }

      // Redirect to publications
      router.push('/student/library');
      router.refresh(); // Refresh the layout to update the top banner
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4rem 1rem', background: 'var(--surface-bg)' }}>
      <Head>
        <title>Library Login | AP Fisheries</title>
      </Head>
      
      <div style={{ background: 'var(--surface-card)', padding: '3rem', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', maxWidth: '450px', width: '100%', border: '1px solid var(--border-color)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span style={{ fontSize: '3rem' }}>📚</span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--text-color)', marginTop: '1rem', marginBottom: '0.5rem' }}>
            {resetMode ? 'Reset Student Password' : 'Digital Library'}
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            {resetMode ? 'Approved students only. The administrator must approve the change.' : 'Sign in to access restricted publications and research reports.'}
          </p>
        </div>

        {error && (
          <div role="alert" aria-live="assertive" style={{ background: '#fef2f2', color: '#b91c1c', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid #f87171' }}>
            {error}
          </div>
        )}

        {resetMessage && (
          <div role="status" style={{ background: '#ecfdf5', color: '#065f46', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.875rem', border: '1px solid #6ee7b7' }}>
            {resetMessage}
          </div>
        )}

        {resetMode ? (
          <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label htmlFor="reset-username" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-color)' }}>Roll Number / Username</label>
              <input id="reset-username" type="text" value={resetUsername} onChange={(e) => setResetUsername(e.target.value)} required style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--surface-bg)', color: 'var(--text-color)', fontSize: '1rem' }} />
            </div>
            <div>
              <label htmlFor="reset-password" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-color)' }}>New Password</label>
              <input id="reset-password" type="password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} minLength={6} required style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--surface-bg)', color: 'var(--text-color)', fontSize: '1rem' }} />
            </div>
            <div>
              <label htmlFor="confirm-password" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-color)' }}>Confirm New Password</label>
              <input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={6} required style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--surface-bg)', color: 'var(--text-color)', fontSize: '1rem' }} />
            </div>
            <button type="submit" disabled={loading} style={{ marginTop: '1rem', width: '100%', padding: '0.875rem', background: 'var(--primary-600)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Submitting...' : 'Submit Reset Request'}
            </button>
            <button type="button" onClick={() => { setResetMode(false); setError(''); setResetMessage(''); }} style={{ padding: '0.75rem', background: 'transparent', color: 'var(--primary-600)', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
              Back to login
            </button>
          </form>
        ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label htmlFor="login-username" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-color)' }}>Username</label>
            <input
              id="login-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--surface-bg)', color: 'var(--text-color)', fontSize: '1rem' }}
              placeholder="e.g. reader"
            />
          </div>

          <div>
            <label htmlFor="login-password" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-color)' }}>Password</label>
            <div className="password-input-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--surface-bg)', color: 'var(--text-color)', fontSize: '1rem' }}
                placeholder="••••••••"
                aria-label="Password"
              />
              <button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{ 
              marginTop: '1rem',
              width: '100%', 
              padding: '0.875rem', 
              background: 'var(--primary-600)', 
              color: 'white', 
              border: 'none', 
              borderRadius: '8px', 
              fontSize: '1rem', 
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Authenticating...' : 'Access Library'}
          </button>
          <button type="button" onClick={() => { setResetMode(true); setError(''); setResetMessage(''); }} style={{ width: '100%', padding: '0.25rem', background: 'transparent', color: 'var(--primary-600)', border: 'none', cursor: 'pointer', fontWeight: '600' }}>
            Forgot password?
          </button>
        </form>
        )}
      </div>
    </div>
  );
}
