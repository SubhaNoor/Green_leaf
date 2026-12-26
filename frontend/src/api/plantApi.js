const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");
const PLANTS_URL = `${API_BASE_URL}/plants`;

const handleResponse = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = Array.isArray(data.errors) ? data.errors.join(", ") : "";
    throw new Error(details || data.message || `Request failed (${res.status})`);
  }
  return data;
};

export const fetchPlants = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.category && params.category !== "All") query.set("category", params.category);
  if (params.minPrice !== "" && params.minPrice !== undefined) query.set("minPrice", params.minPrice);
  if (params.maxPrice !== "" && params.maxPrice !== undefined) query.set("maxPrice", params.maxPrice);
  if (params.sort) query.set("sort", params.sort);

  const qs = query.toString();
  const res = await fetch(qs ? `${PLANTS_URL}?${qs}` : PLANTS_URL);
  return handleResponse(res);
};

export const fetchPlantById = async (id) => {
  const res = await fetch(`${PLANTS_URL}/${id}`);
  return handleResponse(res);
};

export const createPlant = async (payload) => {
  const res = await fetch(PLANTS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

export const updatePlant = async (id, payload) => {
  const res = await fetch(`${PLANTS_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

export const deletePlant = async (id) => {
  const res = await fetch(`${PLANTS_URL}/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
};
