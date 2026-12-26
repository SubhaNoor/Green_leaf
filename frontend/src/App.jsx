import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "./components/Header.jsx";
import FilterBar from "./components/FilterBar.jsx";
import PlantCard from "./components/PlantCard.jsx";
import PlantModal from "./components/PlantModal.jsx";
import PlantDetailModal from "./components/PlantDetailModal.jsx";
import DeleteModal from "./components/DeleteModal.jsx";
import { fetchPlants, fetchPlantById, createPlant, updatePlant, deletePlant } from "./api/plantApi.js";

const DEFAULT_FILTERS = {
  search: "",
  category: "All",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

export default function App() {
  const [plants, setPlants] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [apiOnline, setApiOnline] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlant, setEditingPlant] = useState(null);
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [deletingPlant, setDeletingPlant] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        filters.search.trim() ||
          filters.category !== "All" ||
          filters.minPrice !== "" ||
          filters.maxPrice !== "" ||
          filters.sort !== "newest"
      ),
    [filters]
  );

  const loadPlants = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchPlants(activeFilters);
      setPlants(res.data || []);
      setApiOnline(true);
    } catch (err) {
      setError(err.message || "Could not connect to backend API.");
      setApiOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce slightly while typing search or price inputs
  useEffect(() => {
    const timer = setTimeout(() => {
      loadPlants(filters);
    }, 200);
    return () => clearTimeout(timer);
  }, [filters, loadPlants]);

  const handleOpenAdd = () => {
    setEditingPlant(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (plant) => {
    setEditingPlant(plant);
    setModalOpen(true);
  };

  const handleSelectPlant = async (plant) => {
    setSelectedPlant(plant);
    setLoadingDetails(true);
    try {
      const res = await fetchPlantById(plant._id);
      if (res?.data) {
        setSelectedPlant((prev) => (prev?._id === plant._id ? res.data : prev));
      }
    } catch {
      // Keep the already loaded card data if the refresh call fails
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleSave = async (payload) => {
    if (editingPlant) {
      await updatePlant(editingPlant._id, payload);
      showToast(`Updated "${payload.name}"`);
    } else {
      await createPlant(payload);
      showToast(`Added "${payload.name}"`);
    }
    await loadPlants(filters);
  };

  const handleConfirmDelete = async (plant) => {
    try {
      await deletePlant(plant._id);
      setDeletingPlant(null);
      showToast(`Deleted "${plant.name}"`);
      await loadPlants(filters);
    } catch (err) {
      showToast(err.message || "Delete failed", "error");
    }
  };

  return (
    <div className="app-shell">
      <Header
        totalCount={plants.length}
        onAddClick={handleOpenAdd}
        apiOnline={apiOnline}
      />

      <main className="container main-content">
        <section className="hero-strip">
          <div>
            <h2>Curated plants, neatly managed.</h2>
            <p>Browse, search, filter by category or price, and update your shop stock in real time.</p>
          </div>
        </section>

        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
          hasActiveFilters={hasActiveFilters}
        />

        {error && (
          <div className="error-banner" role="alert">
            <div>
              <strong>Unable to load plants</strong>
              <p>{error} — Make sure MongoDB and the backend server are running on port 5000.</p>
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => loadPlants(filters)}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="plant-grid" aria-label="Loading plants">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="skeleton-card">
                <div className="skeleton-img" />
                <div className="skeleton-line wide" />
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            ))}
          </div>
        ) : !error && plants.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M24 42V20" />
                <path d="M24 20c0-7 6-13 13-13 0 7-6 13-13 13Z" />
                <path d="M24 26c0-6-5-11-11-11 0 6 5 11 11 11Z" />
                <path d="M16 42h16" />
              </svg>
            </div>
            <h3>{hasActiveFilters ? "No matching plants" : "Your plant shelf is empty"}</h3>
            <p>
              {hasActiveFilters
                ? "Try adjusting your search query, category, or price range."
                : "Add your first plant to start building your inventory."}
            </p>
            {hasActiveFilters ? (
              <button type="button" className="btn btn-secondary" onClick={() => setFilters(DEFAULT_FILTERS)}>
                Reset filters
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
                + Add First Plant
              </button>
            )}
          </div>
        ) : (
          <div className="plant-grid">
            {plants.map((plant) => (
              <PlantCard
                key={plant._id}
                plant={plant}
                onSelect={handleSelectPlant}
                onEdit={handleOpenEdit}
                onDelete={setDeletingPlant}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="site-footer">
        <div className="container">
          GreenLeaf Plant Shop • React + Express + MongoDB (MVC)
        </div>
      </footer>

      <PlantModal
        isOpen={modalOpen}
        editingPlant={editingPlant}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />

      <PlantDetailModal
        plant={selectedPlant}
        loadingDetails={loadingDetails}
        onClose={() => setSelectedPlant(null)}
        onEdit={handleOpenEdit}
        onDelete={setDeletingPlant}
      />

      <DeleteModal
        plant={deletingPlant}
        onCancel={() => setDeletingPlant(null)}
        onConfirm={handleConfirmDelete}
      />

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}
