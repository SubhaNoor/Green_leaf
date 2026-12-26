import mongoose from "mongoose";
import Plant from "../models/plantModel.js";

// Helper to safely escape special regex characters in search queries
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Build a MongoDB filter matching either a valid ObjectId or a GL-NNN plantCode
const buildIdFilter = (id) => {
  const trimmed = id.trim();
  if (mongoose.Types.ObjectId.isValid(trimmed)) return { _id: trimmed };
  if (/^GL-\d+$/i.test(trimmed)) return { plantCode: trimmed.toUpperCase() };
  return null;
};

// @desc    Get all plants (with optional search, filter, and sort)
// @route   GET /plants
export const getAllPlants = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort } = req.query;
    const filter = {};

    // Search by plant name OR unique Plant ID (case-insensitive)
    if (search) {
      const safeSearch = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { plantCode: { $regex: safeSearch, $options: "i" } },
      ];
    }

    // Filter by category (case-insensitive exact match)
    if (category) {
      filter.category = {
        $regex: `^${escapeRegex(category.trim())}$`,
        $options: "i",
      };
    }

    // Filter by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        const min = Number(minPrice);
        if (Number.isNaN(min) || min < 0) {
          return res.status(400).json({ message: "minPrice must be a valid non-negative number" });
        }
        filter.price.$gte = min;
      }

      if (maxPrice !== undefined) {
        const max = Number(maxPrice);
        if (Number.isNaN(max) || max < 0) {
          return res.status(400).json({ message: "maxPrice must be a valid non-negative number" });
        }
        filter.price.$lte = max;
      }
    }

    // Sort options
    let sortOption = { createdAt: -1 }; // default: newest first
    if (sort === "price_asc") sortOption = { price: 1 };
    else if (sort === "price_desc") sortOption = { price: -1 };
    else if (sort === "newest") sortOption = { createdAt: -1 };

    const plants = await Plant.find(filter).sort(sortOption);

    res.status(200).json({
      count: plants.length,
      data: plants,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get a single plant by MongoDB _id OR unique plantCode (e.g., GL-001)
// @route   GET /plants/:id
export const getPlantById = async (req, res) => {
  try {
    const filter = buildIdFilter(req.params.id);
    if (!filter) {
      return res.status(400).json({ message: "Invalid plant ID (use MongoDB _id or code like GL-001)" });
    }

    const plant = await Plant.findOne(filter);
    if (!plant) {
      return res.status(404).json({ message: "Plant not found" });
    }

    res.status(200).json({ data: plant });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create a new plant
// @route   POST /plants
export const createPlant = async (req, res) => {
  try {
    const { plantCode, name, category, price, stock, description, imageUrl } = req.body;

    const plant = await Plant.create({
      plantCode: plantCode?.trim() || undefined,
      name,
      category,
      price,
      stock,
      description,
      imageUrl,
    });

    res.status(201).json({
      message: "Plant created successfully",
      data: plant,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A plant with this unique ID already exists" });
    }
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: "Validation failed", errors });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update a plant by MongoDB _id OR unique plantCode (e.g., GL-001)
// @route   PUT /plants/:id
export const updatePlant = async (req, res) => {
  try {
    const filter = buildIdFilter(req.params.id);
    if (!filter) {
      return res.status(400).json({ message: "Invalid plant ID (use MongoDB _id or code like GL-001)" });
    }

    const allowedFields = ["name", "category", "price", "stock", "description", "imageUrl"];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Please provide at least one field to update" });
    }

    const plant = await Plant.findOneAndUpdate(filter, updates, {
      new: true,
      runValidators: true,
    });

    if (!plant) {
      return res.status(404).json({ message: "Plant not found" });
    }

    res.status(200).json({
      message: "Plant updated successfully",
      data: plant,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: "Validation failed", errors });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete a plant by MongoDB _id OR unique plantCode (e.g., GL-001)
// @route   DELETE /plants/:id
export const deletePlant = async (req, res) => {
  try {
    const filter = buildIdFilter(req.params.id);
    if (!filter) {
      return res.status(400).json({ message: "Invalid plant ID (use MongoDB _id or code like GL-001)" });
    }

    const plant = await Plant.findOneAndDelete(filter);
    if (!plant) {
      return res.status(404).json({ message: "Plant not found" });
    }

    res.status(200).json({
      message: "Plant deleted successfully",
      data: plant,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
