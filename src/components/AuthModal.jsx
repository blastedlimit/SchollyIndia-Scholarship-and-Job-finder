import React, { useEffect, useState } from 'react';

const HEADINGS = {
  signup: ['Create your free account', 'Unlock every active scholarship & vacancy, save deadlines, and keep your applications organized.'],
  login: ['Welcome back', 'Sign in to access your live tracker.'],
  forgot: ['Reset your password', 'We’ll email you a secure, one-time reset link.'],
  reset: ['Choose a new password', 'Create a new password for your account.']
};

export default function AuthModal({ open, mode, setMode, resetToken, onClose, onAuthSuccess, onClearResetToken }) {
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setStatus('');
  }, [mode, open]);

  if (!open) return null;

  const [heading, intro] = HEADINGS[mode] || HEADINGS.signup;

  async function handleSubmit(event, submitMode) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (submitMode === 'reset') {
      if (fields.password !== fields.confirmPassword) {
        setStatus('The passwords do not match.');
        return;
      }
      fields.token = resetToken;
      delete fields.confirmPassword;
    }

    setSubmitting(true);
    setStatus('Please wait…');
    try {
      const endpoint = { register: 'register', login: 'login', forgot: 'forgot-password', reset: 'reset-password' }[submitMode];
      const response = await fetch(`/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not complete your request.');

      if (submitMode === 'forgot') {
        setStatus(result.message);
        form.reset();
        return;
      }
      if (submitMode === 'reset') {
        onClearResetToken();
        window.history.replaceState({}, document.title, window.location.pathname);
        setMode('login');
        setStatus(result.message);
        form.reset();
        return;
      }

      onAuthSuccess(result.user);
    } catch (error) {
      setStatus(
        error instanceof TypeError && error.message === 'Failed to fetch'
          ? 'Cannot reach the signup service. Open Scholly India at http://localhost:3000.'
          : error.message
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="auth-modal"
      id="auth-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-heading"
      onClick={e => {
        if (e.target.id === 'auth-modal') onClose();
      }}
    >
      <div className="auth-card">
        <button className="auth-close" id="auth-close" type="button" aria-label="Close" onClick={onClose}>
          &times;
        </button>
        <div className="auth-mark">🎓</div>
        <h2 id="auth-heading">{heading}</h2>
        <p className="auth-intro">{intro}</p>

        {mode === 'signup' && (
          <form id="signup-form" className="auth-form" onSubmit={e => handleSubmit(e, 'register')}>
            <label htmlFor="signup-name">Your name</label>
            <input id="signup-name" name="name" autoComplete="name" minLength={2} maxLength={80} required placeholder="e.g. Asha Sharma" />
            <label htmlFor="signup-email">Email address</label>
            <input id="signup-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
            <label htmlFor="signup-password">Password</label>
            <input id="signup-password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required placeholder="At least 8 characters" />
            <button className="auth-submit" type="submit" disabled={submitting}>Create free account</button>
          </form>
        )}

        {mode === 'login' && (
          <form id="login-form" className="auth-form" onSubmit={e => handleSubmit(e, 'login')}>
            <label htmlFor="login-email">Email address</label>
            <input id="login-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
            <label htmlFor="login-password">Password</label>
            <input id="login-password" name="password" type="password" autoComplete="current-password" required />
            <button className="auth-submit" type="submit" disabled={submitting}>Sign in</button>
            <button className="auth-text-link" type="button" onClick={() => setMode('forgot')}>Forgot password?</button>
          </form>
        )}

        {mode === 'forgot' && (
          <form id="forgot-form" className="auth-form" onSubmit={e => handleSubmit(e, 'forgot')}>
            <label htmlFor="forgot-email">Email address</label>
            <input id="forgot-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
            <button className="auth-submit" type="submit" disabled={submitting}>Send reset link</button>
            <button className="auth-text-link" type="button" onClick={() => setMode('login')}>Back to sign in</button>
          </form>
        )}

        {mode === 'reset' && (
          <form id="reset-form" className="auth-form" onSubmit={e => handleSubmit(e, 'reset')}>
            <label htmlFor="reset-password">New password</label>
            <input id="reset-password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required placeholder="At least 8 characters" />
            <label htmlFor="reset-confirm-password">Confirm new password</label>
            <input id="reset-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />
            <button className="auth-submit" type="submit" disabled={submitting}>Update password</button>
          </form>
        )}

        <p className="auth-status" id="auth-status" role="status" aria-live="polite">{status}</p>

        {mode === 'signup' && (
          <p className="auth-switch" id="auth-switch">
            Already have an account? <button type="button" onClick={() => setMode('login')}>Sign in</button>
          </p>
        )}
        {mode === 'login' && (
          <p className="auth-switch" id="auth-switch">
            New to Scholly India? <button type="button" onClick={() => setMode('signup')}>Create an account</button>
          </p>
        )}

        <p className="auth-privacy">Your password is securely hashed before it is stored. We never ask for scholarship application documents here.</p>
      </div>
    </div>
  );
}
