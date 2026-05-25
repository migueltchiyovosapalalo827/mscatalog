import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import { UserFormModal } from './UserFormModal';

type UserRow = {
  id: number;
  name: string;
  email: string;
  roles: string[];
};

export function UsersTable() {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<UserRow | null>(null);

  const refresh = async () => {
    setLoading(true);
    setServerError(null);
    try {
      const res = await apiClient.get('/api/users');
      setUsers(res.data?.data ?? []);
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Falha ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const onDelete = async (id: number) => {
    await apiClient.delete(`/api/users/${id}`);
    await refresh();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button
          className="web-pill-btn web-pill-btn--primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          ADICIONAR
        </button>
      </div>

      {serverError && <div style={{ color: '#b00020', marginBottom: 12 }}>{serverError}</div>}

      <div style={{ overflowX: 'auto' }}>
        <div className="user-admin-table-wrap">
          <table className="user-admin-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Role</th>
                <th style={{ textAlign: 'right' }}>Ação</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const primaryRole = (u.roles ?? [])[0] ?? '';
                return (
                  <tr key={u.id}>
                    <td className="user-admin-cell user-admin-cell--name">{u.name}</td>
                    <td className="user-admin-cell user-admin-cell--email">{u.email}</td>
                    <td className="user-admin-cell user-admin-cell--role">
                      {primaryRole ? <span className="user-admin-role-pill">{primaryRole}</span> : '—'}
                    </td>
                    <td className="user-admin-cell user-admin-cell--actions">
                      <div className="user-admin-table__actions">
                        <button
                          type="button"
                          className="web-pill-btn web-pill-btn--outline-gray"
                          onClick={() => {
                            setEditing(u);
                            setModalOpen(true);
                          }}
                        >
                          EDITAR
                        </button>
                        <button
                          type="button"
                          className="web-pill-btn web-pill-btn--outline-red"
                          onClick={async () => {
                            // eslint-disable-next-line no-alert
                            if (!window.confirm('Excluir este usuário?')) return;
                            await onDelete(u.id);
                          }}
                          disabled={loading}
                        >
                          EXCLUIR
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && !serverError && (
                <tr>
                  <td colSpan={4} className="user-admin-table__empty">
                    Nenhum usuário.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <UserFormModal
        open={modalOpen}
        mode={editing ? 'edit' : 'create'}
        userId={editing?.id}
        initialValues={editing ? { name: editing.name, email: editing.email, roles: editing.roles } : undefined}
        onClose={() => setModalOpen(false)}
        onSuccess={() => refresh()}
      />
    </div>
  );
}

