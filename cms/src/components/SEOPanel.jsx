import React from 'react';

const SEOPanel = ({ values, onChange }) => {
  const seoTitle = values.seo_title || '';
  const seoDescription = values.seo_description || '';
  const ogImage = values.og_image || '';
  const canonicalOverride = values.canonical_override || '';

  const descLength = seoDescription.length;
  const isDescIdeal = descLength >= 120 && descLength <= 160;

  return (
    <div className="panel-card" style={{ marginTop: '1.5rem' }}>
      <div className="panel-title">SEO & Social Metadata</div>
      
      <div className="form-group">
        <label>SEO Title Tag Override</label>
        <input
          type="text"
          className="form-control"
          value={seoTitle}
          onChange={(e) => onChange('seo_title', e.target.value)}
          placeholder="Leave blank to use default page title"
        />
      </div>

      <div className="form-group">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <label>Meta Description</label>
          <span style={{ fontSize: '0.8rem', color: isDescIdeal ? '#065f46' : '#991b1b', fontWeight: 600 }}>
            {descLength} / 160 chars {isDescIdeal ? '(Ideal)' : '(Should be 120-160 chars)'}
          </span>
        </div>
        <textarea
          className="form-control"
          rows="3"
          value={seoDescription}
          onChange={(e) => onChange('seo_description', e.target.value)}
          placeholder="Add a summary of the page for search engine results..."
          required
        />
      </div>

      <div className="form-group">
        <label>OG Image URL</label>
        <input
          type="text"
          className="form-control"
          value={ogImage}
          onChange={(e) => onChange('og_image', e.target.value)}
          placeholder="/uploads/... (leave blank for department default)"
        />
      </div>

      {canonicalOverride !== undefined && (
        <div className="form-group">
          <label>Canonical URL Override</label>
          <input
            type="text"
            className="form-control"
            value={canonicalOverride}
            onChange={(e) => onChange('canonical_override', e.target.value)}
            placeholder="e.g. https://other-site.com/target-page (rarely needed)"
          />
        </div>
      )}

      <div style={{ marginTop: '1.5rem' }}>
        <label style={{ fontWeight: 600, fontSize: '0.85rem' }}>Google SERP Preview</label>
        <div className="serp-preview">
          <span className="serp-title">{seoTitle || values.title_en || 'Page Title Override'}</span>
          <div className="serp-url">https://fisheries.ap.gov.in/{values.slug || 'page-slug'}</div>
          <div className="serp-desc">
            {seoDescription || 'Provide a meta description in the field above to see the search result preview snippet here...'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SEOPanel;
