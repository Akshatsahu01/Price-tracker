import Product from "../models/Product.js";
import PriceHistory from "../models/PriceHistory.js";
import mockProducts from "../data/mock-products.js";

const discoverProduct = async (url) => {
  const normalizedUrl = url.trim();

  // Find mock data for the submitted URL
  const mockProduct = mockProducts.find(
    (product) => product.url === normalizedUrl
  );

  if (!mockProduct) {
    throw new Error(
      "No mock product found for this URL. Please use one of the test URLs."
    );
  }

  // Search for the product in MongoDB
  let product = await Product.findOne({
    url: normalizedUrl,
  });

  // If the product does not exist, create it
  if (!product) {
    product = await Product.create({
      url: mockProduct.url,
      title: mockProduct.title,
      imageUrl: mockProduct.imageUrl,
      storeName: mockProduct.storeName,
      currentPrice: mockProduct.currentPrice,
      previousPrice: null,
      lastCheckedAt: new Date(),
    });

    // Save the first price record
    await PriceHistory.create({
      product: product._id,
      price: mockProduct.currentPrice,
    });
  } else {
    // Store the previous price before updating
    const previousPrice = product.currentPrice;

    // Update product information using mock data
    product.title = mockProduct.title;
    product.imageUrl = mockProduct.imageUrl;
    product.storeName = mockProduct.storeName;
    product.previousPrice = previousPrice;
    product.currentPrice = mockProduct.currentPrice;
    product.lastCheckedAt = new Date();

    await product.save();

    // Add a new history record only if the price changed
    if (previousPrice !== mockProduct.currentPrice) {
      await PriceHistory.create({
        product: product._id,
        price: mockProduct.currentPrice,
      });
    }
  }

  // Fetch all historical prices for this product
  const priceHistory = await PriceHistory.find({
    product: product._id,
  }).sort({
    recordedAt: 1,
  });

  return {
    product,
    priceHistory,
  };
};

export default discoverProduct;