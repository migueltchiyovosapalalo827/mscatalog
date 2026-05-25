import { Link } from 'react-router-dom';

export function SideNav({ roles }: { roles: string[] }) {
  const operator = roles.includes('OPERATOR');
  const admin = roles.includes('ADMIN');

  return (
    <nav style={{ padding: 16, minWidth: 220, borderRight: '1px solid #e5e5e5' }}>
      <div style={{ fontWeight: 700, marginBottom: 12 }}>Menu</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {(operator || admin) && (
          <>
            <Link to="/dashboard/categories">Categorias</Link>
            <Link to="/dashboard/products">Produtos</Link>
          </>
        )}
        {admin && <Link to="/dashboard/users">Usuários</Link>}
      </div>
    </nav>
  );
}

