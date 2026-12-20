import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import ProductGrid from './components/ProductGrid';
import CartPanel from './components/CartPanel';
import OrdersPanel from './components/OrdersPanel';
import ReviewsPanel from './components/ReviewsPanel';
import AdminPanel from './components/AdminPanel';
import { api, asAdmin } from './services/api';

export default function App() {
  const [tab, setTab] = useState('shop');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'error' | 'success', text }

  // Load everything from the API.
  const loadData = async () => {
    const [p, c, o, r] = await Promise.all([
      api.get('/products'),
      api.get('/cart'),
      api.get('/orders'),
      api.get('/reviews'),
    ]);
    setProducts(p);
    setCart(c);
    setOrders(o);
    setReviews(r);
  };

  useEffect(() => {
    loadData()
      .catch((err) =>
        setMessage({ type: 'error', text: `${err.message}. Is the NestJS API running and connected to PostgreSQL?` }),
      )
      .finally(() => setLoading(false));
  }, []);

  // Every change goes through here: call the API, reload the data, show a message.
  // Returns true on success so forms know when to clear themselves.
  const run = async (action, successText) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
      await loadData();
      setMessage({ type: 'success', text: successText });
      return true;
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const actions = {
    addToCart: (p) => run(() => api.post('/cart', { productId: p.id, quantity: 1 }), `${p.name} added to cart.`),
    removeFromCart: (id) => run(() => api.delete(`/cart/${id}`), 'Item removed.'),
    checkout: () => run(() => api.post('/orders', { customer: 'Demo Customer' }), 'Order placed.'),
    addReview: (data) => run(() => api.post('/reviews', data), 'Review added.'),
    createProduct: (data) => run(() => api.post('/products', data, asAdmin), 'Product created.'),
    updateProduct: (id, data) => run(() => api.put(`/products/${id}`, data, asAdmin), 'Product updated.'),
    deleteProduct: (id) =>
      window.confirm('Delete this product?')
        ? run(() => api.delete(`/products/${id}`, asAdmin), 'Product deleted.')
        : false,
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <Navbar tab={tab} setTab={setTab} cartCount={cartCount} />
      <main>
        {message && (
          <div className={`message ${message.type}`}>
            <span>{message.text}</span>
            <button onClick={() => setMessage(null)}>×</button>
          </div>
        )}

        {loading ? (
          <p className="empty">Loading…</p>
        ) : (
          <>
            {tab === 'shop' && <ProductGrid products={products} onAdd={actions.addToCart} busy={busy} />}
            {tab === 'cart' && (
              <CartPanel cart={cart} onRemove={actions.removeFromCart} onCheckout={actions.checkout} busy={busy} />
            )}
            {tab === 'orders' && <OrdersPanel orders={orders} />}
            {tab === 'reviews' && (
              <ReviewsPanel reviews={reviews} products={products} onSubmit={actions.addReview} busy={busy} />
            )}
            {tab === 'admin' && (
              <AdminPanel
                products={products}
                onCreate={actions.createProduct}
                onUpdate={actions.updateProduct}
                onDelete={actions.deleteProduct}
                busy={busy}
              />
            )}
          </>
        )}
      </main>
    </>
  );
}
