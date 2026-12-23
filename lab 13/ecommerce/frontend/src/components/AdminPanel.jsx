import { useState } from 'react';

export default function AdminPanel({ products, onCreate, onUpdate, onDelete, busy }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [editingId, setEditingId] = useState(null);

  const reset = () => {
    setName('');
    setPrice('');
    setEditingId(null);
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setName(p.name);
    setPrice(String(p.price));
  };

  const submit = async (e) => {
    e.preventDefault();
    const data = { name, price: Number(price) };
    const saved = editingId ? await onUpdate(editingId, data) : await onCreate(data);
    if (saved) reset();
  };

  return (
    <section>
      <div className="heading">
        <h2>Manage products</h2>
        <small>Demo admin mode</small>
      </div>
      <div className="two-col">
        <form className="card" onSubmit={submit}>
          <h3>{editingId ? 'Edit product' : 'Add a product'}</h3>
          <label>
            Name
            <input required value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Price ($)
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
          <button className="primary" disabled={busy}>
            {editingId ? 'Save changes' : 'Add product'}
          </button>
          {editingId && (
            <button type="button" className="link" onClick={reset}>
              Cancel
            </button>
          )}
        </form>

        <div className="card">
          <h3>Inventory ({products.length})</h3>
          {products.map((p) => (
            <div className="row" key={p.id}>
              <span>
                {p.name} · ${p.price.toFixed(2)}
              </span>
              <span>
                <button className="link" onClick={() => startEdit(p)}>
                  Edit
                </button>
                <button className="link danger" disabled={busy} onClick={() => onDelete(p.id)}>
                  Delete
                </button>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
