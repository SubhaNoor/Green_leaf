import mongoose from "mongoose";
import Plant from "../models/plantModel.js";

// Helper to safely escape special regex characters in search queries
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @desc    Get all plants (with optional search, filter, and sort)
// @route   GET /plants
export const getAllPlants = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort } = req.query;
    const filter = {};

    // Search by plant name (case-insensitive)
    if (search) {
      filter.name = { $regex: escapeRegex(search.trim()), $options: "i" };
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

// @desc    Get a single plant by ID
// @route   GET /plants/:id
export const getPlantById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid plant ID" });
    }

    const plant = await Plant.findById(id);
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
    const { name, category, price, stock, description, imageUrl } = req.body;

    const plant = await Plant.create({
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
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: "Validation failed", errors });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update a plant by ID
// @route   PUT /plants/:id
export const updatePlant = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid plant ID" });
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

    const plant = await Plant.findByIdAndUpdate(id, updates, {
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

// @desc    Delete a plant by ID
// @route   DELETE /plants/:id
export const deletePlant = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid plant ID" });
    }

    const plant = await Plant.findByIdAndDelete(id);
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
