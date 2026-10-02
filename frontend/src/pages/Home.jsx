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

  const checkUrl=(variable)=>{
    const url = new URL(variable);
    const hostname = url.hostname.toLowerCase();
      if (
    hostname === "amazon.in" ||
    hostname.endsWith(".amazon.in")
   
) {
     return true;
} else if (
    hostname === "flipkart.com" ||
    hostname.endsWith(".flipkart.com")
) {
    return true;
} else if (
    hostname === "myntra.com" ||
    hostname.endsWith(".myntra.com")
) {
    return true;
} else {
    return false;
}
  }

  const handleSearch = async (event) => {
    event.preventDefault();
    
    if (!productUrl.trim()) {
      setError("Please enter a product URL");
      return;
    }
    
    
    
    const normalizedUrl = /^https?:\/\//i.test(productUrl.trim())
    ? productUrl.trim()
    : `https://${productUrl.trim()}`;
    
    const validurl=checkUrl(normalizedUrl);
    if(!validurl){
      setError("Please enter a valid Amazon, Flipkart, or Myntra product URL.");
      return
    }
    try {
      setLoading(true);
      setError("");
      setSuccessMessage("");

      setProductUrl(normalizedUrl);

      const data = await discoverProduct(normalizedUrl);
      console.log(data)
      setProduct(data.product);
      setTrackToken(data.trackToken);
      setPriceHistory([]);
    } catch (error) {
      setProduct(null);
      setPriceHistory([]);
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

  return (
    <main className="main-content">
      <section className="hero-section">
        <p className="eyebrow">SMART PRICE TRACKING</p>

        <h2>Find the best time to buy</h2>

        <p className="hero-description">
          Paste a product URL to view its current price and price history.
        </p>

        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            value={productUrl}
            onChange={(event) => setProductUrl(event.target.value)}
            placeholder="Paste a product URL..."
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        <p className="test-url">
          Test URL: https://www.amazon.in/dp/mock-iphone-15
        </p>
      </section>

      {error && <div className="message error">{error}</div>}

      {successMessage && (
        <div className="message success">{successMessage}</div>
      )}

      {product && (
        <section className="product-section">
          <div className="product-card">
            <div className="product-image-container">
              <img
                src={product.imageUrl}
                alt={product.title}
                className="product-image"
              />
            </div>

            <div className="product-details">
              <p className="store-name">{product.storeName}</p>

              <h3>{product.title}</h3>

              <p className="current-price">
                ₹{product.currentPrice?.toLocaleString("en-IN")}
              </p>

              <div className="target-price-section">
  <div className="target-price-header">
    <span>Set target price</span>
    <strong>
      ₹{targetPrice.toLocaleString("en-IN")}
    </strong>
  </div>

  <input
    type="range"
    min={1}
    max={product.currentPrice}
    value={targetPrice}
    onChange={(event) =>
      setTargetPrice(Number(event.target.value))
    }
    className="target-price-slider"
  />

  <div className="target-price-range">
    <span>₹1</span>
    <span>
      ₹{product.currentPrice.toLocaleString("en-IN")}
    </span>
  </div>

  <p className="target-price-description">
    We'll notify you when the price reaches ₹
    {targetPrice.toLocaleString("en-IN")} or lower.
  </p>
</div>
              <button
                type="button"
                className="track-button"
                onClick={handleTrackProduct}
                disabled={tracking}
              >
                {tracking ? "Tracking..." : "Track Product"}
              </button>
            </div>
          </div>

          <div className="history-card">
            <h3>Price History</h3>

            {priceHistory.length === 0 ? (
              <p>No price history available.</p>
            ) : (
              <div className="history-list">
                {priceHistory.map((record) => (
                  <div className="history-row" key={record._id}>
                    <span>
                      {new Date(record.recordedAt).toLocaleDateString(
                        "en-IN"
                      )}
                    </span>

                    <strong>
                      ₹{record.price.toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

export default Home;