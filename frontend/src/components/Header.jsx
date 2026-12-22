export default function Header({ totalCount, onAddClick, apiOnline }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">GreenLeaf</h1>
            <p className="brand-sub">Plant Shop Inventory</p>
          </div>
        </div>

        <div className="header-actions">
          <div className={`status-pill ${apiOnline ? "online" : "offline"}`}>
            <span className="status-dot" />
            <span>{apiOnline ? `${totalCount} ${totalCount === 1 ? "plant" : "plants"}` : "API offline"}</span>
          </div>
          <button className="btn btn-primary" onClick={onAddClick}>
            <span className="btn-icon">+</span>
            <span>Add Plant</span>
          </button>
        </div>
      </div>
    </header>
  );
}
