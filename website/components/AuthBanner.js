'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export default function AuthBanner({ userJson }) {
  const router = useRouter();
  const user = userJson ? JSON.parse(userJson) : null;

  const handleLogout = async (e) => {
    e.preventDefault();
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  if (user) {
    return (
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>Welcome, {user.display_name}</span>
        <a href="#" onClick={handleLogout} className="govt-banner-link" style={{ fontWeight: '600', color: '#ffb3b3' }}>Logout</a>
      </div>
    );
  }

  return (
    <div>
      <a href="/user/login" className="govt-banner-link" style={{ marginRight: '1rem' }}>Student Login</a>
    </div>
  );
}
