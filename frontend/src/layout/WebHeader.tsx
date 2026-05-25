import { useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';

export function WebHeader() {
  const { me, token, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const roles = me?.roles ?? [];

  const activeKey = useMemo<'HOME' | 'CATALOGO' | 'ADMIN'>(() => {
    const p = location.pathname;
    if (p.startsWith('/dashboard')) return 'ADMIN';
    if (p === '/') return 'CATALOGO';
    return 'HOME';
  }, [location.pathname]);

  const onLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="web-header">
      <div className="web-header__brand">Loja Popular</div>

      <nav className="web-header__nav">
        <Link
          to="/"
          className={activeKey === 'HOME' ? 'web-header__nav-link--active' : undefined}
          aria-current={activeKey === 'HOME' ? 'page' : undefined}
        >
          HOME
        </Link>
        <Link
          to="/"
          className={activeKey === 'CATALOGO' ? 'web-header__nav-link--active' : undefined}
          aria-current={activeKey === 'CATALOGO' ? 'page' : undefined}
        >
          CATÁLOGO
        </Link>
        {roles.includes('ADMIN') && (
          <Link
            to="/dashboard"
            className={activeKey === 'ADMIN' ? 'web-header__nav-link--active' : undefined}
            aria-current={activeKey === 'ADMIN' ? 'page' : undefined}
          >
            ADMIN
          </Link>
        )}
      </nav>

      <div className="web-header__right">
        {token ? (
          <>
            <span style={{ fontSize: 12, fontWeight: 700 }}>{me?.email}</span>
            <button className="web-header__logout" type="button" onClick={onLogout}>
              LOGOUT
            </button>
          </>
        ) : (
          <Link to="/login">LOGIN</Link>
        )}
      </div>
    </header>
  );
}

