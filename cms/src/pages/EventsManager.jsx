import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import DataTable from '../components/DataTable';
import BilingualField from '../components/BilingualField';
import SEOPanel from '../components/SEOPanel';
import MediaPicker from '../components/MediaPicker';

const EventsManager = () => {
  const { authenticatedFetch, hasRole } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({});
  const [galleryImages, setGalleryImages] = useState([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/events');
      const json = await res.json();
      setEvents(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setFormData({ ...event });
    setGalleryImages(event.images || []);
  };

  const handleCreate = () => {
    setEditingEvent('new');
    setFormData({
      title_en: '', title_te: '',
      date: '', location_en: '', location_te: '',
      description_en: '', description_te: '',
      featured_image: '', slug: '', seo_title: '', seo_description: '', status: 'draft'
    });
    setGalleryImages([]);
  };

  const handleValueChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddGalleryImage = (path) => {
    if (!path) return;
    setGalleryImages([...galleryImages, { image_path: path, alt_text: '', caption: '', sort_order: galleryImages.length }]);
  };

  const handleGalleryImageChange = (index, field, value) => {
    const updated = [...galleryImages];
    updated[index] = { ...updated[index], [field]: value };
    setGalleryImages(updated);
  };

  const handleRemoveGalleryImage = (index) => {
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if any gallery image is missing alt text
    const missingAlt = galleryImages.some(img => !img.alt_text.trim());
    if (missingAlt) {
      alert('All gallery images must have alt text for accessibility before saving.');
      return;
    }

    try {
      const isNew = editingEvent === 'new';
      const url = isNew ? '/api/events' : `/api/events/${formData.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const submissionData = {
        ...formData,
        images: galleryImages
      };

      const res = await authenticatedFetch(url, {
        method,
        body: JSON.stringify(submissionData)
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Operation failed');
      }

      await fetchEvents();
      setEditingEvent(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await authenticatedFetch(`/api/events/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchEvents();
    } catch (err) {
      alert(err.message);
    }
  };

  const columns = [
    { header: 'Title (English)', field: 'title_en' },
    { header: 'Date', field: 'date' },
    { header: 'Location', field: 'location_en' },
    {
      header: 'Gallery Count',
      render: (row) => <span>{row.images?.length || 0} images</span>
    },
    {
      header: 'Status',
      render: (row) => <span className={`badge badge-${row.status}`}>{row.status}</span>
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Events & Gallery Manager</h1>
          <p style={{ color: 'var(--text-muted)' }}>Publish department events and photo gallery programs</p>
        </div>
        {!editingEvent && (
          <button className="btn btn-primary" onClick={handleCreate}>+ Create Event</button>
        )}
      </div>

      {editingEvent ? (
        <form onSubmit={handleSubmit} className="panel-card">
          <h3 className="panel-title">{editingEvent === 'new' ? 'New Event' : `Edit: ${formData.title_en}`}</h3>
          
          <div className="form-row">
            <BilingualField
              label="Event Title"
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
                placeholder="e.g. world-fisheries-day-2026"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Event Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.date || ''}
                onChange={(e) => handleValueChange('date', e.target.value)}
                required
              />
            </div>
            <BilingualField
              label="Event Location"
              fieldName="location"
              values={formData}
              onChange={handleValueChange}
              required
            />
          </div>

          <div className="form-row">
            <MediaPicker
              label="Featured Image"
              selectedPath={formData.featured_image}
              onSelect={(path) => handleValueChange('featured_image', path)}
            />
          </div>

          <BilingualField
            label="Event Description"
            fieldName="description"
            values={formData}
            onChange={handleValueChange}
            isTextArea
          />

          <div className="panel-card" style={{ marginTop: '1.5rem' }}>
            <div className="panel-title">Event Photo Gallery</div>
            <MediaPicker
              label="Add Image to Gallery"
              selectedPath=""
              onSelect={handleAddGalleryImage}
            />

            <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {galleryImages.map((img, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center', border: '1px solid var(--border-color)', padding: '1rem', borderRadius: '6px' }}>
                  <img src={img.image_path} alt="Thumbnail" style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Image alt text (Required)..."
                          value={img.alt_text}
                          onChange={(e) => handleGalleryImageChange(idx, 'alt_text', e.target.value)}
                          required
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Image caption (Optional)..."
                          value={img.caption}
                          onChange={(e) => handleGalleryImageChange(idx, 'caption', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleRemoveGalleryImage(idx)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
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
            <button type="submit" className="btn btn-primary">Save Event</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingEvent(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div className="table-container">
          <DataTable
            columns={columns}
            data={events}
            loading={loading}
            onEdit={handleEdit}
            onDelete={hasRole('admin') ? handleDelete : null}
          />
        </div>
      )}
    </div>
  );
};

export default EventsManager;
