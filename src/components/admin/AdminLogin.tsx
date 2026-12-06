import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login, setToken } from '../../lib/api';
import { AdminLayout } from './AdminLayout';
import styles from './admin.module.css';

export function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await login(username.trim(), password);
      setToken(res.token);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
      setSubmitting(false);
    }
  }

  return (
    <AdminLayout
      title="Sign in"
      actions={
        <Link to="/" className={styles.textLink}>
          Back to site
        </Link>
      }
    >
      <div className={styles.loginColumn}>
        <h1 className={styles.h1}>Admin sign in</h1>
        <p className={styles.subtle}>Restricted area · Numen Analytics</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="admin-username" className={styles.label}>
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              className={styles.input}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="admin-password" className={styles.label}>
              Password
            </label>
            <div className={styles.passwordWrap}>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className={styles.input}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-describedby={error ? 'admin-login-error' : undefined}
                required
              />
              <button
                type="button"
                className={styles.reveal}
                onClick={() => setShowPassword((shown) => !shown)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && (
            <p id="admin-login-error" className={styles.error} role="alert">
              {error}
            </p>
          )}

          <button type="submit" className={styles.primary} disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className={styles.note}>Encrypted session · verified server-side</p>
      </div>
    </AdminLayout>
  );
}
