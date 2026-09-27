import Product from "../models/Product.js";
import PriceHistory from "../models/PriceHistory.js";
import createScrapingJob from "./scraper-job.service.js";


const discoverProduct = async (url) => {
  const normalizedUrl = url.trim();

  // Find mock data for the submitted URL
  const scraped_product = await createScrapingJob({
    productUrl: normalizedUrl,
    store: "amazon",

  }
);

  // Search for the product in MongoDB
  let product = await Product.findOne({
    url: normalizedUrl,
  });

  // If the product does not exist, create it
  if (!product) {
    product = await Product.create({
      url: scraped_product.url,
      title: scraped_product.title,
      imageUrl: scraped_product.imageUrl,
      storeName: scraped_product.storeName,
      currentPrice: scraped_product.currentPrice,
      previousPrice: null,
      lastCheckedAt: new Date(),
    });

    // Save the first price record
    await PriceHistory.create({
      product: product._id,
      price: scraped_product.currentPrice,
    });
  } else {
    // Store the previous price before updating
    const previousPrice = product.currentPrice;

    // Update product information using mock data
    product.title = scraped_product.title;
    product.imageUrl = scraped_product.imageUrl;
    product.storeName = scraped_product.storeName;
    product.previousPrice = previousPrice;
    product.currentPrice = scraped_product.currentPrice;
    product.lastCheckedAt = new Date();

    await product.save();

    // Add a new history record only if the price changed
    if (previousPrice !== scraped_product.currentPrice) {
      await PriceHistory.create({
        product: product._id,
        price: scraped_product.currentPrice,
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