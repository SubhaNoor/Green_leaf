import { useEffect, useState } from "react";

export default function DeleteModal({ plant, onCancel, onConfirm }) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!plant) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [plant, onCancel]);

  if (!plant) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(plant);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div
        className="modal-card modal-small"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="delete-modal-title">Delete plant?</h2>
        <p className="delete-copy">
          Are you sure you want to permanently remove <strong>{plant.name}</strong> from your inventory?
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
