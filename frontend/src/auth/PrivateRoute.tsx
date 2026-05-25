import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthProvider';

export function PrivateRoute({ requiredRoles }: { requiredRoles?: string[] }) {
  const { token, me, loading } = useAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return <div>Carregando...</div>;
  }

  if (requiredRoles && requiredRoles.length > 0) {
    const roles = me?.roles ?? [];
    const allowed = requiredRoles.some((r) => roles.includes(r));
    if (!allowed) return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

