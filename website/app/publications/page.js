import React from 'react';
import { apiUrl } from '../../lib/api';
import { cookies } from 'next/headers';

const CATEGORIES = {
  annual_report: { label: 'Annual Reports', icon: '📊' },
  statistics: { label: 'Fisheries Statistics', icon: '📈' },
  aquaculture: { label: 'Aquaculture & Fish Farming', icon: '🐟' },
  marine: { label: 'Marine Fisheries', icon: '🌊' },
  policy: { label: 'Policy & Guidelines', icon: '📜' },
  research: { label: 'Research & Technical', icon: '🔬' },
  handbook: { label: 'Handbooks & Manuals', icon: '📖' },
};

const CATEGORY_COLORS = {
  annual_report: { bg: 'linear-gradient(135deg, #1e3a5f, #0d253f)', accent: '#f0c040' },
  statistics: { bg: 'linear-gradient(135deg, #1a4731, #0d2818)', accent: '#4ade80' },
  aquaculture: { bg: 'linear-gradient(135deg, #0e4a6e, #062b42)', accent: '#38bdf8' },
  marine: { bg: 'linear-gradient(135deg, #1e3a5f, #162b44)', accent: '#67e8f9' },
  policy: { bg: 'linear-gradient(135deg, #4a1d6e, #2d1045)', accent: '#c084fc' },
  research: { bg: 'linear-gradient(135deg, #6e3b1d, #3d1f0a)', accent: '#fbbf24' },
  handbook: { bg: 'linear-gradient(135deg, #1a3a3a, #0d2020)', accent: '#2dd4bf' },
};

async function fetchPublications() {
  const cookieStore = cookies();
  const token = cookieStore.get('reader_token')?.value;

  try {
    const res = await fetch(apiUrl('/api/publications?status=published'), { 
      cache: 'no-store',
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    });
    const json = await res.json();
    return json.data || [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export default async function Publications() {
  const publications = await fetchPublications();

  // Group by category
  const grouped = {};
  for (const pub of publications) {
    const cat = pub.category || 'annual_report';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(pub);
  }

  // Order categories as defined
  const orderedCategories = Object.keys(CATEGORIES).filter(cat => grouped[cat]?.length > 0);

  return (
    <div className="container" style={{ padding: '3rem 1.5rem' }}>
      <head>
        <title>Department Publications, Reports & Diaries | AP Fisheries</title>
        <meta name="description" content="Access annual administrative reports, statistical booklets, aquaculture guides, marine fisheries resources, policy documents, research papers, and handbooks from the AP Department of Fisheries." />
      </head>

      <div style={{ marginBottom: '2rem' }}>
        <h2 className="section-title" style={{ fontSize: '2rem' }}>Publications & Books</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '720px' }}>
          Browse fisheries publications across {orderedCategories.length} categories — annual reports, statistical reviews, aquaculture guides, marine resources, policy documents, research papers, and handbooks.
        </p>
      </div>

      {/* Category Quick-Jump Nav */}
      <div className="pub-category-nav">
        {orderedCategories.map(cat => (
          <a key={cat} href={`#cat-${cat}`} className="pub-category-chip">
            <span className="pub-chip-icon">{CATEGORIES[cat].icon}</span>
            <span>{CATEGORIES[cat].label}</span>
            <span className="pub-chip-count">{grouped[cat].length}</span>
          </a>
        ))}
      </div>

      {/* Category Sections */}
      {orderedCategories.map(cat => {
        const books = grouped[cat];
        const catMeta = CATEGORIES[cat];
        const catColors = CATEGORY_COLORS[cat];
        return (
          <section key={cat} id={`cat-${cat}`} className="pub-category-section">
            <div className="pub-category-header">
              <span className="pub-category-icon">{catMeta.icon}</span>
              <div>
                <h3 className="pub-category-title">{catMeta.label}</h3>
                <p className="pub-category-count">{books.length} publication{books.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <div className="library-shelf">
              {books.map((pub) => (
                <div key={pub.id} className="book-container">
                  <a href={pub.pdf_path || '#'} target={pub.pdf_path ? '_blank' : undefined} rel="noopener noreferrer" className="book">
                    <div className="book-front">
                      {pub.cover_image ? (
                        <img src={pub.cover_image} alt={pub.title_en} className="book-cover-img" />
                      ) : (
                        <div className="book-cover-fallback" style={{ background: catColors.bg, borderLeftColor: catColors.accent + '33' }}>
                          <div className="book-badge" style={{ color: catColors.accent }}>{catMeta.label}</div>
                          <h3 className="book-title">{pub.title_en}</h3>
                          <div className="book-year">{pub.year}</div>
                          <div className="book-seal" style={{ borderColor: catColors.accent }}></div>
                        </div>
                      )}
                      <div className="book-glare"></div>
                    </div>
                    <div className="book-page book-page-1"></div>
                    <div className="book-page book-page-2"></div>
                    <div className="book-page book-page-3"></div>
                    <div className="book-page book-page-4"></div>
                    <div className="book-page book-page-5"></div>
                    <div className="book-back" style={{ background: catColors.bg.split(',')[1]?.replace(')', '') || 'var(--primary-900)' }}></div>
                    <div className="book-spine" style={{ background: `linear-gradient(to right, #111, ${catColors.accent}33 20%, ${catColors.accent}22 80%, #222)` }}></div>
                  </a>
                  <div className="book-shadow"></div>
                  <div className="book-meta">
                    <h4 className="book-meta-title">{pub.title_en}</h4>
                    <div className="book-meta-year">{pub.year}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {publications.length === 0 && (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem 0' }}>No publications found.</p>
      )}
    </div>
  );
}
