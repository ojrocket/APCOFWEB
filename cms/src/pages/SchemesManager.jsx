import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';
import BilingualField from '../components/BilingualField';
import SEOPanel from '../components/SEOPanel';
import MediaPicker from '../components/MediaPicker';

const SchemesManager = () => {
  const { authenticatedFetch, hasRole } = useAuth();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingScheme, setEditingScheme] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/schemes');
      const json = await res.json();
      setSchemes(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (scheme) => {
    setEditingScheme(scheme);
    setFormData({ ...scheme });
  };

  const handleCreate = () => {
    setEditingScheme('new');
    setFormData({
      title_en: '', title_te: '',
      summary_en: '', summary_te: '',
      eligibility_en: '', eligibility_te: '',
      benefits_en: '', benefits_te: '',
      documents_required: '', application_link: '',
      category: 'state', effective_from: '', effective_to: '',
      slug: '', seo_title: '', seo_description: '', og_image: '', status: 'draft'
    });
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isNew = editingScheme === 'new';
      const url = isNew ? '/api/schemes' : `/api/schemes/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchSchemes();
      setEditingScheme(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/schemes/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete scheme');
      await fetchSchemes();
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
    {
      header: 'Category',
      render: (row) => <span style={{ textTransform: 'capitalize' }}>{row.category}</span>
    },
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
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Schemes Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>Publish and update central and state subsidy schemes</p>
        </div>
        {!editingScheme && (
          <button className="btn btn-primary" onClick={handleCreate}>+ Create Scheme</button>
        )}
      </div>

      {editingScheme ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingScheme === 'new' ? 'New Scheme' : `Edit Scheme: ${formData.title_en}`}</h3>
          
          <div className="form-row">
            <BilingualField
              label="Scheme Title"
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
                placeholder="e.g. pmmsy"
                required
              />
            </div>
          </div>

          <BilingualField
            label="Scheme Summary"
            fieldName="summary"
            values={formData}
            onChange={handleValueChange}
            isTextArea
            required
          />

          <BilingualField
            label="Eligibility Criteria"
            fieldName="eligibility"
            values={formData}
            onChange={handleValueChange}
            isTextArea
          />

          <BilingualField
            label="Benefits"
            fieldName="benefits"
            values={formData}
            onChange={handleValueChange}
            isTextArea
          />

          <div className="form-row">
            <div className="form-group">
              <label>Required Documents (JSON or newline text)</label>
              <textarea
                className="form-control"
                rows="3"
                value={formData.documents_required || ''}
                onChange={(e) => handleValueChange('documents_required', e.target.value)}
                placeholder="List documents required (one per line)..."
              />
            </div>
            <div className="form-group">
              <label>Application Link / PDF URL</label>
              <input
                type="text"
                className="form-control"
                value={formData.application_link || ''}
                onChange={(e) => handleValueChange('application_link', e.target.value)}
                placeholder="e.g. https://serviceonline.gov.in"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select
                className="form-control"
                value={formData.category || 'state'}
                onChange={(e) => handleValueChange('category', e.target.value)}
              >
                <option value="state">State Scheme</option>
                <option value="central">Central Scheme</option>
                <option value="subsidy">Diesel/General Subsidy</option>
              </select>
            </div>
            <div className="form-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="form-group">
                <label>Effective From</label>
                <input
                  type="date"
                  className="form-control"
                  value={formData.effective_from || ''}
                  onChange={(e) => handleValueChange('effective_from', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Effective To</label>
                <input
                  type="date"
                  className="form-control"
                  value={formData.effective_to || ''}
                  onChange={(e) => handleValueChange('effective_to', e.target.value)}
                />
              </div>
            </div>
          </div>

          <MediaPicker
            label="Featured/OG Image"
            selectedPath={formData.og_image}
            onSelect={(path) => handleValueChange('og_image', path)}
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
            <button type="submit" className="btn btn-primary">Save Scheme</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingScheme(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={schemes}
            loading={loading}
            onEdit={handleEdit}
            onDelete={hasRole('admin') ? handleDelete : null}
          />
        </div>
      )}
    </div>
  );
};

export default SchemesManager;
