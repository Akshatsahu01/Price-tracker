import mongoose from "mongoose";

const trackedProductSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    targetPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    alertSent: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

trackedProductSchema.index(
  { user: 1, product: 1 },
  { unique: true }
);

const TrackedProduct = mongoose.model(
  "TrackedProduct",
  trackedProductSchema
);

export default TrackedProduct;