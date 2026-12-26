import { useState } from "react";

const CATEGORY_CLASS = {
  Indoor: "cat-indoor",
  Outdoor: "cat-outdoor",
  Flower: "cat-flower",
  Succulent: "cat-succulent",
  Medicinal: "cat-medicinal",
};

export default function PlantCard({ plant, onSelect, onEdit, onDelete }) {
  const [imgError, setImgError] = useState(false);

  const showImage = Boolean(plant.imageUrl?.trim()) && !imgError;
  const stockState =
    plant.stock === 0 ? "out" : plant.stock <= 5 ? "low" : "in";
  const stockLabel =
    plant.stock === 0
      ? "Out of stock"
      : plant.stock <= 5
        ? `Low stock (${plant.stock})`
        : `${plant.stock} in stock`;

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(plant);
    }
  };

  return (
    <article
      className="plant-card"
      role="button"
      tabIndex={0}
      onClick={() => onSelect(plant)}
      onKeyDown={handleKeyDown}
      aria-label={`View details for ${plant.name}`}
    >
      <div className="card-media">
        {showImage ? (
          <img
            src={plant.imageUrl}
            alt={plant.name}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="card-placeholder" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M24 42V22" />
              <path d="M24 22c0-8 6-14 14-14 0 8-6 14-14 14Z" />
              <path d="M24 28c0-7-5-12-12-12 0 7 5 12 12 12Z" />
              <path d="M16 42h16" />
            </svg>
          </div>
        )}
        <span className={`category-badge ${CATEGORY_CLASS[plant.category] || ""}`}>
          {plant.category}
        </span>
        {plant.plantCode && (
          <span className="code-badge" title={`Unique Plant ID: ${plant.plantCode}`}>
            {plant.plantCode}
          </span>
        )}
        <span className="view-hint">View details</span>
      </div>

      <div className="card-body">
        <div className="card-head">
          <h3 className="plant-name">{plant.name}</h3>
          <span className="plant-price">৳{Number(plant.price).toLocaleString()}</span>
        </div>

        <p className="plant-desc">{plant.description}</p>

        <div className="card-footer">
          <span className={`stock-badge stock-${stockState}`}>
            <span className="stock-dot" />
            {stockLabel}
          </span>

          <div className="card-actions">
            <button
              type="button"
              className="btn-icon-action"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(plant);
              }}
              title={`Edit ${plant.name}`}
              aria-label={`Edit ${plant.name}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>
            <button
              type="button"
              className="btn-icon-action danger"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(plant);
              }}
              title={`Delete ${plant.name}`}
              aria-label={`Delete ${plant.name}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
