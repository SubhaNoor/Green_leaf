import { useEffect, useState } from "react";

const CATEGORIES = ["Indoor", "Outdoor", "Flower", "Succulent", "Medicinal"];

const INITIAL_FORM = {
  name: "",
  category: "Indoor",
  price: "",
  stock: "",
  description: "",
  imageUrl: "",
};

export default function PlantModal({ isOpen, editingPlant, onClose, onSave }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingPlant) {
      setForm({
        name: editingPlant.name || "",
        category: editingPlant.category || "Indoor",
        price: editingPlant.price ?? "",
        stock: editingPlant.stock ?? "",
        description: editingPlant.description || "",
        imageUrl: editingPlant.imageUrl || "",
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setError("");
  }, [isOpen, editingPlant]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) return setError("Plant name is required.");
    if (!form.description.trim()) return setError("Description is required.");
    const price = Number(form.price);
    const stock = Number(form.stock);
    if (form.price === "" || Number.isNaN(price) || price < 0) {
      return setError("Price must be a non-negative number.");
    }
    if (form.stock === "" || Number.isNaN(stock) || stock < 0) {
      return setError("Stock must be a non-negative number.");
    }

    setSaving(true);
    try {
      await onSave({
        name: form.name.trim(),
        category: form.category,
        price,
        stock: Math.floor(stock),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
      });
      onClose();
    } catch (err) {
      setError(err.message || "Could not save plant.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="plant-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id="plant-modal-title">
            {editingPlant ? "Edit Plant" : "Add New Plant"}
          </h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error">{error}</div>}

          <div className="form-grid">
            <label className="form-field">
              <span>Plant Name *</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g., Snake Plant"
                autoFocus
                required
              />
            </label>

            <label className="form-field">
              <span>Category *</span>
              <select name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Price (৳) *</span>
              <input
                type="number"
                name="price"
                min="0"
                step="any"
                value={form.price}
                onChange={handleChange}
                placeholder="350"
                required
              />
            </label>

            <label className="form-field">
              <span>Stock *</span>
              <input
                type="number"
                name="stock"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                placeholder="15"
                required
              />
            </label>
          </div>

          <label className="form-field">
            <span>Description *</span>
            <textarea
              name="description"
              rows="3"
              value={form.description}
              onChange={handleChange}
              placeholder="Write a short description about care, sunlight, or benefits..."
              required
            />
          </label>

          <label className="form-field">
            <span>Image URL <small>(optional)</small></span>
            <input
              type="text"
              name="imageUrl"
              value={form.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/plant.jpg or /plants/neem.jpg"
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : editingPlant ? "Update Plant" : "Create Plant"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
