export default function OrdersPanel({ orders }) {
  return (
    <section>
      <div className="heading">
        <h2>Order history</h2>
      </div>
      {orders.length === 0 ? (
        <p className="empty">No orders yet.</p>
      ) : (
        orders.map((order) => (
          <article className="card" key={order.id}>
            <div className="row">
              <strong>
                Order #{order.id} · {order.customer}
              </strong>
              <small>{new Date(order.createdAt).toLocaleString()}</small>
            </div>
            {order.items.map((item) => (
              <div className="row" key={item.id}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="row total">
              <span>Total</span>
              <strong>${order.total.toFixed(2)}</strong>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
