import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },
    productId: {
      type: String,
      required: true,
      trim: true,
    },

    imageUrl: {
      type: String,
      default: null,
    },

    storeName: {
      type: String,
      default: null,
      trim: true,
    },

    currentPrice: {
      type: Number,
      default: null,
    },

    previousPrice: {
      type: Number,
      default: null,
    },

    currency: {
      type: String,
      default: "INR",
    },

    lastCheckedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

productSchema.index(
  { storeName: 1, productId: 1 },
  { unique: true }
);

const Product = mongoose.model("Product", productSchema);

export default Product;
