import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import UserPortalNav from '../components/UserPortalNav';

const CONTENT = {
  events: {
    title: 'Events & Gallery',
    description: 'View department events, programmes, and gallery updates.',
    endpoint: '/api/events',
    empty: 'No published events are available.',
    render: (item) => (
      <>
        <h3>{item.title_en}</h3>
        <p className="user-content-meta">{item.date || 'Date to be announced'}{item.location_en ? ` · ${item.location_en}` : ''}</p>
        <p>{item.description_en || 'View the event details and gallery on the department website.'}</p>
      </>
    )
  },
  offices: {
    title: 'District Offices',
    description: 'Find contact details for the Department of Fisheries district offices.',
    endpoint: '/api/district-offices',
    empty: 'No published district offices are available.',
    render: (item) => (
      <>
        <h3>{item.district}</h3>
        <p>{item.address || 'Address not available'}</p>
        {item.phone && <p className="user-content-meta">Phone: {item.phone}</p>}
        {item.email && <p className="user-content-meta">Email: {item.email}</p>}
        {item.map_link && <a className="user-content-link" href={item.map_link} target="_blank" rel="noreferrer">Open map</a>}
      </>
    )
  },
  acts: {
    title: 'Acts & Government Orders',
    description: 'Read published Acts, regulations, and official Government Orders.',
    endpoint: '/api/acts',
    empty: 'No published Acts or Government Orders are available.',
    render: (item) => (
      <>
        <h3>{item.title_en}</h3>
        <p className="user-content-meta">{item.go_number || 'Official document'}{item.date ? ` · ${item.date}` : ''}</p>
        <p>{item.summary_en || 'Open the document to read the official details.'}</p>
        {item.pdf_path && <a className="user-content-link" href={item.pdf_path} target="_blank" rel="noreferrer">Open document</a>}
      </>
    )
  },
  pages: {
    title: 'Department Information',
    description: 'Browse useful information pages published by the Department of Fisheries.',
    endpoint: '/api/pages',
    empty: 'No published information pages are available.',
    render: (item) => (
      <>
        <h3>{item.title_en}</h3>
        <p>{item.seo_description || 'Department information and public services.'}</p>
        <span className="user-content-link">Published information</span>
      </>
    )
  }
};

const UserContentPage = ({ type }) => {
  const { user, loading, authenticatedFetch, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [fetching, setFetching] = useState(true);
  const content = CONTENT[type];

  useEffect(() => {
    if (!user || user.role !== 'reader') return;
    authenticatedFetch(content.endpoint)
      .then((response) => response.json())
      .then((json) => setItems(json.data || []))
      .catch((error) => console.error(`Failed to load ${type}:`, error))
      .finally(() => setFetching(false));
  }, [authenticatedFetch, content.endpoint, type, user]);

  if (loading) return <div className="user-library-loading">Loading...</div>;
  if (!user) return <Navigate to="/user/login" replace />;
  if (user.role !== 'reader') {
    logout();
    return <Navigate to="/user/login" replace />;
  }

  return (
    <div className="user-portal-page">
      <UserPortalNav />
      <main className="user-content-main">
        <div className="user-content-heading">
          <p className="user-library-eyebrow">Reader Portal</p>
          <h1>{content.title}</h1>
          <p>{content.description}</p>
        </div>
        {fetching && <div className="user-library-loading">Loading...</div>}
        {!fetching && !items.length && <div className="user-content-empty">{content.empty}</div>}
        <div className="user-content-grid">
          {!fetching && items.map((item) => (
            <article className="user-content-card" key={item.id}>
              {content.render(item)}
            </article>
          ))}
        </div>
      </main>
    </div>
  );
};

export default UserContentPage;
