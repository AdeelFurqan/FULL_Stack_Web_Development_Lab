import { useState } from 'react';
import ProductCard from './ProductCard';

export default function ProductGrid({ products, onAdd, busy }) {
  const [search, setSearch] = useState('');
  const shown = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <section>
      <div className="heading">
        <h2>Products</h2>
        <input placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {shown.length ? (
        <div className="grid">
          {shown.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={onAdd} busy={busy} />
          ))}
        </div>
      ) : (
        <p className="empty">No products found.</p>
      )}
    </section>
  );
}
