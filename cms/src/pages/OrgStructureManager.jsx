import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';
import MediaPicker from '../components/MediaPicker';

const OrgStructureManager = () => {
  const { authenticatedFetch, hasRole } = useAuth();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPerson, setEditingPerson] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/org-structure');
      const json = await res.json();
      setStaff(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (person) => {
    setEditingPerson(person);
    setFormData({ ...person });
  };

  const handleCreate = () => {
    setEditingPerson('new');
    setFormData({
      name: '', designation: '',
      office: '', contact: '',
      email: '', photo_path: '',
      sort_order: 0, status: 'draft'
    });
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isNew = editingPerson === 'new';
      const url = isNew ? '/api/org-structure' : `/api/org-structure/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchStaff();
      setEditingPerson(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/org-structure/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchStaff();
    } catch (err) {
      alert(err.message);
    }
  };

  const columns = [
    {
      header: 'Photo',
      render: (row) => row.photo_path ? (
        <img src={row.photo_path} alt={row.name} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
      ) : (
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>No Photo</div>
      )
    },
    { header: 'Name', field: 'name' },
    { header: 'Designation', field: 'designation' },
    { header: 'Office / Section', field: 'office' },
    { header: 'Sort Order', field: 'sort_order' },
    {
      header: 'Status',
      render: (row) => <span className={`badge badge-${row.status === 'published' ? 'published' : 'draft'}`}>{row.status}</span>
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Org Structure Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage the department directory hierarchy and staff listing</p>
        </div>
        {!editingPerson && (
          <button className="btn btn-primary" onClick={handleCreate}>+ Add Staff Member</button>
        )}
      </div>

      {editingPerson ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingPerson === 'new' ? 'New Staff Member' : `Edit: ${formData.name}`}</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                className="form-control"
                value={formData.name || ''}
                onChange={(e) => handleValueChange('name', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Designation</label>
              <input
                type="text"
                className="form-control"
                value={formData.designation || ''}
                onChange={(e) => handleValueChange('designation', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Office / Section Location</label>
              <input
                type="text"
                className="form-control"
                value={formData.office || ''}
                onChange={(e) => handleValueChange('office', e.target.value)}
                placeholder="e.g. Head Office, Vijayawada"
              />
            </div>
            <div className="form-group">
              <label>Sort Order (Lower numbers show first)</label>
              <input
                type="number"
                className="form-control"
                value={formData.sort_order || 0}
                onChange={(e) => handleValueChange('sort_order', parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Contact Phone</label>
              <input
                type="text"
                className="form-control"
                value={formData.contact || ''}
                onChange={(e) => handleValueChange('contact', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-control"
                value={formData.email || ''}
                onChange={(e) => handleValueChange('email', e.target.value)}
              />
            </div>
          </div>

          <MediaPicker
            label="Staff Photo"
            selectedPath={formData.photo_path}
            onSelect={(path) => handleValueChange('photo_path', path)}
          />

          <div className="form-group">
            <label>Publication Status</label>
            <select
              className="form-control"
              value={formData.status || 'draft'}
              onChange={(e) => handleValueChange('status', e.target.value)}
              style={{ maxWidth: '240px' }}
            >
              <option value="draft">Draft (Hidden)</option>
              <option value="published">Published (Visible)</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary">Save Member</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingPerson(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={staff}
            loading={loading}
            onEdit={handleEdit}
            onDelete={hasRole('admin') ? handleDelete : null}
          />
        </div>
      )}
    </div>
  );
};

export default OrgStructureManager;
