import { useState } from 'react';

const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

export default function ReviewsPanel({ reviews, products, onSubmit, busy }) {
  const [productId, setProductId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const nameOf = (id) => products.find((p) => p.id === id)?.name ?? `Product #${id}`;

  const submit = async (e) => {
    e.preventDefault();
    const saved = await onSubmit({ productId: Number(productId || products[0]?.id), rating, comment });
    if (saved) {
      setComment('');
      setRating(5);
    }
  };

  return (
    <section>
      <div className="heading">
        <h2>Reviews</h2>
      </div>
      <div className="two-col">
        <form className="card" onSubmit={submit}>
          <h3>Leave a review</h3>
          <label>
            Product
            <select value={productId} onChange={(e) => setProductId(e.target.value)}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Rating
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {stars(n)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Comment
            <textarea rows="3" required value={comment} onChange={(e) => setComment(e.target.value)} />
          </label>
          <button className="primary" disabled={busy || !products.length}>
            Submit review
          </button>
        </form>

        <div>
          {reviews.length === 0 && <p className="empty">No reviews yet.</p>}
          {reviews.map((r) => (
            <article className="card" key={r.id}>
              <span className="stars">{stars(r.rating)}</span>
              <p>{r.comment}</p>
              <small>
                {nameOf(r.productId)} · {new Date(r.createdAt).toLocaleDateString()}
              </small>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
