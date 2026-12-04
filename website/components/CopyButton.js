'use client';

import { useState } from 'react';

export default function CopyButton({ value, label = 'Copy' }) {
  const [feedback, setFeedback] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback('Copied!');
      window.setTimeout(() => setFeedback(''), 1800);
    } catch (error) {
      console.error('Unable to copy text:', error);
      setFeedback('Copy unavailable');
    }
  };

  return (
    <button type="button" className="copy-button" onClick={copy} aria-live="polite" title={feedback === 'Copy unavailable' ? 'Copy requires clipboard permission in a secure context.' : undefined}>
      {feedback || label}
    </button>
  );
}
