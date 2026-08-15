import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const MediaPicker = ({ onSelect, selectedPath, label = 'Select Image' }) => {
  const { authenticatedFetch } = useAuth();
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [altText, setAltText] = useState('');

  useEffect(() => {
    if (showPicker) {
      fetchMedia();
    }
  }, [showPicker]);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/media');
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
      alert('Alt text is required for accessibility before upload.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('alt_text', altText);

    try {
      const res = await authenticatedFetch('/api/media/upload', {
        method: 'POST',
        body: formData
      });
      if (!res.ok) throw new Error('Upload failed');
      const json = await res.json();
      setMedia([json.data, ...media]);
      onSelect(json.data.file_path);
      setShowPicker(false);
      setAltText('');
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="form-group">
      <label>{label}</label>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {selectedPath ? (
          <div style={{ width: '80px', height: '80px', border: '1px solid var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
            {selectedPath.toLowerCase().endsWith('.pdf') ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '0.75rem', background: '#fee2e2', color: '#991b1b', fontWeight: 'bold' }}>
                PDF
              </div>
            ) : (
              <img src={selectedPath} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
          </div>
        ) : (
          <div style={{ width: '80px', height: '80px', border: '1px dashed var(--border-color)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            No Media
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {selectedPath && (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>{selectedPath}</span>
          )}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowPicker(true)}>
              Browse Library
            </button>
            {selectedPath && (
              <button type="button" className="btn btn-danger btn-sm" onClick={() => onSelect('')}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {showPicker && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', width: '90%', maxWidth: '640px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0 }}>Media Library</h3>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowPicker(false)}>Close</button>
            </div>

            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem' }}>Alt Text (Required for accessibility)</label>
                <input
                  type="text"
                  className="form-control"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Describe the image content..."
                />
              </div>
              <div>
                <input
                  type="file"
                  id="media-file-input"
                  style={{ display: 'none' }}
                  onChange={handleUpload}
                  disabled={uploading}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (!altText.trim()) {
                      alert('Please provide alt text first.');
                      return;
                    }
                    document.getElementById('media-file-input').click();
                  }}
                  disabled={uploading}
                >
                  {uploading ? 'Uploading...' : 'Upload New'}
                </button>
              </div>
            </div>

            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center' }}>Loading library...</div>
            ) : (
              <div className="media-grid" style={{ flex: 1, overflowY: 'auto' }}>
                {media.length === 0 ? (
                  <div style={{ padding: '2rem', textAlign: 'center', gridColumn: '1 / -1', color: 'var(--text-muted)' }}>
                    No media items found. Upload one above.
                  </div>
                ) : (
                  media.map(m => (
                    <div
                      key={m.id}
                      className={`media-item ${selectedPath === m.file_path ? 'selected' : ''}`}
                      onClick={() => {
                        onSelect(m.file_path);
                        setShowPicker(false);
                      }}
                      title={m.alt_text}
                    >
                      {m.file_type.startsWith('image/') ? (
                        <img src={m.file_path} alt={m.alt_text} />
                      ) : (
                        <div className="media-item-doc">
                          <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>📄</div>
                          {m.file_name}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaPicker;
