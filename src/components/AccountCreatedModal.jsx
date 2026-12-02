import React, { useState } from 'react';

export default function AccountCreatedModal({ code, onGoToDashboard }) {
  const [copied, setCopied] = useState(false);

  if (!code) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
      const input = document.createElement('input');
      input.value = code;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="account-created-title">
      <div className="modal-card modal-card--centered">
        <div className="celebration-badge">🎉</div>
        <h2 id="account-created-title">Account Created!</h2>
        <p className="modal-subtitle">Your Code:</p>

        <div className="code-showcase">
          <span className="code-showcase__value">{code}</span>
        </div>

        <p className="muted-text">
          Save this code safely.
          <br />
          You need it to access your records.
        </p>

        <div className="modal-actions modal-actions--stacked">
          <button type="button" className="btn btn--secondary" onClick={handleCopy}>
            {copied ? '✓ Code Copied!' : 'Copy Code'}
          </button>
          <button type="button" className="btn btn--primary" onClick={onGoToDashboard}>
            Go To Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
