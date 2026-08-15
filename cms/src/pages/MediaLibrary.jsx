import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const MediaLibrary = () => {
  const { authenticatedFetch } = useAuth();
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [credit, setCredit] = useState('');
  const [search, setSearch] = useState('');
  const [editingMedia, setEditingMedia] = useState(null);

  useEffect(() => {
    fetchMedia();
  }, [search]);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const url = search ? `/api/media?search=${encodeURIComponent(search)}` : '/api/media';
      const res = await authenticatedFetch(url);
      const json = await res.json();
      setMedia(json.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!altText.trim()) {
      alert('Alt text is required for accessibility.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('alt_text', altText);
    formData.append('caption', caption);
    formData.append('credit', credit);

    try {
      const res = await authenticatedFetch('/api/media/upload', {
        method: 'POST',
        body: formData
      });
      if (!res.ok) throw new Error('Upload failed');
      const json = await res.json();
      setMedia([json.data, ...media]);
      setAltText('');
      setCaption('');
      setCredit('');
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMetadata = async (e) => {
    e.preventDefault();
    try {
      const res = await authenticatedFetch(`/api/media/${editingMedia.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          alt_text: editingMedia.alt_text,
          caption: editingMedia.caption,
          credit: editingMedia.credit
        })
      });
      if (!res.ok) throw new Error('Failed to update metadata');
      const json = await res.json();
      setMedia(media.map(m => m.id === editingMedia.id ? json.data : m));
      setEditingMedia(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this file permanently?')) return;
    try {
      const res = await authenticatedFetch(`/api/media/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete media');
      setMedia(media.filter(m => m.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Media Library</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage images, documents, and attachments with accessibility alt-text metadata</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        <div className="panel-card">
          <div className="panel-title">Upload New File</div>
          <div className="form-group">
            <label>Alt Text (Accessibility Required)</label>
            <input
              type="text"
              className="form-control"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Describe the image content..."
              required
            />
          </div>
          <div className="form-group">
            <label>Caption (Optional)</label>
            <input
              type="text"
              className="form-control"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Display caption..."
            />
          </div>
          <div className="form-group">
            <label>Credit / Copyright (Optional)</label>
            <input
              type="text"
              className="form-control"
              value={credit}
              onChange={(e) => setCredit(e.target.value)}
              placeholder="e.g. Department of Fisheries AP"
            />
          </div>
          <div className="form-group" style={{ marginTop: '1.5rem' }}>
            <input
              type="file"
              id="file-upload-input"
              style={{ display: 'none' }}
              onChange={handleUpload}
              disabled={uploading}
            />
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                if (!altText.trim()) {
                  alert('Alt text is required before upload.');
                  return;
                }
                document.getElementById('file-upload-input').click();
              }}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Choose File & Upload'}
            </button>
          </div>
        </div>

        <div>
          <div className="table-toolbar" style={{ borderRadius: '8px 8px 0 0', border: '1px solid var(--border-color)', borderBottom: 'none' }}>
            <input
              type="text"
              className="form-control table-search"
              placeholder="Search library..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-container" style={{ marginTop: 0, borderRadius: '0 0 8px 8px' }}>
            {loading ? (
              <div style={{ padding: '3rem', textAlign: 'center' }}>Loading media files...</div>
            ) : media.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No files matching your criteria.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '1rem', padding: '1.5rem' }}>
                {media.map(m => (
                  <div key={m.id} style={{ border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#fff' }}>
                    <div style={{ aspectRatio: '1.2', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      {m.file_type.startsWith('image/') ? (
                        <img src={m.file_path} alt={m.alt_text} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ fontSize: '2rem' }}>📄</div>
                      )}
                    </div>
                    <div style={{ padding: '0.5rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, wordBreak: 'break-all', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {m.file_name}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.25rem' }}>
                        <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '2px 6px', fontSize: '0.7rem' }} onClick={() => setEditingMedia(m)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" style={{ padding: '2px 6px', fontSize: '0.7rem' }} onClick={() => handleDelete(m.id)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {editingMedia && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <form onSubmit={handleSaveMetadata} style={{ background: '#fff', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '480px' }}>
            <h3 className="panel-title" style={{ borderBottom: 'none' }}>Edit Media Details</h3>
            
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem', background: '#f3f4f6', padding: '1rem', borderRadius: '6px' }}>
              {editingMedia.file_type.startsWith('image/') ? (
                <img src={editingMedia.file_path} alt={editingMedia.alt_text} style={{ maxWidth: '100%', maxHeight: '150px', objectFit: 'contain' }} />
              ) : (
                <span style={{ fontSize: '3rem' }}>📄</span>
              )}
            </div>

            <div className="form-group">
              <label>Alt Text (Required)</label>
              <input
                type="text"
                className="form-control"
                value={editingMedia.alt_text || ''}
                onChange={(e) => setEditingMedia({ ...editingMedia, alt_text: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Caption</label>
              <input
                type="text"
                className="form-control"
                value={editingMedia.caption || ''}
                onChange={(e) => setEditingMedia({ ...editingMedia, caption: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Credit</label>
              <input
                type="text"
                className="form-control"
                value={editingMedia.credit || ''}
                onChange={(e) => setEditingMedia({ ...editingMedia, credit: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary">Save Metadata</button>
              <button type="button" className="btn btn-secondary" onClick={() => setEditingMedia(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MediaLibrary;
