import mongoose from "mongoose";

const plantSchema = new mongoose.Schema(
  {
    plantCode: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, "Plant name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ["Indoor", "Outdoor", "Flower", "Succulent", "Medicinal"],
        message: "Category must be Indoor, Outdoor, Flower, Succulent, or Medicinal",
      },
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    stock: {
      type: Number,
      required: [true, "Stock is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate a unique human-friendly Plant ID (e.g., GL-001, GL-092)
plantSchema.pre("save", async function (next) {
  if (this.plantCode) return next();
  try {
    const existing = await this.constructor
      .find({ plantCode: /^GL-\d+$/ })
      .select("plantCode")
      .lean();

    let maxNum = 0;
    for (const doc of existing) {
      const num = Number(doc.plantCode.replace("GL-", ""));
      if (!Number.isNaN(num) && num > maxNum) maxNum = num;
    }

    this.plantCode = `GL-${String(maxNum + 1).padStart(3, "0")}`;
    next();
  } catch (error) {
    next(error);
  }
});

const Plant = mongoose.model("Plant", plantSchema);

export default Plant;
