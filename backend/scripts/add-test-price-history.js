import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
import PriceHistory from "../src/models/PriceHistory.js";

const productId = "6ab9527d90afe7f413c113e3";

const addTestPriceHistory = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    const testHistory = [
      {
        product: productId,
        price: 399,
        recordedAt: new Date("2026-09-20"),
      },
      {
        product: productId,
        price: 349,
        recordedAt: new Date("2026-09-22"),
      },
      {
        product: productId,
        price: 329,
        recordedAt: new Date("2026-09-24"),
      },
      {
        product: productId,
        price: 299,
        recordedAt: new Date("2026-09-26"),
      },
    ];

    await PriceHistory.insertMany(testHistory);

    console.log("Test price history added");

  } catch (error) {
    console.error("Error adding test price history:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
};

addTestPriceHistory();