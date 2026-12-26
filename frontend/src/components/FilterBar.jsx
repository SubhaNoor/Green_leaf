const CATEGORIES = ["All", "Indoor", "Outdoor", "Flower", "Succulent", "Medicinal"];

export default function FilterBar({ filters, onChange, onReset, hasActiveFilters }) {
  const handleField = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <section className="filter-panel" aria-label="Search and filter plants">
      <div className="filter-top">
        <div className="search-box">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or Plant ID (e.g., GL-001)..."
            value={filters.search}
            onChange={(e) => handleField("search", e.target.value)}
          />
          {filters.search && (
            <button
              type="button"
              className="clear-search"
              onClick={() => handleField("search", "")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="filter-controls">
          <div className="price-inputs">
            <input
              type="number"
              min="0"
              placeholder="Min ৳"
              value={filters.minPrice}
              onChange={(e) => handleField("minPrice", e.target.value)}
              aria-label="Minimum price"
            />
            <span className="price-sep">–</span>
            <input
              type="number"
              min="0"
              placeholder="Max ৳"
              value={filters.maxPrice}
              onChange={(e) => handleField("maxPrice", e.target.value)}
              aria-label="Maximum price"
            />
          </div>

          <select
            className="sort-select"
            value={filters.sort}
            onChange={(e) => handleField("sort", e.target.value)}
            aria-label="Sort plants"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="filter-bottom">
        <div className="chip-row" role="group" aria-label="Filter by category">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`chip ${filters.category === category ? "active" : ""}`}
              onClick={() => handleField("category", category)}
            >
              {category}
            </button>
          ))}
        </div>

        {hasActiveFilters && (
          <button type="button" className="btn-link" onClick={onReset}>
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
