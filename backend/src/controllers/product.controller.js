import Product from "../models/Product.js";
import TrackedProduct from "../models/TrackedProduct.js";
import discoverProduct from "../services/product-discovery.service.js";

export const trackProduct = async (req, res) => {
  try {
    const { title, url, imageUrl, storeName, currentPrice } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        message: "Product URL is required",
      });
    }

    const normalizedUrl = url.trim();

    let product = await Product.findOne({
      url: normalizedUrl,
    });
    if (product){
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
    }

    if (!product) {
      product = await Product.create({
        title: title || "Untitled Product",
        url: normalizedUrl,
        imageUrl: imageUrl || null,
        storeName: storeName || null,
        currentPrice: currentPrice ?? null,
        previousPrice: currentPrice ?? null,
        lastCheckedAt: currentPrice ? new Date() : null,
      });
    }



    const trackedProduct = await TrackedProduct.create({
      user: req.user._id,
      product: product._id,
    });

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

    return res.status(500).json({
      success: false,
      message: "Unable to start tracking this product",
    });
  }
};



export const getTrackedProducts = async (req, res) => {
  try {
    const trackedProducts = await TrackedProduct.find({
      user: req.user._id,
    })
      .populate("product")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: trackedProducts.length,
      products: trackedProducts,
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

    const result = await discoverProduct(normalizedUrl);

    return res.status(200).json({
      success: true,
      message: "Product discovered successfully",
      product: result.product,
      priceHistory: result.priceHistory,
    });
  } catch (error) {
    console.error("Product discovery error:", error);

    return res.status(404).json({
      success: false,
      message: error.message || "Unable to discover product",
    });
  }
};

