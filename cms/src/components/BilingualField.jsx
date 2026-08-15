import React, { useState } from 'react';

const BilingualField = ({ label, fieldName, values, onChange, required = false, type = 'text', isTextArea = false }) => {
  const [activeTab, setActiveTab] = useState('en');

  const valEn = values[`${fieldName}_en`] || '';
  const valTe = values[`${fieldName}_te`] || '';
  const isTeEmpty = !valTe.trim();

  const handleFieldChange = (lang, value) => {
    onChange(`${fieldName}_${lang}`, value);
  };

  return (
    <div className="form-group">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <label style={{ margin: 0 }}>
          {label} {required && activeTab === 'en' && <span style={{ color: '#ef4444' }}>*</span>}
        </label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'en' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('en')}
            style={{ padding: '2px 8px', fontSize: '0.75rem' }}
          >
            English
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'te' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('te')}
            style={{ padding: '2px 8px', fontSize: '0.75rem' }}
          >
            Telugu {isTeEmpty && <span className="tab-indicator" title="Translation not yet available"></span>}
          </button>
        </div>
      </div>

      {activeTab === 'en' ? (
        isTextArea ? (
          <textarea
            className="form-control"
            rows="4"
            value={valEn}
            onChange={(e) => handleFieldChange('en', e.target.value)}
            required={required}
          />
        ) : (
          <input
            type={type}
            className="form-control"
            value={valEn}
            onChange={(e) => handleFieldChange('en', e.target.value)}
            required={required}
          />
        )
      ) : (
        isTextArea ? (
          <textarea
            className="form-control"
            rows="4"
            value={valTe}
            onChange={(e) => handleFieldChange('te', e.target.value)}
            placeholder="తెలుగు అనువాదం ఇక్కడ రాయండి..."
          />
        ) : (
          <input
            type={type}
            className="form-control"
            value={valTe}
            onChange={(e) => handleFieldChange('te', e.target.value)}
            placeholder="తెలుగు అనువాదం ఇక్కడ రాయండి..."
          />
        )
      )}
    </div>
  );
};

export default BilingualField;
