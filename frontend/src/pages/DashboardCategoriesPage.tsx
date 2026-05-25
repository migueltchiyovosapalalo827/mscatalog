import { useEffect, useState } from 'react';
import apiClient from '../api/apiClient';
import { CategoryFormModal } from '../components/CategoryFormModal';

export function DashboardCategoriesPage() {
  type CategoryModel = { id: number; name: string };

  const [categories, setCategories] = useState<CategoryModel[]>([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | undefined>(undefined);
  const [editingInitialName, setEditingInitialName] = useState<string | undefined>(undefined);

  const [serverError, setServerError] = useState<string | null>(null);

  const refresh = async () => {
    setServerError(null);
    try {
      const res = await apiClient.get('/api/categories');
      setCategories(res.data?.data ?? []);
    } catch (err: any) {
      setCategories([]);
      setServerError(err?.response?.data?.message ?? 'Falha ao carregar categorias.');
    }
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDelete = async (categoryId: number) => {
    setServerError(null);
    try {
      await apiClient.delete(`/api/categories/${categoryId}`);
      await refresh();
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Falha ao excluir categoria.');
    }
  };

  const openEdit = (c: CategoryModel) => {
    setEditingId(c.id);
    setEditingInitialName(c.name);
    setEditOpen(true);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ fontSize: 14, fontWeight: 900, color: '#374151' }}>Minhas Categorias</div>
        <button type="button" className="web-pill-btn web-pill-btn--primary" onClick={() => setCreateOpen(true)}>
          ADICIONAR
        </button>
      </div>

      {serverError && <div style={{ color: '#b00020', marginBottom: 12 }}>{serverError}</div>}

      <div className="web-list" style={{ gap: 12 }}>
        {categories.map((c) => (
          <div key={c.id} className="web-card" style={{ padding: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ fontWeight: 900, color: '#111827' }}>{c.name}</div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                className="web-pill-btn web-pill-btn--outline-blue"
                onClick={() => openEdit(c)}
              >
                EDITAR
              </button>
              <button
                type="button"
                className="web-pill-btn web-pill-btn--outline-red"
                onClick={() => void onDelete(c.id)}
              >
                EXCLUIR
              </button>
            </div>
          </div>
        ))}

        {categories.length === 0 && !serverError && <div style={{ padding: 18, color: '#6b7280' }}>Nenhuma categoria.</div>}
      </div>

      <CategoryFormModal
        open={createOpen}
        mode="create"
        onClose={() => setCreateOpen(false)}
        onSuccess={() => {
          setCreateOpen(false);
          void refresh();
        }}
      />

      <CategoryFormModal
        open={editOpen}
        mode="edit"
        categoryId={editingId}
        initialName={editingInitialName}
        onClose={() => setEditOpen(false)}
        onSuccess={() => {
          setEditOpen(false);
          setEditingId(undefined);
          setEditingInitialName(undefined);
          void refresh();
        }}
      />
    </div>
  );
}

