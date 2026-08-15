import React, { useRef, useEffect, useState } from 'react';

const RichTextEditor = ({ label, fieldName, values, onChange, required = false }) => {
  const [activeTab, setActiveTab] = useState('en');
  
  const valEn = values[`${fieldName}_en`] || '';
  const valTe = values[`${fieldName}_te`] || '';
  const isTeEmpty = !valTe.trim();

  const editorRefEn = useRef(null);
  const editorRefTe = useRef(null);

  // Sync state to DOM on initial render only
  useEffect(() => {
    if (editorRefEn.current && editorRefEn.current.innerHTML !== valEn) {
      editorRefEn.current.innerHTML = valEn;
    }
  }, [activeTab === 'en']);

  useEffect(() => {
    if (editorRefTe.current && editorRefTe.current.innerHTML !== valTe) {
      editorRefTe.current.innerHTML = valTe;
    }
  }, [activeTab === 'te']);

  const executeCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    triggerChange();
  };

  const triggerChange = () => {
    if (activeTab === 'en' && editorRefEn.current) {
      onChange(`${fieldName}_en`, editorRefEn.current.innerHTML);
    } else if (activeTab === 'te' && editorRefTe.current) {
      onChange(`${fieldName}_te`, editorRefTe.current.innerHTML);
    }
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

      <div className="rte-editor">
        <div className="rte-toolbar">
          <button type="button" className="rte-tool-btn" onClick={() => executeCommand('bold')}><b>B</b></button>
          <button type="button" className="rte-tool-btn" onClick={() => executeCommand('italic')}><i>I</i></button>
          <button type="button" className="rte-tool-btn" onClick={() => executeCommand('underline')}><u>U</u></button>
          <button type="button" className="rte-tool-btn" onClick={() => executeCommand('insertUnorderedList')}>• List</button>
          <button type="button" className="rte-tool-btn" onClick={() => executeCommand('formatBlock', '<h2>')}>H2</button>
          <button type="button" className="rte-tool-btn" onClick={() => executeCommand('formatBlock', '<h3>')}>H3</button>
          <button type="button" className="rte-tool-btn" onClick={() => executeCommand('formatBlock', '<p>')}>Para</button>
          <button type="button" className="rte-tool-btn" onClick={() => executeCommand('removeFormat')}>Clear</button>
        </div>

        {activeTab === 'en' ? (
          <div
            ref={editorRefEn}
            className="rte-content"
            contentEditable
            onBlur={triggerChange}
            onInput={triggerChange}
            style={{ minHeight: '250px', background: '#fff' }}
          />
        ) : (
          <div
            ref={editorRefTe}
            className="rte-content"
            contentEditable
            onBlur={triggerChange}
            onInput={triggerChange}
            placeholder="తెలుగు అనువాదం ఇక్కడ రాయండి..."
            style={{ minHeight: '250px', background: '#fff' }}
          />
        )}
      </div>
    </div>
  );
};

export default RichTextEditor;
