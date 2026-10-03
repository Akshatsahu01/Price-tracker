import Product from "../models/Product.js";
import TrackedProduct from "../models/TrackedProduct.js";
import PriceHistory from "../models/PriceHistory.js";
import discoverProduct from "../services/product-discovery.service.js";
import {
  createDiscoveryToken,
  verifyDiscoveryToken,
} from "../utils/discovery-token.js";
import extractProductId from "../utils/extractProductId.js";

export const trackProduct = async (req, res) => {
  try {
    const { trackToken, targetPrice } = req.body;
    if (!trackToken) {
      return res.status(400).json({
        success: false,
        message: "Track token is required",
      });
    }
    if (
      targetPrice === undefined ||
      typeof targetPrice !== "number" ||
      targetPrice <= 0
    ) {
      return res.status(400).json({
        message: "A valid target price is required.",
      });
    }

    let decoded;

    try {
      decoded = verifyDiscoveryToken(trackToken);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired track token",
      });
    }
    const scrapedProduct = decoded.product;
    const productId = extractProductId(
      scrapedProduct.url,
      scrapedProduct.storeName,
    );

    let product = await Product.findOne({
      storeName: scrapedProduct.storeName,
      productId,
    });

    if (!product) {
      product = await Product.create({
        url: scrapedProduct.url,
        productId,
        title: scrapedProduct.title,
        imageUrl: scrapedProduct.imageUrl,
        storeName: scrapedProduct.storeName,
        currentPrice: scrapedProduct.currentPrice,
        previousPrice: null,
        lastCheckedAt: new Date(),
      });
    }

    const existingTracking = await TrackedProduct.findOne({
      user: req.user._id,
      product: product._id,
    });

    if (existingTracking) {
      return res.status(409).json({
        success: false,
        message: "You are already tracking this product",
      });
    }

    const trackedProduct = await TrackedProduct.create({
      user: req.user._id,
      product: product._id,
      targetPrice: targetPrice,
    });

    const existingPriceHistory = await PriceHistory.findOne({
      product: product._id,
    });

    if (!existingPriceHistory) {
      await PriceHistory.create({
        product: product._id,
        price: product.currentPrice,
        recordedAt: new Date(),
      });
    }

    return res.status(201).json({
      success: true,
      message: "Product tracking started",
      trackedProduct: {
        id: trackedProduct._id,
        product,
      },
    });
  } catch (error) {
    console.error("Track product error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid product tracking data",
      });
    }

    console.log(error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to start tracking this product",
    });
  }
};

export const updateTargetPrice = async (req, res) => {
  try {
    const { targetPrice } = req.body;
    const { trackedProductId } = req.params;

    if (
      targetPrice === undefined ||
      typeof targetPrice !== "number" ||
      targetPrice <= 0
    ) {
      return res.status(400).json({
        message: "Please provide a valid target price.",
      });
    }

    const trackedProduct = await TrackedProduct.findOne({
      _id: trackedProductId,
      user: req.user._id,
      isActive: true,
    });

    if (!trackedProduct) {
      return res.status(404).json({
        message: "Tracked product not found.",
      });
    }

    trackedProduct.targetPrice = targetPrice;

    // New target = new alert cycle
    trackedProduct.alertSent = false;

    await trackedProduct.save();

    return res.status(200).json({
      message: "Target price updated successfully.",
      trackedProduct,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to update target price.",
    });
  }
};

export const removeTrackedProduct = async (req, res) => {
  try {
    const { trackedProductId } = req.params;

    const trackedProduct = await TrackedProduct.findOneAndDelete({
      _id: trackedProductId,
      user: req.user._id,
    });

    if (!trackedProduct) {
      return res.status(404).json({
        success: false,
        message: "Tracked product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product removed from your tracking list.",
    });
  } catch (error) {
    console.error("Remove tracked product error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove tracked product.",
    });
  }
};

export const getTrackedProducts = async (req, res) => {
  try {
    const trackedProducts = await TrackedProduct.find({
      user: req.user._id,
      isActive: true,
    })
      .populate("product")
      .sort({ createdAt: -1 });
    if (trackedProducts.length < 0) {
      return res.status(404).json({ message: "No product to track" });
    }
    const productsWithHistory = await Promise.all(
      trackedProducts.map(async (trackedProduct) => {
        const priceHistory = await PriceHistory.find({
          product: trackedProduct.product._id,
        }).sort({
          recordedAt: 1,
        });

        return {
          trackingId: trackedProduct._id,
          product: trackedProduct.product,
          targetPrice: trackedProduct.targetPrice,
          priceHistory,
        };
      }),
    );

    return res.status(200).json({
      success: true,
      count: productsWithHistory.length,
      products: productsWithHistory,
    });
  } catch (error) {
    console.error("Get tracked products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch tracked products",
    });
  }
};

export const discoverProductController = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Product URL is required",
      });
    }

    const normalizedUrl = url.trim();

    let parsedUrl;

    try {
      parsedUrl = new URL(normalizedUrl);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid product URL",
      });
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return res.status(400).json({
        success: false,
        message: "Only HTTP and HTTPS URLs are supported",
      });
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    const isSupportedHost =
      hostname === "amazon.in" ||
      hostname.endsWith(".amazon.in") ||
      hostname === "flipkart.com" ||
      hostname.endsWith(".flipkart.com") ||
      hostname === "myntra.com" ||
      hostname.endsWith(".myntra.com");

    if (!isSupportedHost) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a valid Amazon, Flipkart, or Myntra product URL.",
      });
    }

    const product = await discoverProduct(normalizedUrl);
    const trackToken = createDiscoveryToken(product);

    return res.status(200).json({
      success: true,
      message: "Product discovered successfully",
      product,
      trackToken,
    });
  } catch (error) {
    console.error("Product discovery error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to discover product",
    });
  }
};
