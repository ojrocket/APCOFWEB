import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';
import BilingualField from '../components/BilingualField';
import SEOPanel from '../components/SEOPanel';
import MediaPicker from '../components/MediaPicker';

const NotificationsManager = () => {
  const { authenticatedFetch, hasRole } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingNotification, setEditingNotification] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/notifications');
      const json = await res.json();
      setNotifications(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (notification) => {
    setEditingNotification(notification);
    setFormData({ ...notification });
  };

  const handleCreate = () => {
    setEditingNotification('new');
    setFormData({
      title_en: '', title_te: '',
      type: 'circular', body_en: '', body_te: '',
      publish_date: new Date().toISOString().slice(0, 10),
      expiry_date: '', attachment_path: '',
      slug: '', seo_title: '', seo_description: '', status: 'draft'
    });
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const isNew = editingNotification === 'new';
      const url = isNew ? '/api/notifications' : `/api/notifications/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchNotifications();
      setEditingNotification(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/notifications/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchNotifications();
    } catch (err) {
      alert(err.message);
    }
  };

  const getStatusBadgeClass = (status) => {
    if (status === 'published') return 'badge badge-published';
    if (status === 'review') return 'badge badge-review';
    if (status === 'archived') return 'badge badge-archived';
    return 'badge badge-draft';
  };

  const columns = [
    { header: 'Title (English)', field: 'title_en' },
    {
      header: 'Type',
      render: (row) => <span style={{ textTransform: 'capitalize' }}>{row.type}</span>
    },
    { header: 'Publish Date', field: 'publish_date' },
    { header: 'Expiry Date', field: 'expiry_date' },
    {
      header: 'Status',
      render: (row) => <span className={getStatusBadgeClass(row.status)}>{row.status}</span>
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Notifications Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>Publish tenders, job recruitments, and circulars with expiration dates</p>
        </div>
        {!editingNotification && (
          <button className="btn btn-primary" onClick={handleCreate}>+ Create Notification</button>
        )}
      </div>

      {editingNotification ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingNotification === 'new' ? 'New Notification' : `Edit: ${formData.title_en}`}</h3>
          
          <div className="form-row">
            <BilingualField
              label="Notification Title"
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
                placeholder="e.g. tender-fish-pond-lease-2026"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Notification Type</label>
              <select
                className="form-control"
                value={formData.type || 'circular'}
                onChange={(e) => handleValueChange('type', e.target.value)}
              >
                <option value="circular">Circular / General Notice</option>
                <option value="tender">Tender Notification</option>
                <option value="recruitment">Recruitment Advertisement</option>
              </select>
            </div>
            <MediaPicker
              label="Attachment / PDF File"
              selectedPath={formData.attachment_path}
              onSelect={(path) => handleValueChange('attachment_path', path)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Publish Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.publish_date || ''}
                onChange={(e) => handleValueChange('publish_date', e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Expiry Date (Automatically archives circular after date)</label>
              <input
                type="date"
                className="form-control"
                value={formData.expiry_date || ''}
                onChange={(e) => handleValueChange('expiry_date', e.target.value)}
              />
            </div>
          </div>

          <BilingualField
            label="Notice / Description Body"
            fieldName="body"
            values={formData}
            onChange={handleValueChange}
            isTextArea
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
                <>
                  <option value="published">Published</option>
                  <option value="archived">Archived (Expired)</option>
                </>
              )}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary">Save Notification</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingNotification(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={notifications}
            loading={loading}
            onEdit={handleEdit}
            onDelete={hasRole('admin') ? handleDelete : null}
          />
        </div>
      )}
    </div>
  );
};

export default NotificationsManager;
