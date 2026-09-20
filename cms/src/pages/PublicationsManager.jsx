import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';
import BilingualField from '../components/BilingualField';
import SEOPanel from '../components/SEOPanel';
import MediaPicker from '../components/MediaPicker';

const PublicationsManager = () => {
  const { authenticatedFetch, hasRole } = useAuth();
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPublication, setEditingPublication] = useState(null);
  const [formData, setFormData] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPublications();
  }, []);

  const fetchPublications = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/publications');
      const json = await res.json();
      setPublications(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredPublications = publications.filter(pub => 
    pub.title_en?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    pub.year?.toString().includes(searchTerm)
  );

  const handleEdit = (pub) => {
    setEditingPublication(pub);
    setFormData({ ...pub });
  };

  const handleCreate = () => {
    setEditingPublication('new');
    setFormData({
      title_en: '', title_te: '',
      year: new Date().getFullYear().toString(),
      category: 'annual_report', pdf_path: '',
      slug: '', seo_title: '', seo_description: '', status: 'draft'
    });
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isNew = editingPublication === 'new';
      const url = isNew ? '/api/publications' : `/api/publications/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchPublications();
      setEditingPublication(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/publications/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchPublications();
    } catch (err) {
      alert(err.message);
    }
  };

  const columns = [
    {
      header: 'Cover',
      render: (row) => row.cover_image ? (
        <img src={row.cover_image} alt="Cover" style={{ width: '40px', height: '56px', objectFit: 'cover', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }} />
      ) : (
        <div style={{ width: '40px', height: '56px', background: '#e2e8f0', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: '10px', color: '#94a3b8' }}>PDF</span>
        </div>
      )
    },
    { header: 'Title (English)', field: 'title_en' },
    { header: 'Year', field: 'year' },
    {
      header: 'Category',
      render: (row) => <span style={{ textTransform: 'capitalize' }}>{row.category?.replace('_', ' ')}</span>
    },
    {
      header: 'Status',
      render: (row) => <span className={`badge badge-${row.status}`}>{row.status}</span>
    },
    {
      header: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {row.pdf_path && (
            <a href={row.pdf_path} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
              Download PDF
            </a>
          )}
        </div>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Publications Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>Publish department annual reports, statistical reports, and diaries</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {!editingPublication && (
            <input
              type="text"
              placeholder="Search publications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
              style={{ width: '250px' }}
            />
          )}
          {!editingPublication && hasRole(['editor', 'approver', 'admin']) && (
            <button className="btn btn-primary" onClick={handleCreate}>+ Create Publication</button>
          )}
        </div>
      </div>

      {editingPublication ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingPublication === 'new' ? 'New Publication' : `Edit: ${formData.title_en}`}</h3>
          
          <div className="form-row">
            <BilingualField
              label="Publication Title"
              fieldName="title"
              values={formData}
              onChange={handleValueChange}
              required
            />
            <div className="form-group">
              <label>URL Slug</label>
              <input
                type="text"
                className="form-control"
                value={formData.slug || ''}
                onChange={(e) => handleValueChange('slug', e.target.value)}
                placeholder="e.g. annual-report-2025-26"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Year</label>
              <input
                type="text"
                className="form-control"
                value={formData.year || ''}
                onChange={(e) => handleValueChange('year', e.target.value)}
                placeholder="e.g. 2026"
                required
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                className="form-control"
                value={formData.category || 'annual_report'}
                onChange={(e) => handleValueChange('category', e.target.value)}
              >
                <option value="annual_report">Annual Administrative Report</option>
                <option value="statistics">Fisheries Statistics</option>
                <option value="aquaculture">Aquaculture & Fish Farming</option>
                <option value="marine">Marine Fisheries</option>
                <option value="policy">Policy & Guidelines</option>
                <option value="research">Research & Technical Reports</option>
                <option value="handbook">Handbooks & Manuals</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <MediaPicker
              label="Cover Image (Thumbnail)"
              selectedPath={formData.cover_image}
              onSelect={(path) => handleValueChange('cover_image', path)}
            />
            <MediaPicker
              label="PDF File Upload"
              selectedPath={formData.pdf_path}
              onSelect={(path) => handleValueChange('pdf_path', path)}
            />
          </div>

          <SEOPanel
            values={formData}
            onChange={handleValueChange}
          />

          <div className="form-group" style={{ marginTop: '1.5rem' }}>
            <label>Publication Status</label>
            <select
              className="form-control"
              value={formData.status || 'draft'}
              onChange={(e) => handleValueChange('status', e.target.value)}
              style={{ maxWidth: '240px' }}
            >
              <option value="draft">Draft</option>
              <option value="review">Submit for Review</option>
              {hasRole(['approver', 'admin']) && (
                <option value="published">Published</option>
              )}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary">Save Publication</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingPublication(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={filteredPublications}
            loading={loading}
            onEdit={hasRole(['editor', 'approver', 'admin']) ? handleEdit : null}
            onDelete={hasRole('admin') ? handleDelete : null}
          />
        </div>
      )}
    </div>
  );
};

export default PublicationsManager;
