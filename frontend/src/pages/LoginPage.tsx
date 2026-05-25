import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/apiClient';
import { useAuth } from '../auth/AuthProvider';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, token } = useAuth();

  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin12345');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.post('/api/auth/login', { email, password });
      login(res.data.accessToken, res.data.me);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      const message = err?.response?.data?.message ?? 'Falha ao fazer login.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) navigate('/dashboard', { replace: true });
  }, [navigate, token]);

  return (
    <div className="login-page">
      <div className="login-card">
        <h2 className="login-title">Login</h2>

        <form className="login-form" onSubmit={onSubmit}>
          <label className="login-field">
            <div className="login-label">Email</div>
            <input
              className="web-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
            />
          </label>

          <label className="login-field">
            <div className="login-label">Senha</div>
            <input
              className="web-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
            />
          </label>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" disabled={loading} className="login-button web-pill-btn web-pill-btn--outline-gray">
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}

