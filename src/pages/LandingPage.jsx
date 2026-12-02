import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AccountCreatedModal from '../components/AccountCreatedModal';

export default function LandingPage() {
  const navigate = useNavigate();
  const { registerNewUser, loginWithCode, activateAccount } = useAuth();

  const [showLoginForm, setShowLoginForm] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [creating, setCreating] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [error, setError] = useState('');
  const [createdPayload, setCreatedPayload] = useState(null);

  async function handleCreateUser() {
    setError('');
    setCreating(true);
    try {
      const res = await registerNewUser();
      setCreatedPayload(res);
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setCreating(false);
    }
  }

  function handleGoToDashboard() {
    if (!createdPayload) return;
    activateAccount(createdPayload.user, createdPayload.code);
    setCreatedPayload(null);
    navigate('/dashboard');
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!/^CG-[A-Z0-9]{6}$/.test(cleaned)) {
      setError('Please enter a valid access code (example: CG-7X92K4).');
      return;
    }

    setError('');
    setLoggingIn(true);
    try {
      await loginWithCode(cleaned);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Access code not found.');
    } finally {
      setLoggingIn(false);
    }
  }

  return (
    <div className="landing">
      <div className="landing-glow landing-glow--one" />
      <div className="landing-glow landing-glow--two" />

      <main className="landing-card">
        <div className="landing-badge">Online Sync • Persistent Storage • Zero Password</div>
        <h1 className="landing-title">DAILY PROGRESS TRACKER</h1>
        <p className="landing-subtitle">
          Track tasks, dynamic sub-options, monthly habit streaks, sleep, and mood from any device
          with a single private access code.
        </p>

        {error && <div className="alert-error">{error}</div>}

        <div className="landing-actions">
          <button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={handleCreateUser}
            disabled={creating || loggingIn}
          >
            {creating ? 'Creating Account...' : 'Create New User'}
          </button>

          <button
            type="button"
            className="btn btn--secondary btn--lg"
            onClick={() => {
              setShowLoginForm((prev) => !prev);
              setError('');
            }}
          >
            Login With Code
          </button>
        </div>

        {showLoginForm && (
          <form className="login-box" onSubmit={handleLoginSubmit}>
            <label className="field">
              <span>Enter your access code</span>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="CG-7X92K4"
                maxLength={9}
                autoFocus
                className="code-input"
              />
            </label>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={loggingIn}
            >
              {loggingIn ? 'Unlocking...' : 'Access Dashboard'}
            </button>
          </form>
        )}

        <div className="landing-features">
          <div className="mini-feature">
            <strong>Dynamic Sub-options</strong>
            <span>Study → DSA, Python, SQL, or any custom schedule</span>
          </div>
          <div className="mini-feature">
            <strong>Monthly Habit Grid</strong>
            <span>See every day of the month in one interactive matrix</span>
          </div>
          <div className="mini-feature">
            <strong>Sleep & Mood Logs</strong>
            <span>Correlate rest and energy with daily completion</span>
          </div>
        </div>
      </main>

      <AccountCreatedModal
        code={createdPayload?.code}
        onGoToDashboard={handleGoToDashboard}
      />
    </div>
  );
}
