import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';
import BilingualField from '../components/BilingualField';
import RichTextEditor from '../components/RichTextEditor';
import SEOPanel from '../components/SEOPanel';

const PagesManager = () => {
  const { authenticatedFetch, hasRole } = useAuth();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPage, setEditingPage] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/pages');
      const json = await res.json();
      setPages(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (page) => {
    setEditingPage(page);
    setFormData({ ...page });
  };

  const handleCreate = () => {
    setEditingPage('new');
    setFormData({
      title_en: '', title_te: '',
      body_en: '', body_te: '',
      slug: '', seo_title: '',
      seo_description: '', og_image: '',
      canonical_override: '', status: 'draft'
    });
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isNew = editingPage === 'new';
      const url = isNew ? '/api/pages' : `/api/pages/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchPages();
      setEditingPage(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/pages/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete page');
      await fetchPages();
    } catch (err) {
      alert(err.message);
    }
  };

  const getStatusBadgeClass = (status) => {
    if (status === 'published') return 'badge badge-published';
    if (status === 'review') return 'badge badge-review';
    return 'badge badge-draft';
  };

  const columns = [
    { header: 'Title (English)', field: 'title_en' },
    { header: 'Slug', field: 'slug' },
    {
      header: 'Status',
      render: (row) => <span className={getStatusBadgeClass(row.status)}>{row.status}</span>
    },
    { header: 'Last Updated', field: 'updated_at' }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Pages Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage static site sections like About, Vision & Mission, and RTI</p>
        </div>
        {!editingPage && (
          <button className="btn btn-primary" onClick={handleCreate}>+ Create Page</button>
        )}
      </div>

      {editingPage ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingPage === 'new' ? 'New Page' : `Edit Page: ${formData.title_en}`}</h3>
          
          <div className="form-row">
            <BilingualField
              label="Page Title"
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
                placeholder="e.g. about-us"
                required
              />
            </div>
          </div>

          <RichTextEditor
            label="Page Content"
            fieldName="body"
            values={formData}
            onChange={handleValueChange}
          />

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
            <button type="submit" className="btn btn-primary">Save Page</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingPage(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={pages}
            loading={loading}
            onEdit={handleEdit}
            onDelete={hasRole('admin') ? handleDelete : null}
          />
        </div>
      )}
    </div>
  );
};

export default PagesManager;
