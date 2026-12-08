import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError('Full name is required to register.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password, phone: phone.trim() };

      const response = await apiClient.post(endpoint, payload);
      const { token: jwtToken, customer: customerData } = response.data;

      login(customerData, jwtToken);
      navigate(customerData?.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Authentication failed. Please check your credentials and try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (token) {
    return (
      <section className="card auth-card">
        <h1>Welcome back, {customer?.name}</h1>
        <p className="page-subtitle">
          Signed in as <strong>{customer?.email}</strong> ({role}).
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <Link to="/book" className="btn btn-primary">
            Book a Parcel
          </Link>
          <Link to="/my-parcels" className="btn btn-secondary">
            View My Parcels
          </Link>
          {role === 'agent' && (
            <Link to="/agent" className="btn btn-secondary">
              Open Agent Panel
            </Link>
          )}
          <button type="button" className="btn btn-danger" onClick={logout}>
            Sign Out
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="card auth-card">
      <h1>{mode === 'login' ? 'Sign in to SwiftParcel' : 'Create an account'}</h1>
      <p className="page-subtitle" style={{ marginBottom: '1.25rem' }}>
        Book courier shipments and track live delivery status.
      </p>

      <div className="mode-switch" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={`mode-tab ${mode === 'login' ? 'mode-tab-active' : ''}`}
          onClick={() => {
            setMode('login');
            setError('');
          }}
        >
          Login
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={`mode-tab ${mode === 'register' ? 'mode-tab-active' : ''}`}
          onClick={() => {
            setMode('register');
            setError('');
          }}
        >
          Register
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {mode === 'register' && (
          <div className="form-group">
            <label htmlFor="auth-name">Full name</label>
            <input
              id="auth-name"
              name="name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            name="email"
            type="email"
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
        </div>

        {mode === 'register' && (
          <div className="form-group">
            <label htmlFor="auth-phone">Phone number</label>
            <input
              id="auth-phone"
              name="phone"
              type="tel"
              className="form-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              inputMode="tel"
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="auth-password">Password</label>
          <span id="auth-pwd-hint" className="form-hint">
            Minimum 6 characters.
          </span>
          <div className="password-wrapper">
            <input
              id="auth-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              aria-describedby="auth-pwd-hint"
              minLength={6}
              required
            />
            <button
              type="button"
              className="password-toggle"
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button type="submit" className="btn btn-primary full-width" disabled={submitting}>
          {submitting
            ? 'Please wait…'
            : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
        </button>
      </form>
    </section>
  );
}
