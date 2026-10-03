import { useState } from "react";
import {
  discoverProduct,
  trackProduct,
} from "../services/productApi.js";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { user } = useAuth();

  const [productUrl, setProductUrl] = useState("");
  const [product, setProduct] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);

  const [trackToken, setTrackToken] = useState("");

  const [loading, setLoading] = useState(false);
  const [tracking, setTracking] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [targetPrice, setTargetPrice] = useState(0);

  const checkUrl = (value) => {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();

    if (
      hostname === "amazon.in" ||
      hostname.endsWith(".amazon.in")
    ) {
      return true;
    }

    if (
      hostname === "flipkart.com" ||
      hostname.endsWith(".flipkart.com")
    ) {
      return true;
    }

    if (
      hostname === "myntra.com" ||
      hostname.endsWith(".myntra.com")
    ) {
      return true;
    }

    return false;
  };

  const handleSearch = async (event) => {
    event.preventDefault();

    if (!productUrl.trim()) {
      setError("Please enter a product URL.");
      return;
    }

    const normalizedUrl = /^https?:\/\//i.test(productUrl.trim())
      ? productUrl.trim()
      : `https://${productUrl.trim()}`;

    try {
      const validUrl = checkUrl(normalizedUrl);

      if (!validUrl) {
        setError(
          "Please enter a valid Amazon, Flipkart, or Myntra product URL."
        );
        return;
      }
    } catch {
      setError("Please enter a valid product URL.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccessMessage("");

      setProductUrl(normalizedUrl);

      const data = await discoverProduct(normalizedUrl);

      setProduct(data.product);
      setTrackToken(data.trackToken);
      setPriceHistory([]);

      // Set initial target price to 80% of current price
      if (data.product?.currentPrice) {
        setTargetPrice(
          Math.floor(data.product.currentPrice * 0.8)
        );
      } else {
        setTargetPrice(1);
      }
    } catch (error) {
      setProduct(null);
      setPriceHistory([]);
      setTrackToken("");
      setTargetPrice(0);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTrackProduct = async () => {
    if (!user) {
      setError("Please log in before tracking a product.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Authentication token is missing.");
      return;
    }

    if (!trackToken) {
      setError("Product tracking information is missing.");
      return;
    }

    if (!targetPrice || targetPrice <= 0) {
      setError("Please select a valid target price.");
      return;
    }

    try {
      setTracking(true);
      setError("");
      setSuccessMessage("");

      const data = await trackProduct(
        trackToken,
        token,
        targetPrice
      );

      setSuccessMessage(
        data.message || "Product started tracking successfully."
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setTracking(false);
    }
  };

  const minimumTargetPrice = 1;
  const maximumTargetPrice = product?.currentPrice || 1;

  return (
    <main className="main-content">

      {/* Hero Section */}
      <section className="hero-section">
        <p className="eyebrow">SMART PRICE TRACKING</p>

        <h2>Find the best time to buy</h2>

        <p className="hero-description">
          Paste a product URL to view its current price and
          set a target price. We'll keep watching it for you.
        </p>

        <form
          className="search-form"
          onSubmit={handleSearch}
        >
          <input
            type="text"
            value={productUrl}
            onChange={(event) =>
              setProductUrl(event.target.value)
            }
            placeholder="Paste an Amazon, Flipkart, or Myntra URL..."
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        <p className="test-url">
          Supported stores: Amazon · Flipkart · Myntra
        </p>
      </section>

      {/* Error Message */}
      {error && (
        <div className="message error">
          {error}
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="message success">
          {successMessage}
        </div>
      )}

      {/* Product Section */}
      {product && (
        <section className="product-section">

          {/* Product Card */}
          <article className="product-card">

            {/* Product Information */}
            <div className="product-main">

              <div className="product-image-container">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="product-image"
                  />
                ) : (
                  <div className="product-image-placeholder">
                    No image
                  </div>
                )}
              </div>

              <div className="product-details">
                <p className="store-name">
                  {product.storeName}
                </p>

                <h3>{product.title}</h3>

                <div className="price-block">
                  <span className="price-label">
                    Current price
                  </span>

                  <p className="current-price">
                    ₹
                    {product.currentPrice?.toLocaleString(
                      "en-IN"
                    )}
                  </p>
                </div>

                {product.previousPrice !== null &&
                  product.previousPrice !== undefined && (
                    <p className="previous-price">
                      Previous price: ₹
                      {product.previousPrice.toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  )}
              </div>
            </div>

            {/* Target Price */}
            <div className="home-target-price">

              <div className="target-price-header">
                <div>
                  <span className="home-target-label">
                    PRICE ALERT
                  </span>

                  <span className="home-target-title">
                    Set your target price
                  </span>
                </div>

                <strong>
                  ₹{targetPrice.toLocaleString("en-IN")}
                </strong>
              </div>

              <input
                type="range"
                min={minimumTargetPrice}
                max={maximumTargetPrice}
                value={targetPrice}
                onChange={(event) =>
                  setTargetPrice(
                    Number(event.target.value)
                  )
                }
                className="target-price-slider"
              />

              <div className="target-price-range">
                <span>₹1</span>

                <span>
                  ₹
                  {maximumTargetPrice.toLocaleString(
                    "en-IN"
                  )}
                </span>
              </div>

              <div className="target-price-description">
                <span className="notification-icon">
                  🔔
                </span>

                <p>
                  We'll notify you when the price reaches{" "}
                  <strong>
                    ₹
                    {targetPrice.toLocaleString("en-IN")}
                  </strong>{" "}
                  or lower.
                </p>
              </div>
            </div>

            {/* Track Button */}
            <button
              type="button"
              className="track-button"
              onClick={handleTrackProduct}
              disabled={tracking}
            >
              {tracking
                ? "Starting price tracking..."
                : "Track This Product"}
            </button>
          </article>

          {/* Price History */}
          <article className="history-card">

            <div className="history-card-header">
              <span className="history-eyebrow">
                PRICE INSIGHTS
              </span>

              <h3>Price History</h3>
            </div>

            {priceHistory.length === 0 ? (
              <div className="history-empty">
                <div className="history-empty-icon">
                  ↗
                </div>

                <h4>No price history yet</h4>

                <p>
                  Price history will appear here once we
                  start tracking this product.
                </p>
              </div>
            ) : (
              <div className="history-list">
                {priceHistory.map((record) => (
                  <div
                    className="history-row"
                    key={record._id}
                  >
                    <span>
                      {new Date(
                        record.recordedAt
                      ).toLocaleDateString("en-IN")}
                    </span>

                    <strong>
                      ₹
                      {record.price.toLocaleString(
                        "en-IN"
                      )}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </article>

        </section>
      )}
    </main>
  );
}

export default Home;