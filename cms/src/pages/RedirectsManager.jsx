import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';

const RedirectsManager = () => {
  const { authenticatedFetch } = useAuth();
  const [redirects, setRedirects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRedirect, setEditingRedirect] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchRedirects();
  }, []);

  const fetchRedirects = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/redirects');
      const json = await res.json();
      setRedirects(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (redirect) => {
    setEditingRedirect(redirect);
    setFormData({ ...redirect });
  };

  const handleCreate = () => {
    setEditingRedirect('new');
    setFormData({ from_path: '', to_path: '', type: 301 });
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isNew = editingRedirect === 'new';
      const url = isNew ? '/api/redirects' : `/api/redirects/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchRedirects();
      setEditingRedirect(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/redirects/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchRedirects();
    } catch (err) {
      alert(err.message);
    }
  };

  const columns = [
    { header: 'Old Route (From)', field: 'from_path' },
    { header: 'New Route (To)', field: 'to_path' },
    { header: 'Type', field: 'type' },
    { header: 'Created', field: 'created_at' }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Redirects Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>Establish 301 Permanent or 302 Temporary redirects for migrated URLs</p>
        </div>
        {!editingRedirect && (
          <button className="btn btn-primary" onClick={handleCreate}>+ Create Redirect</button>
        )}
      </div>

      {editingRedirect ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingRedirect === 'new' ? 'New Redirect' : 'Edit Redirect'}</h3>
          
          <div className="form-group">
            <label>Source Path (From)</label>
            <input
              type="text"
              className="form-control"
              value={formData.from_path || ''}
              onChange={(e) => handleValueChange('from_path', e.target.value)}
              placeholder="e.g. /old-about-page.html"
              required
            />
          </div>

          <div className="form-group">
            <label>Destination Path (To)</label>
            <input
              type="text"
              className="form-control"
              value={formData.to_path || ''}
              onChange={(e) => handleValueChange('to_path', e.target.value)}
              placeholder="e.g. /about-us"
              required
            />
          </div>

          <div className="form-group">
            <label>Redirect Type</label>
            <select
              className="form-control"
              value={formData.type || 301}
              onChange={(e) => handleValueChange('type', parseInt(e.target.value))}
              style={{ maxWidth: '240px' }}
            >
              <option value={301}>301 (Permanent Redirect)</option>
              <option value={302}>302 (Temporary Redirect)</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary">Save Redirect</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingRedirect(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={redirects}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      )}
    </div>
  );
};

export default RedirectsManager;
