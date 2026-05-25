export type CatalogCategoryOption = { id: number; name: string };

export function CatalogToolbar({
  categories,
  search,
  categoryId,
  sort,
  onSearchChange,
  onCategoryChange,
  onSortChange,
  onApplySearch,
  onClearFilters,
  showSort = false,
}: {
  categories: CatalogCategoryOption[];
  search: string;
  categoryId: string;
  sort: string;
  onSearchChange: (next: string) => void;
  onCategoryChange: (next: string) => void;
  onSortChange: (next: string) => void;
  onApplySearch: () => void;
  onClearFilters?: () => void;
  showSort?: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onApplySearch();
      }}
      className="catalog-toolbar"
    >
      <div className="catalog-toolbar__field">
        <input
          className="web-input"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Pesquisar Produto"
        />
      </div>

      <div className="catalog-toolbar__field">
        <select
          className="web-input"
          value={categoryId}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">Categorias...</option>
          {categories.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {showSort && (
        <div className="catalog-toolbar__field">
          <select className="web-input" value={sort} onChange={(e) => onSortChange(e.target.value)}>
            <option value="">Ordenacao...</option>
            <option value="priceAsc">Preco (asc)</option>
            <option value="priceDesc">Preco (desc)</option>
            <option value="nameAsc">Nome (asc)</option>
          </select>
        </div>
      )}

      <div className="catalog-toolbar__actions">
        {onClearFilters && (
          <button type="button" className="catalog-toolbar__clear" onClick={onClearFilters}>
            LIMPAR FILTRO
          </button>
        )}
      </div>
    </form>
  );
}

