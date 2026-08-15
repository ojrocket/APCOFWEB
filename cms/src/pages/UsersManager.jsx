import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';

const UsersManager = () => {
  const { authenticatedFetch } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/users');
      const json = await res.json();
      setUsers(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({ ...user, password: '' });
  };

  const handleCreate = () => {
    setEditingUser('new');
    setFormData({
      username: '', email: '',
      display_name: '', password: '',
      role: 'editor', is_active: 1
    });
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isNew = editingUser === 'new';
      const url = isNew ? '/api/users' : `/api/users/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchUsers();
      setEditingUser(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/users/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Failed to delete');
      }
      await fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const columns = [
    { header: 'Display Name', field: 'display_name' },
    { header: 'Username', field: 'username' },
    { header: 'Email', field: 'email' },
    {
      header: 'Role',
      render: (row) => <span style={{ textTransform: 'uppercase', fontSize: '0.8rem', fontWeight: 'bold' }}>{row.role}</span>
    },
    {
      header: 'Status',
      render: (row) => <span className={`badge badge-${row.is_active ? 'published' : 'archived'}`}>{row.is_active ? 'Active' : 'Inactive'}</span>
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>User Accounts</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage departmental staff user accounts and permissions</p>
        </div>
        {!editingUser && (
          <button className="btn btn-primary" onClick={handleCreate}>+ Create User</button>
        )}
      </div>

      {editingUser ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingUser === 'new' ? 'New User Account' : `Edit: ${formData.display_name}`}</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                className="form-control"
                value={formData.username || ''}
                onChange={(e) => handleValueChange('username', e.target.value)}
                required
                disabled={editingUser !== 'new'}
              />
            </div>
            <div className="form-group">
              <label>Display Name</label>
              <input
                type="text"
                className="form-control"
                value={formData.display_name || ''}
                onChange={(e) => handleValueChange('display_name', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-control"
                value={formData.email || ''}
                onChange={(e) => handleValueChange('email', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password {editingUser !== 'new' && '(leave blank to keep current)'}</label>
              <input
                type="password"
                className="form-control"
                value={formData.password || ''}
                onChange={(e) => handleValueChange('password', e.target.value)}
                required={editingUser === 'new'}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>User Role</label>
              <select
                className="form-control"
                value={formData.role || 'editor'}
                onChange={(e) => handleValueChange('role', e.target.value)}
              >
                <option value="editor">Editor (Create drafts only)</option>
                <option value="approver">Approver (Review and publish drafts)</option>
                <option value="admin">Administrator (Full Access)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Account Status</label>
              <select
                className="form-control"
                value={formData.is_active !== undefined ? formData.is_active : 1}
                onChange={(e) => handleValueChange('is_active', parseInt(e.target.value))}
              >
                <option value={1}>Active</option>
                <option value={0}>Inactive (Disabled)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary">Save User</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingUser(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={users}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      )}
    </div>
  );
};

export default UsersManager;
