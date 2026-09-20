import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = () => {
  const { user, hasRole } = useAuth();

  const menuItems = [
    { label: 'Dashboard', path: '/admin/dashboard', roles: ['editor', 'admin'] },
    { label: 'Pages', path: '/admin/pages', roles: ['editor', 'admin'] },
    { label: 'Schemes', path: '/admin/schemes', roles: ['editor', 'approver', 'admin'] },
    { label: 'Acts & G.O.s', path: '/admin/acts', roles: ['editor', 'approver', 'admin'] },
    { label: 'Notifications', path: '/admin/notifications', roles: ['editor', 'admin'] },
    { label: 'Events & Gallery', path: '/admin/events', roles: ['editor', 'admin'] },
    { label: 'Publications', path: '/admin/publications', roles: ['editor', 'admin'] },
    { label: 'Org Structure', path: '/admin/org-structure', roles: ['editor', 'admin'] },
    { label: 'District Offices', path: '/admin/district-offices', roles: ['editor', 'admin'] },
    { label: 'Media Library', path: '/admin/media', roles: ['editor', 'approver', 'admin'] },
    { label: 'Borrow Requests', path: '/admin/borrow-requests', roles: ['approver', 'admin'] },
    { label: 'Site Settings', path: '/admin/settings', roles: ['admin'] },
    { label: 'Redirects', path: '/admin/redirects', roles: ['admin'] },
    { label: 'User Accounts', path: '/admin/users', roles: ['admin'] },
    { label: 'Student Access', path: '/admin/student-access', roles: ['admin'] },
  ];

  const visibleItems = menuItems.filter(item => hasRole(item.roles));

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span>🐟 AP Fisheries</span>
        </div>
      </div>
      <ul className="sidebar-menu">
        {visibleItems.map((item, idx) => (
          <li key={idx} className="sidebar-item">
            <NavLink
              to={item.path}
              className={({ isActive }) => isActive ? 'active' : ''}
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="sidebar-footer">
        <div>Logged in as:</div>
        <div style={{ color: '#fff', fontWeight: 600 }}>{user?.display_name || user?.username}</div>
        <div style={{ textTransform: 'capitalize', fontSize: '0.75rem' }}>({user?.role})</div>
      </div>
    </div>
  );
};

export default Sidebar;
