import { useEffect, useMemo, useState } from 'react';
import apiClient from '../api/apiClient';
import { CatalogToolbar } from '../components/CatalogToolbar';
import type { CatalogCategoryOption } from '../components/CatalogToolbar';
import { ProductCard } from '../components/ProductCard';
import type { ProductCardModel } from '../components/ProductCard';

type Meta = {
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

export function CatalogPublicPage() {
  const pageSize = 12;

  const [categories, setCategories] = useState<CatalogCategoryOption[]>([]);
  const [products, setProducts] = useState<ProductCardModel[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sort, setSort] = useState('');

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get('/api/categories')
      .then((res) => setCategories(res.data?.data ?? []))
      .catch(() => setCategories([]));
  }, []);

  const params = useMemo(() => {
    const p: Record<string, any> = { page, pageSize };
    if (search) p.search = search;
    if (categoryId) p.categoryId = categoryId;
    if (sort) p.sort = sort;
    return p;
  }, [categoryId, page, pageSize, search, sort]);

  useEffect(() => {
    setError(null);

    apiClient
      .get('/api/products', { params })
      .then((res) => {
        setProducts(res.data?.data ?? []);
        setMeta(res.data?.meta ?? null);
      })
      .catch((err) => {
        setProducts([]);
        setMeta(null);
        setError(err?.response?.data?.message ?? 'Falha ao carregar catálogo.');
      });
  }, [params]);

  const onApplySearch = () => {
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <div>
      <div style={{ maxWidth: 1126, margin: '0 auto', width: '100%' }}>
        <h2 style={{ textAlign: 'left', margin: '6px 0 8px', fontSize: 18, fontWeight: 900 }}>
          Catálogo de produtos
        </h2>

        <div id="catalog-toolbar">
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
            onClearFilters={() => {
              setSearchInput('');
              setSearch('');
              setCategoryId('');
              setSort('');
              setPage(1);
            }}
            showSort={false}
          />
        </div>

        {error && <div style={{ color: '#b00020', marginBottom: 12 }}>{error}</div>}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: 18,
          }}
        >
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18, gap: 12, alignItems: 'center' }}>
          <button
            type="button"
            className="web-pill-btn web-pill-btn--outline-gray"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Anterior
          </button>
          <div style={{ color: '#6b7280', fontWeight: 900, fontSize: 12 }}>
            Página {meta?.page ?? page} de {meta?.pageCount ?? 1}
          </div>
          <button
            type="button"
            className="web-pill-btn web-pill-btn--outline-gray"
            disabled={meta ? page >= meta.pageCount : true}
            onClick={() => setPage((p) => p + 1)}
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}

