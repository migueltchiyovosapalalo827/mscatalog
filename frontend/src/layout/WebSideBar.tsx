import { Link, useLocation } from 'react-router-dom';
import { useMemo } from 'react';
import { useAuth } from '../auth/AuthProvider';

type NavKey = 'products' | 'categories' | 'users';

export function WebSideBar() {
  const { me } = useAuth();
  const roles = me?.roles ?? [];
  const location = useLocation();

  const active: NavKey | null = useMemo(() => {
    const p = location.pathname;
    if (p.startsWith('/dashboard/products')) return 'products';
    if (p.startsWith('/dashboard/categories')) return 'categories';
    if (p.startsWith('/dashboard/users')) return 'users';
    return null;
  }, [location.pathname]);

  const isAdmin = roles.includes('ADMIN');

  return (
    <aside className="web-sidebar">
      <Link
        to="/dashboard/products"
        className={`web-sidebar__link ${active === 'products' ? 'web-sidebar__link--active' : ''}`}
      >
        Meus Produtos
      </Link>
      <Link
        to="/dashboard/categories"
        className={`web-sidebar__link ${active === 'categories' ? 'web-sidebar__link--active' : ''}`}
      >
        Minhas Categorias
      </Link>
      {isAdmin && (
        <Link
          to="/dashboard/users"
          className={`web-sidebar__link ${active === 'users' ? 'web-sidebar__link--active' : ''}`}
        >
          Meus usuários
        </Link>
      )}
    </aside>
  );
}

