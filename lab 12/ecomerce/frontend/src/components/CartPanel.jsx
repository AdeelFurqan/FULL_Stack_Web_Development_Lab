export default function CartPanel({ cart, onRemove, onCheckout, busy }) {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section>
      <div className="heading">
        <h2>Your cart</h2>
      </div>
      {cart.length === 0 ? (
        <p className="empty">Your cart is empty.</p>
      ) : (
        <div className="card">
          {cart.map((item) => (
            <div className="row" key={item.id}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                <button className="link danger" disabled={busy} onClick={() => onRemove(item.id)}>
                  Remove
                </button>
              </span>
            </div>
          ))}
          <div className="row total">
            <span>Total</span>
            <strong>${total.toFixed(2)}</strong>
          </div>
          <button className="primary" disabled={busy} onClick={onCheckout}>
            Place order
          </button>
        </div>
      )}
    </section>
  );
}
