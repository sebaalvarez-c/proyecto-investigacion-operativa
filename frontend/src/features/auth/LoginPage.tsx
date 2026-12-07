import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import './login.css';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulated async delay for realism
    setTimeout(() => {
      const ok = login(email, password);
      setLoading(false);
      if (ok) {
        navigate('/panel', { replace: true });
      } else {
        setError('Credenciales incorrectas. Intentá de nuevo.');
        setShake(true);
        setTimeout(() => setShake(false), 600);
      }
    }, 700);
  }

  return (
    <div className="login-bg">
      {/* Animated background blobs */}
      <div className="login-blob login-blob-1" />
      <div className="login-blob login-blob-2" />
      <div className="login-blob login-blob-3" />

      <div className={`login-card${shake ? ' login-shake' : ''}`}>
        {/* Logo */}
        <div className="login-logo-wrap">
          <div className="login-logo-pulse" />
          <div className="login-logo-icon">✚</div>
        </div>

        <h1 className="login-title">EmergIA</h1>
        <p className="login-subtitle">Panel de Control · Acceso restringido</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              placeholder="admin@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            className="login-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <span className="login-spinner" />
            ) : (
              'Ingresar al sistema'
            )}
          </button>
        </form>

        <p className="login-footer">
          Simulación académica · Investigación Operativa · Santa Cruz, Bolivia
        </p>
      </div>
    </div>
  );
}
