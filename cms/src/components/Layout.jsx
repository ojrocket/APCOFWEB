import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Sidebar from './Sidebar';

const Layout = () => {
  const { user, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading session...</div>;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const approverPaths = ['/admin/media', '/admin/acts', '/admin/schemes', '/admin/borrow-requests'];
  const approverHasAccess = approverPaths.some((path) => location.pathname === path || location.pathname.startsWith(`${path}/`));
  if (user.role === 'reader' || (user.role === 'approver' && !approverHasAccess)) {
    logout();
    return <Navigate to={user.role === 'approver' ? '/admin/acts' : '/admin/login'} replace />;
  }

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div className="admin-shell">
      <Sidebar />
      <main className="main-content">
        <div className="top-bar">
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>CMS Control Panel</h2>
          </div>
          <div className="user-profile">
            <div className="user-avatar" title={user.display_name}>
              {getInitials(user.display_name)}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user.display_name}</span>
              <a
                href="#"
                onClick={handleLogout}
                style={{ fontSize: '0.75rem', color: '#ef4444', textDecoration: 'none', fontWeight: 600 }}
              >
                Sign Out
              </a>
            </div>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
