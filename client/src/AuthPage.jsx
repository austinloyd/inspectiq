import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await auth.register(name, email, password);
        setNotice('If your account can be created, sign in with these details.');
        setMode('login');
      } else {
        await auth.signIn(email, password);
        navigate(location.state?.from?.pathname || '/', { replace: true });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="auth-brand" to="/" aria-label="InspectIQ home"><span className="brand-mark">IQ</span> Inspect<span className="brand-accent">IQ</span></Link>
      <section className="auth-card" aria-labelledby="auth-title">
        <span className="eyebrow">PCB quality operations</span>
        <h1 id="auth-title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>{mode === 'login' ? 'Sign in to continue to your workspace.' : 'Create an inspector account to get started.'}</p>
        {error && <div className="form-message error-message" role="alert">{error}</div>}
        {notice && <div className="form-message success-message" role="status">{notice}</div>}
        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="field-label">Full name
              <input autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
            </label>
          )}
          <label className="field-label">Work email
            <input type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="field-label">Password
            <input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Loading...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <p className="auth-switch">
          {mode === 'login' ? 'New to InspectIQ? ' : 'Already have an account? '}
          <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Create an account' : 'Sign in'}
          </button>
        </p>
      </section>
    </main>
  );
}
