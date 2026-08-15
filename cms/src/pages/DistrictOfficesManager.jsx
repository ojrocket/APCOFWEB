import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';

const DistrictOfficesManager = () => {
  const { authenticatedFetch, hasRole } = useAuth();
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingOffice, setEditingOffice] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchOffices();
  }, []);

  const fetchOffices = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/district-offices');
      const json = await res.json();
      setOffices(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (office) => {
    setEditingOffice(office);
    setFormData({ ...office });
  };

  const handleCreate = () => {
    setEditingOffice('new');
    setFormData({
      district: '', address: '',
      phone: '', email: '',
      map_link: '', status: 'draft'
    });
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isNew = editingOffice === 'new';
      const url = isNew ? '/api/district-offices' : `/api/district-offices/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchOffices();
      setEditingOffice(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/district-offices/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchOffices();
    } catch (err) {
      alert(err.message);
    }
  };

  const columns = [
    { header: 'District', field: 'district' },
    { header: 'Address', field: 'address' },
    { header: 'Phone', field: 'phone' },
    { header: 'Email', field: 'email' },
    {
      header: 'Status',
      render: (row) => <span className={`badge badge-${row.status === 'published' ? 'published' : 'draft'}`}>{row.status}</span>
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>District Offices Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage the geographical locations and contact details of district fisheries offices</p>
        </div>
        {!editingOffice && (
          <button className="btn btn-primary" onClick={handleCreate}>+ Add Office</button>
        )}
      </div>

      {editingOffice ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingOffice === 'new' ? 'New District Office' : `Edit: ${formData.district}`}</h3>
          
          <div className="form-group">
            <label>District Name</label>
            <input
              type="text"
              className="form-control"
              value={formData.district || ''}
              onChange={(e) => handleValueChange('district', e.target.value)}
              placeholder="e.g. Nellore"
              required
            />
          </div>

          <div className="form-group">
            <label>Office Address</label>
            <textarea
              className="form-control"
              rows="3"
              value={formData.address || ''}
              onChange={(e) => handleValueChange('address', e.target.value)}
              placeholder="Full mailing address of the district office..."
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="text"
                className="form-control"
                value={formData.phone || ''}
                onChange={(e) => handleValueChange('phone', e.target.value)}
                placeholder="e.g. 0861-2345678"
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-control"
                value={formData.email || ''}
                onChange={(e) => handleValueChange('email', e.target.value)}
                placeholder="e.g. adf-nlr@fisheries.ap.gov.in"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Google Map Link / Embed Source URL</label>
            <input
              type="text"
              className="form-control"
              value={formData.map_link || ''}
              onChange={(e) => handleValueChange('map_link', e.target.value)}
              placeholder="e.g. https://maps.google.com/..."
            />
          </div>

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
            <button type="submit" className="btn btn-primary">Save Office</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingOffice(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={offices}
            loading={loading}
            onEdit={handleEdit}
            onDelete={hasRole('admin') ? handleDelete : null}
          />
        </div>
      )}
    </div>
  );
};

export default DistrictOfficesManager;
