import { Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { SideNav } from '../components/SideNav';

export function DashboardLayout() {
  const { me } = useAuth();
  const roles = me?.roles ?? [];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <SideNav roles={roles} />
      <main style={{ padding: 16, flex: 1 }}>
        <Outlet />
      </main>
    </div>
  );
}

