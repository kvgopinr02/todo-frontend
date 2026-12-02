import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Toast() {
  const { toast, clearToast } = useAuth();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      clearToast();
    }, 3200);
    return () => clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div className={`toast toast--${toast.type || 'info'}`} role="status" aria-live="polite">
      <span>{toast.message}</span>
      <button type="button" className="toast-close" onClick={clearToast} aria-label="Close notification">
        ×
      </button>
    </div>
  );
}
