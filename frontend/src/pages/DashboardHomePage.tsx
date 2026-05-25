import { useAuth } from '../auth/AuthProvider';

export function DashboardHomePage() {
  const { me } = useAuth();

  return (
    <div>
      <h2>Dashboard</h2>
      <div style={{ marginTop: 8 }}>
        Bem-vindo(a), <strong>{me?.name}</strong>
      </div>
      <div style={{ marginTop: 8, color: '#555' }}>
        Roles: {(me?.roles ?? []).join(', ')}
      </div>
    </div>
  );
}

