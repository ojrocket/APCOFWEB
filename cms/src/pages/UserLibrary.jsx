import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import UserPortalNav from '../components/UserPortalNav';

const CATEGORY_LABELS = {
  annual_report: 'Annual Reports',
  statistics: 'Fisheries Statistics',
  aquaculture: 'Aquaculture & Fish Farming',
  marine: 'Marine Fisheries',
  policy: 'Policy & Guidelines',
  research: 'Research & Technical',
  handbook: 'Handbooks & Manuals'
};

const UserLibrary = () => {
  const { user, loading, authenticatedFetch, logout } = useAuth();
  const [publications, setPublications] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [continueReading, setContinueReading] = useState([]);
  const [borrowRequests, setBorrowRequests] = useState({});
  const [borrowMessage, setBorrowMessage] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'reader') return;
    authenticatedFetch('/api/publications?status=published')
      .then((res) => res.json())
      .then((json) => setPublications(json.data || []))
      .catch((error) => console.error('Failed to load library:', error))
      .finally(() => setFetching(false));
    authenticatedFetch('/api/borrow-requests/me')
      .then((res) => res.json())
      .then((json) => {
        const requests = {};
        (json.data || []).forEach((request) => { requests[request.publication_id] = request; });
        setBorrowRequests(requests);
      })
      .catch((error) => console.error('Failed to load borrow requests:', error));
  }, [user, authenticatedFetch]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('reader_progress') || '{}');
    setContinueReading(Object.values(saved).sort((a, b) => b.updatedAt - a.updatedAt));
  }, []);

  if (loading) return <div className="user-library-loading">Loading library...</div>;
  if (!user) return <Navigate to="/user/login" replace />;
  if (user.role !== 'reader') {
    logout();
    return <Navigate to="/user/login" replace />;
  }

  const grouped = publications.reduce((result, publication) => {
    const category = publication.category || 'annual_report';
    (result[category] ||= []).push(publication);
    return result;
  }, {});
  const categories = Object.keys(CATEGORY_LABELS).filter((category) => grouped[category]?.length);

  const openBook = (publication) => {
    const saved = JSON.parse(localStorage.getItem('reader_progress') || '{}');
    saved[publication.id] = {
      ...publication,
      progress: saved[publication.id]?.progress || 0,
      updatedAt: Date.now()
    };

    const borrowBook = async (publication) => {
      setBorrowMessage('');
      try {
        const response = await authenticatedFetch('/api/borrow-requests', {
          method: 'POST',
          body: JSON.stringify({ publication_id: publication.id })
        });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || 'Unable to submit borrow request');
        setBorrowRequests((current) => ({
          ...current,
          [publication.id]: { publication_id: publication.id, status: 'pending' }
        }));
        setBorrowMessage(`Borrow request for "${publication.title_en}" was sent to the approver.`);
      } catch (error) {
        setBorrowMessage(error.message);
      }
    };
    localStorage.setItem('reader_progress', JSON.stringify(saved));
    setContinueReading(Object.values(saved).sort((a, b) => b.updatedAt - a.updatedAt));
  };

  return (
    <div className="user-portal-page">
      <UserPortalNav />
      <main className="user-library-page">
      <header className="user-library-header">
        <div>
          <p className="user-library-eyebrow">AP Fisheries Digital Library</p>
          <h1>Browse Books & Publications</h1>
        </div>
      </header>
      {borrowMessage && <div className="panel-card" role="status">{borrowMessage}</div>}
      {continueReading.length > 0 && (
        <section className="continue-reading">
          <div className="library-row-heading">
            <h2>Continue Reading</h2>
            <span>{continueReading.length} in progress</span>
          </div>
          <div className="continue-reading-list">
            {continueReading.map((book) => (
              <a className="continue-reading-card" href={book.pdf_path || '#'} target={book.pdf_path ? '_blank' : undefined} rel="noreferrer" key={book.id} onClick={() => openBook(book)}>
                <div className="continue-reading-cover">
                  {book.cover_image ? <img src={book.cover_image} alt="" /> : <span>📖</span>}
                </div>
                <div>
                  <strong>{book.title_en}</strong>
                  <span>{book.progress || 0}% read</span>
                  <div className="reading-progress"><i style={{ width: `${book.progress || 0}%` }} /></div>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
      {fetching && <div className="user-library-loading">Loading publications...</div>}
      {!fetching && !publications.length && <div className="user-library-empty">No publications found.</div>}
      {!fetching && categories.map((category) => (
        <section className="library-row" key={category}>
          <div className="library-row-heading">
            <h2>{CATEGORY_LABELS[category]}</h2>
            <span>{grouped[category].length} books</span>
          </div>
          <div className="library-book-grid">
            {grouped[category].map((publication) => (
              <article className="library-book-card" key={publication.id}>
                <a href={publication.pdf_path || '#'} target={publication.pdf_path ? '_blank' : undefined} rel="noreferrer" className="library-cover-link" onClick={() => openBook(publication)}>
                  {publication.cover_image
                    ? <img src={publication.cover_image} alt={publication.title_en} />
                    : <div className="library-cover-fallback"><span>{CATEGORY_LABELS[category]}</span><strong>{publication.title_en}</strong><small>{publication.year}</small></div>}
                </a>
                {borrowRequests[publication.id]?.status === 'approved' ? (
                  <div className="library-borrow-status">
                    Approved{borrowRequests[publication.id].due_date ? ` · Return by ${borrowRequests[publication.id].due_date}` : ''}
                  </div>
                ) : borrowRequests[publication.id]?.status === 'pending' ? (
                  <div className="library-borrow-status">Awaiting approval</div>
                ) : (
                  <button type="button" className="library-borrow-button" onClick={() => borrowBook(publication)}>
                    Borrow
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      ))}
      </main>
    </div>
  );
};

export default UserLibrary;
