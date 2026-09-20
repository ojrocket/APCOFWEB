import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const links = [
  { label: 'Library', path: '/student/library' },
  { label: 'Events', path: '/user/events' },
  { label: 'District Offices', path: '/user/district-offices' },
  { label: 'Acts & G.O.s', path: '/user/acts' },
  { label: 'Pages', path: '/user/pages' }
];

const UserPortalNav = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    navigate('/user/login');
  };

  return (
    <header className="user-portal-topbar">
      <div className="user-portal-brand">
        <span className="user-portal-brand-icon">📚</span>
        <span>AP Fisheries Library</span>
      </div>
      <nav className="user-portal-nav" aria-label="Reader navigation">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) => isActive ? 'user-portal-nav-link active' : 'user-portal-nav-link'}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="user-portal-account">
        <span>{user?.display_name || user?.username}</span>
        <button type="button" onClick={signOut}>Sign Out</button>
      </div>
    </header>
  );
};

export default UserPortalNav;
