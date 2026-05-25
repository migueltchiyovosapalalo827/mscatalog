export type ProductCardModel = {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  categories: Array<{ id: number; name: string }>;
};

export function ProductCard({ product }: { product: ProductCardModel }) {
  const formatPrice = (value: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const primaryCategory = product.categories[0]?.name ?? '';
  const currency = formatPrice(product.price);
  const m = currency.match(/^R\$\s*(.*)$/i);
  const priceSymbol = 'Kz';
  const priceAmount = m?.[1] ?? currency;

  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: 12, overflow: 'hidden', boxShadow: '0 10px 20px rgba(0,0,0,0.06)', border: '1px solid rgba(229,229,229,0.6)' }}>
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          style={{
            width: '100%',
            height: 96,
            objectFit: 'cover',
            borderRadius: 10,
            background: '#f2f2f2',
          }}
        />
      ) : (
        <div style={{ width: '100%', height: 96, background: '#f2f2f2', borderRadius: 10 }} />
      )}

      <div style={{ marginTop: 10, fontWeight: 900, color: '#111827', fontSize: 14 }}>{product.name}</div>
      <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
        <div style={{ fontWeight: 900, color: 'rgba(31,41,55,0.35)', fontSize: 11 }}>{priceSymbol}</div>
        <div style={{ fontWeight: 900, color: 'var(--web-blue)', fontSize: 18, marginTop: 2 }}>{priceAmount}</div>
      </div>
      {primaryCategory && (
        <div
          style={{
            marginTop: 6,
            display: 'inline-flex',
            padding: '4px 10px',
            borderRadius: 999,
            background: '#f3f4f6',
            fontSize: 11,
            color: 'rgba(31, 41, 55, 0.65)',
            fontWeight: 900,
          }}
        >
          {primaryCategory}
        </div>
      )}
    </div>
  );
}

