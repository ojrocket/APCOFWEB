import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';
import BilingualField from '../components/BilingualField';
import SEOPanel from '../components/SEOPanel';
import MediaPicker from '../components/MediaPicker';

const ActsManager = () => {
  const { authenticatedFetch, hasRole } = useAuth();
  const [acts, setActs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingAct, setEditingAct] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchActs();
  }, []);

  const fetchActs = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/acts');
      const json = await res.json();
      setActs(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (act) => {
    setEditingAct(act);
    setFormData({ ...act });
  };

  const handleCreate = () => {
    setEditingAct('new');
    setFormData({
      title_en: '', title_te: '',
      go_number: '', date: '',
      category: 'act', pdf_path: '',
      summary_en: '', summary_te: '',
      slug: '', seo_title: '', seo_description: '', og_image: '', status: 'draft'
    });
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isNew = editingAct === 'new';
      const url = isNew ? '/api/acts' : `/api/acts/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchActs();
      setEditingAct(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/acts/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchActs();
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
    { header: 'G.O. Number', field: 'go_number' },
    { header: 'Date', field: 'date' },
    {
      header: 'Category',
      render: (row) => <span style={{ textTransform: 'capitalize' }}>{row.category}</span>
    },
    {
      header: 'Status',
      render: (row) => <span className={getStatusBadgeClass(row.status)}>{row.status}</span>
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Acts & G.O.s Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>Publish legislative acts, regulations, and official Government Orders (G.O.)</p>
        </div>
        {!editingAct && (
          <button className="btn btn-primary" onClick={handleCreate}>+ Create G.O. / Act</button>
        )}
      </div>

      {editingAct ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingAct === 'new' ? 'New Entry' : `Edit Entry: ${formData.title_en}`}</h3>
          
          <div className="form-row">
            <BilingualField
              label="Document Title"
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
                placeholder="e.g. go-rt-123-fisheries"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>G.O. Number (leave blank if Act/Policy)</label>
              <input
                type="text"
                className="form-control"
                value={formData.go_number || ''}
                onChange={(e) => handleValueChange('go_number', e.target.value)}
                placeholder="e.g. G.O. Ms. No. 45"
              />
            </div>
            <div className="form-group">
              <label>Issue Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.date || ''}
                onChange={(e) => handleValueChange('date', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select
                className="form-control"
                value={formData.category || 'go'}
                onChange={(e) => handleValueChange('category', e.target.value)}
              >
                <option value="go">Government Order (G.O.)</option>
                <option value="act">Legislative Act</option>
                <option value="regulation">Regulation/Rule</option>
                <option value="policy">Policy Document</option>
              </select>
            </div>
            <MediaPicker
              label="PDF File Upload"
              selectedPath={formData.pdf_path}
              onSelect={(path) => handleValueChange('pdf_path', path)}
            />
          </div>

          <BilingualField
            label="Summary Text (For accessibility — not just a raw PDF link)"
            fieldName="summary"
            values={formData}
            onChange={handleValueChange}
            isTextArea
            required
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
            <button type="submit" className="btn btn-primary">Save Document</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingAct(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={acts}
            loading={loading}
            onEdit={handleEdit}
            onDelete={hasRole('admin') ? handleDelete : null}
          />
        </div>
      )}
    </div>
  );
};

export default ActsManager;
