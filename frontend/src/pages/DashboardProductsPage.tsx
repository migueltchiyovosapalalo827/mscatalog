import { useEffect, useMemo, useState } from 'react';
import apiClient from '../api/apiClient';
import { CatalogToolbar } from '../components/CatalogToolbar';
import { ProductFormModal } from '../components/ProductFormModal';
import type { CatalogCategoryOption } from '../components/CatalogToolbar';
import type { ProductCardModel } from '../components/ProductCard';

export function DashboardProductsPage() {
  const pageSize = 50;

  const [categories, setCategories] = useState<CatalogCategoryOption[]>([]);
  const [products, setProducts] = useState<ProductCardModel[]>([]);
  const [page, setPage] = useState(1);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('');

  const [serverError, setServerError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | undefined>(undefined);
  const [editingInitialValues, setEditingInitialValues] = useState<{
    name?: string;
    description?: string;
    price?: number | string;
    categoryIds?: number[];
    imageUrl?: string | null;
  } | null>(null);

  const params = useMemo(() => {
    const p: Record<string, any> = { page, pageSize };
    if (search) p.search = search;
    if (categoryId) p.categoryId = categoryId;
    if (sort) p.sort = sort;
    return p;
  }, [page, pageSize, search, categoryId, sort]);

  const formatPrice = (value: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const splitCurrency = (currency: string) => {
    // pt-BR currency looks like "Kz 1.250,00"
    const m = currency.match(/^Kz\s*(.*)$/i);
    return { symbol: 'Kz', amount: m?.[1] ?? currency };
  };

  const refresh = async () => {
    setServerError(null);
    try {
      const res = await apiClient.get('/api/products', { params });
      setProducts(res.data?.data ?? []);
    } catch (err: any) {
      setProducts([]);
      setServerError(err?.response?.data?.message ?? 'Falha ao carregar produtos.');
    }
  };

  useEffect(() => {
    apiClient
      .get('/api/categories')
      .then((res) => setCategories(res.data?.data ?? []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const onApplySearch = () => {
    setPage(1);
    setSearch(searchInput.trim());
  };

  const onClearFilters = () => {
    setSearchInput('');
    setSearch('');
    setCategoryId('');
    setSort('');
    setPage(1);
  };

  const openEdit = (p: ProductCardModel) => {
    setServerError(null);
    setEditingProductId(p.id);
    setEditingInitialValues({
      name: p.name,
      description: p.description,
      price: p.price,
      categoryIds: p.categories.map((c) => c.id),
      imageUrl: p.imageUrl,
    });
    setEditOpen(true);
  };

  const onDelete = async (productId: number) => {
    setServerError(null);
    try {
      await apiClient.delete(`/api/products/${productId}`);
      await refresh();
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Falha ao excluir produto.');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button type="button" className="web-pill-btn web-pill-btn--primary" onClick={() => setCreateOpen(true)}>
          ADICIONAR
        </button>
      </div>

      <CatalogToolbar
        categories={categories}
        search={searchInput}
        categoryId={categoryId}
        sort={sort}
        onSearchChange={(next) => setSearchInput(next)}
        onCategoryChange={(next) => {
          setCategoryId(next);
          setPage(1);
        }}
        onSortChange={(next) => {
          setSort(next);
          setPage(1);
        }}
        onApplySearch={onApplySearch}
        onClearFilters={onClearFilters}
        showSort={false}
      />

      {serverError && <div style={{ color: '#b00020', marginBottom: 12 }}>{serverError}</div>}

      <div className="product-admin-list">
        {products.map((p) => (
          <div key={p.id} className="product-admin-row">
            <div className="product-admin-row__left">
              {p.imageUrl ? (
                <img src={p.imageUrl} alt={p.name} className="product-admin-row__thumb" />
              ) : (
                <div className="product-admin-row__thumb" />
              )}

              <div className="product-admin-row__text">
                <div className="product-admin-row__name">{p.name}</div>
                {(() => {
                  const c = formatPrice(p.price);
                  const split = splitCurrency(c);
                  return (
                    <div className="product-admin-row__price">
                      <div className="product-admin-row__priceSmall">{split.symbol}</div>
                      <div className="product-admin-row__priceBig">{split.amount}</div>
                    </div>
                  );
                })()}
                {p.categories?.[0]?.name && (
                  <div className="product-admin-row__category-pill">{p.categories[0].name}</div>
                )}
              </div>
            </div>

            <div className="product-admin-row__actions">
              <button type="button" className="web-pill-btn web-pill-btn--outline-gray" onClick={() => openEdit(p)}>
                EDITAR
              </button>
              <button type="button" className="web-pill-btn web-pill-btn--outline-red" onClick={() => void onDelete(p.id)}>
                EXCLUIR
              </button>
            </div>
          </div>
        ))}

        {products.length === 0 && !serverError && (
          <div style={{ padding: 18, color: '#6b7280' }}>Nenhum produto encontrado.</div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 18, gap: 12 }}>
        <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
          Anterior
        </button>
        <div style={{ color: '#555' }}>Página {page}</div>
        <button onClick={() => setPage((p) => p + 1)}>Próxima</button>
      </div>

      <ProductFormModal
        open={createOpen}
        mode="create"
        onClose={() => setCreateOpen(false)}
        onSuccess={() => {
          setCreateOpen(false);
          void refresh();
        }}
      />

      {editingInitialValues && (
        <ProductFormModal
          open={editOpen}
          mode="edit"
          productId={editingProductId}
          initialValues={editingInitialValues}
          onClose={() => setEditOpen(false)}
          onSuccess={() => {
            setEditOpen(false);
            setEditingProductId(undefined);
            setEditingInitialValues(null);
            void refresh();
          }}
        />
      )}
    </div>
  );
}

