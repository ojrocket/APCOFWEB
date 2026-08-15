import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const SiteSettings = () => {
  const { authenticatedFetch } = useAuth();
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [headerNav, setHeaderNav] = useState([]);
  const [footerNav, setFooterNav] = useState([]);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await authenticatedFetch('/api/settings');
      const json = await res.json();
      setSettings(json.data || {});

      // Parse navigations
      setHeaderNav(JSON.parse(json.data.header_nav || '[]'));
      setFooterNav(JSON.parse(json.data.footer_nav || '[]'));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleValueChange = (key, val) => {
    setSettings(prev => ({ ...prev, [key]: val }));
  };

  const handleNavItemChange = (type, index, field, value) => {
    const list = type === 'header' ? [...headerNav] : [...footerNav];
    list[index] = { ...list[index], [field]: value };
    if (type === 'header') setHeaderNav(list);
    else setFooterNav(list);
  };

  const handleAddNavItem = (type) => {
    const item = { label_en: 'New Link', label_te: 'లింక్', href: '/' };
    if (type === 'header') setHeaderNav([...headerNav, item]);
    else setFooterNav([...footerNav, item]);
  };

  const handleRemoveNavItem = (type, index) => {
    const list = type === 'header' ? [...headerNav] : [...footerNav];
    const filtered = list.filter((_, i) => i !== index);
    if (type === 'header') setHeaderNav(filtered);
    else setFooterNav(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const submission = {
        ...settings,
        header_nav: headerNav,
        footer_nav: footerNav
      };
      const res = await authenticatedFetch('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(submission)
      });
      if (!res.ok) throw new Error('Failed to update settings');
      alert('Settings saved successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading site settings...</div>;
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Site Settings</h1>
        <p style={{ color: 'var(--text-muted)' }}>Configure site title, logo options, contacts, and navigation links</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div className="panel-card">
            <div className="panel-title">Basic Configurations</div>
            
            <div className="form-group">
              <label>Department Name (English)</label>
              <input
                type="text"
                className="form-control"
                value={settings.site_name_en || ''}
                onChange={(e) => handleValueChange('site_name_en', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Department Name (Telugu)</label>
              <input
                type="text"
                className="form-control"
                value={settings.site_name_te || ''}
                onChange={(e) => handleValueChange('site_name_te', e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Tagline (English)</label>
              <input
                type="text"
                className="form-control"
                value={settings.site_tagline_en || ''}
                onChange={(e) => handleValueChange('site_tagline_en', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Tagline (Telugu)</label>
              <input
                type="text"
                className="form-control"
                value={settings.site_tagline_te || ''}
                onChange={(e) => handleValueChange('site_tagline_te', e.target.value)}
              />
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-title">Department Contacts</div>
            
            <div className="form-group">
              <label>Headquarters Mailing Address</label>
              <textarea
                className="form-control"
                rows="3"
                value={settings.contact_address || ''}
                onChange={(e) => handleValueChange('contact_address', e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Contact Phone</label>
                <input
                  type="text"
                  className="form-control"
                  value={settings.contact_phone || ''}
                  onChange={(e) => handleValueChange('contact_phone', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Contact Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={settings.contact_email || ''}
                  onChange={(e) => handleValueChange('contact_email', e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Twitter/X Account</label>
                <input
                  type="text"
                  className="form-control"
                  value={settings.social_twitter || ''}
                  onChange={(e) => handleValueChange('social_twitter', e.target.value)}
                  placeholder="https://twitter.com/..."
                />
              </div>
              <div className="form-group">
                <label>Analytics Tracking ID</label>
                <input
                  type="text"
                  className="form-control"
                  value={settings.analytics_id || ''}
                  onChange={(e) => handleValueChange('analytics_id', e.target.value)}
                  placeholder="UA-XXXXXXXXX or G-XXXXXXXXXX"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="panel-card" style={{ marginTop: '2rem' }}>
          <div className="panel-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Header Menu Navigation</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleAddNavItem('header')}>+ Add Link</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {headerNav.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', borderBottom: '1px solid #f3f4f6', paddingBottom: '0.75rem' }}>
                <div style={{ flex: 2 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Label (English)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={item.label_en}
                    onChange={(e) => handleNavItemChange('header', idx, 'label_en', e.target.value)}
                  />
                </div>
                <div style={{ flex: 2 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Label (Telugu)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={item.label_te}
                    onChange={(e) => handleNavItemChange('header', idx, 'label_te', e.target.value)}
                  />
                </div>
                <div style={{ flex: 3 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Path / URL</label>
                  <input
                    type="text"
                    className="form-control"
                    value={item.href}
                    onChange={(e) => handleNavItemChange('header', idx, 'href', e.target.value)}
                  />
                </div>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleRemoveNavItem('header', idx)} style={{ marginBottom: '4px' }}>Remove</button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving Settings...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SiteSettings;
