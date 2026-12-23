export default function ProductCard({ product, onAdd, busy }) {
  return (
    <article className="card product">
      <h3>{product.name}</h3>
      <p className="price">${product.price.toFixed(2)}</p>
      <button className="primary" disabled={busy} onClick={() => onAdd(product)}>
        Add to cart
      </button>
    </article>
  );
}
