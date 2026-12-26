import { useEffect, useState } from "react";
import { getPlantDetails } from "../utils/plantDetails.js";

const CATEGORY_CLASS = {
  Indoor: "cat-indoor",
  Outdoor: "cat-outdoor",
  Flower: "cat-flower",
  Succulent: "cat-succulent",
  Medicinal: "cat-medicinal",
};

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function PlantDetailModal({
  plant,
  loadingDetails,
  onClose,
  onEdit,
  onDelete,
}) {
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setImgError(false);
    setCopied(false);
  }, [plant?._id]);

  const handleCopyId = async () => {
    const idText = plant?.plantCode || plant?._id;
    if (!idText) return;
    try {
      await navigator.clipboard.writeText(idText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  useEffect(() => {
    if (!plant) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [plant, onClose]);

  if (!plant) return null;

  const details = getPlantDetails(plant);
  const showImage = Boolean(plant.imageUrl?.trim()) && !imgError;
  const stockState =
    plant.stock === 0 ? "out" : plant.stock <= 5 ? "low" : "in";
  const stockLabel =
    plant.stock === 0
      ? "Out of stock"
      : plant.stock <= 5
        ? `Low stock (${plant.stock} left)`
        : `${plant.stock} available in stock`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close detail-close"
          onClick={onClose}
          aria-label="Close details"
        >
          ×
        </button>

        <div className="detail-layout">
          <div className="detail-media">
            {showImage ? (
              <img
                src={plant.imageUrl}
                alt={plant.name}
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
          </div>

          <div className="detail-info">
            <div className="detail-top-meta">
              {plant.plantCode && (
                <button
                  type="button"
                  className="detail-id-chip"
                  onClick={handleCopyId}
                  title="Click to copy unique Plant ID"
                >
                  <span>ID: {plant.plantCode}</span>
                  <span className="copy-id-label">{copied ? "Copied!" : "Copy"}</span>
                </button>
              )}
              <span className="origin-tag">{details.origin}</span>
              <span className={`stock-badge stock-${stockState}`}>
                <span className="stock-dot" />
                {stockLabel}
              </span>
            </div>

            <div className="detail-heading">
              <h2 id="detail-modal-title">{plant.name}</h2>
              <span className="detail-price">৳{Number(plant.price).toLocaleString()}</span>
            </div>

            <p className="detail-desc">{plant.description}</p>

            {loadingDetails && (
              <p className="detail-sync">Syncing latest details from server…</p>
            )}

            <div className="spec-grid">
              <div className="spec-item">
                <span className="spec-label">Sunlight</span>
                <strong>{details.sunlight}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Watering</span>
                <strong>{details.watering}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Best Placement</span>
                <strong>{details.placement}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Soil Mix</span>
                <strong>{details.soil}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Bloom / Season</span>
                <strong>{details.season}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Care Level</span>
                <strong>{details.difficulty}</strong>
              </div>
            </div>

            <div className="feature-section">
              <h3>Key Features</h3>
              <ul className="feature-list">
                {details.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>

            <div className="care-tip">
              <strong>Pro Care Tip:</strong> {details.careTip}
            </div>

            <div className="record-meta">
              <span>Added: {formatDate(plant.createdAt)}</span>
              <span>Updated: {formatDate(plant.updatedAt)}</span>
              <span>ID: <code>{plant._id}</code></span>
            </div>

            <div className="detail-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onClose();
                  onEdit(plant);
                }}
              >
                Edit Plant
              </button>
              <button
                type="button"
                className="btn btn-danger-soft"
                onClick={() => {
                  onClose();
                  onDelete(plant);
                }}
              >
                Delete
              </button>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
