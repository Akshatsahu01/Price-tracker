import mongoose from "mongoose";

const priceHistorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    price: {
      type: Number,
      required: true, //Here we are not using array to store price because we can link product with price history though product id and can save the price at that moment and time when the price has been changed .
      min: 0,
    },

    recordedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

priceHistorySchema.index({
  product: 1,
  recordedAt: -1,
});

const PriceHistory = mongoose.model(
  "PriceHistory",
  priceHistorySchema
);

export default PriceHistory;