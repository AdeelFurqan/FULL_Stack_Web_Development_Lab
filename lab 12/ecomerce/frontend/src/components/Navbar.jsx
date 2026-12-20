const TABS = [
  ['shop', 'Shop'],
  ['cart', 'Cart'],
  ['orders', 'Orders'],
  ['reviews', 'Reviews'],
  ['admin', 'Manage'],
];

export default function Navbar({ tab, setTab, cartCount }) {
  return (
    <header className="navbar">
      <strong className="brand">Northstar</strong>
      <nav>
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
            {id === 'cart' && cartCount > 0 && <span className="badge">{cartCount}</span>}
          </button>
        ))}
      </nav>
    </header>
  );
}
