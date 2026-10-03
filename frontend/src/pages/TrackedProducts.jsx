import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  getTrackedProducts,
  removeTrackedProduct,
  updateTargetPrice,
} from "../services/productApi";
import { useAuth } from "../context/AuthContext";
import PriceChart from "../components/PriceChart";

import "./TrackedProducts.css";

// Format price like ₹1,499
const formatPrice = (price) => {
  if (price === null || price === undefined) {
    return "Not available";
  }

  return `₹${Number(price).toLocaleString("en-IN")}`;
};

// Format date like 28 Sep
const formatDate = (date) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

function TrackedProducts() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editTargetPrice, setEditTargetPrice] = useState(0);
  const [savingTarget, setSavingTarget] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);



  // Fetch tracked products
  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      navigate("/login");
      return;
    }

    const fetchProducts = async () => {
      try {
        setLoading(true);

        const token = localStorage.getItem("token");
        const data = await getTrackedProducts(token);

        setProducts(data.products || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [user, authLoading, navigate]);

  const handleEditTarget = (item) => {
    const currentPrice = Number(item.product.currentPrice);
    const targetPrice = Number(item.targetPrice);

    setEditingId(item.trackingId);

    // Keep the slider inside its valid range.
    if (currentPrice > 0) {
      setEditTargetPrice(Math.min(Math.max(targetPrice, 1), currentPrice));
    } else {
      setEditTargetPrice(Math.max(targetPrice, 1));
    }

    setError("");
  };

  const handleSaveTarget = async (trackingId) => {
    const newTargetPrice = Number(editTargetPrice);

    if (!newTargetPrice || newTargetPrice <= 0) {
      setError("Please select a valid target price.");
      return;
    }

    try {
      setSavingTarget(true);
      setError("");

      const token = localStorage.getItem("token");

      await updateTargetPrice(trackingId, newTargetPrice, token);

      // Update the product in local state.
      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item.trackingId === trackingId
            ? {
                ...item,
                targetPrice: newTargetPrice,
              }
            : item,
        ),
      );

      setEditingId(null);
      setEditTargetPrice(0);
    } catch (error) {
      setError(error.message);
    } finally {
      setSavingTarget(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditTargetPrice(0);
    setError("");
  };

const handleRemoveClick = (trackingId) => {
  setConfirmRemoveId(trackingId);
  setError("");
};

const handleRemoveProduct = async (item) => {
  try {
    setRemovingId(item.trackingId);
    setError("");

    const token = localStorage.getItem("token");

    await removeTrackedProduct(
      item.trackingId,
      token
    );

    setProducts((currentProducts) =>
      currentProducts.filter(
        (currentItem) =>
          currentItem.trackingId !== item.trackingId
      )
    );

    setConfirmRemoveId(null);
  } catch (error) {
    setError(error.message);
  } finally {
    setRemovingId(null);
  }
};

  // Authentication is still loading.
  if (authLoading) {
    return <p>Loading...</p>;
  }

  // User is not logged in.
  if (!user) {
    return null;
  }

  return (
    <main className="tracked-page">
      {/* Header */}
      <section className="tracked-header">
        <div>
          <p className="eyebrow">YOUR WATCHLIST</p>

          <h1>Tracked Products</h1>

          <p>Keep an eye on prices you are waiting to move.</p>
        </div>

        <Link to="/" className="secondary-button">
          Discover a Product
        </Link>
      </section>

      {/* Loading */}
      {loading && (
        <p className="page-status">Loading your tracked products...</p>
      )}

      {/* Error */}
      {error && <div className="message error">{error}</div>}

      {/* Empty watchlist */}
      {!loading && !error && products.length === 0 && (
        <section className="empty-state">
          <h2>Your watchlist is empty</h2>

          <p>Discover a product and select Track Product to add it here.</p>

          <Link to="/" className="nav-button">
            Find a Product
          </Link>
        </section>
      )}

      {/* Products */}
      {!loading && !error && products.length > 0 && (
        <section className="tracked-grid">
          {products.map((item) => {
            const product = item.product;
            const history = item.priceHistory || [];

            const firstPrice = history[0]?.price;

            const priceDropped =
              firstPrice !== undefined && firstPrice > product.currentPrice;

            const priceDifference =
              firstPrice !== undefined
                ? Math.abs(firstPrice - product.currentPrice)
                : 0;

            const currentPrice = Number(product.currentPrice);
         

            return (
              <article className="tracked-card" key={item.trackingId}>
                {/* Store */}
                <div className="tracked-card-topline">
                  <span className="store-name">{product.storeName}</span>

                  <div className="tracked-card-actions">

                    <button
                      type="button"
                      className="remove-tracked-button"
                      onClick={() => handleRemoveClick(item.trackingId)}
                      disabled={removingId === item.trackingId}
                    >
                      {removingId === item.trackingId
                        ? "Untracking..."
                        : "Untrack"}
                    </button>
                  </div>
                </div>

                {confirmRemoveId === item.trackingId && (
  <div className="remove-confirmation">
    <p>
      Stop tracking this product?
    </p>

    <div className="remove-confirmation-actions">
      <button
        type="button"
        className="cancel-remove-button"
        onClick={() => setConfirmRemoveId(null)}
        disabled={removingId === item.trackingId}
      >
        Cancel
      </button>

      <button
        type="button"
        className="confirm-remove-button"
        onClick={() => handleRemoveProduct(item)}
        disabled={removingId === item.trackingId}
      >
        {removingId === item.trackingId
          ? "Removing..."
          : "Yes"}
      </button>
    </div>
  </div>
)}

                {/* Product information */}
                <div className="tracked-product-summary">
                  <div className="tracked-image-container">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="tracked-image"
                      />
                    ) : (
                      <span>No image</span>
                    )}
                  </div>

                  <div>
                    <h2>{product.title}</h2>

                    <p className="tracked-price">
                      {formatPrice(product.currentPrice)}
                    </p>

                    <p className="tracked-previous-price">
                      Previous price: {formatPrice(product.previousPrice)}
                    </p>
                  </div>
                </div>

                {/* Target price */}
                {editingId === item.trackingId ? (
                  <div className="target-price-edit">
                    <div className="target-price-edit-header">
                      <div>
                        <span className="target-price-label">Target Price</span>

                        <p className="target-price-edit-help">
                          Move the slider to choose your target.
                        </p>
                      </div>

                      <strong className="edit-target-price-value">
                        {formatPrice(editTargetPrice)}
                      </strong>
                    </div>

                    <input
                      type="range"
                      min="1"
                      max={currentPrice > 0 ? currentPrice : 1}
                      value={editTargetPrice}
                      onChange={(event) => {
                        setEditTargetPrice(Number(event.target.value));
                      }}
                      className="edit-target-price-slider"
                      disabled={currentPrice <= 0 || savingTarget}
                    />

                    <div className="edit-target-price-range">
                      <span>₹1</span>

                      <span>{formatPrice(currentPrice)}</span>
                    </div>

                    <div className="target-price-actions">
                      <button
                        type="button"
                        className="cancel-target-button"
                        onClick={handleCancelEdit}
                        disabled={savingTarget}
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        className="save-target-button"
                        onClick={() => handleSaveTarget(item.trackingId)}
                        disabled={savingTarget || currentPrice <= 0}
                      >
                        {savingTarget ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="target-price-section">
                    <div>
                      <span className="target-price-label">Target Price</span>

                      <strong className="target-price-value">
                        {formatPrice(item.targetPrice)}
                      </strong>
                    </div>

                    <button
                      type="button"
                      className="edit-target-button"
                      onClick={() => handleEditTarget(item)}
                    >
                      Edit
                    </button>
                  </div>
                )}

                {/* Price history */}
                <div className="history-panel">
                  <div className="history-heading">
                    <h3>Price History</h3>

                    {priceDifference !== 0 && (
                      <span
                        className={priceDropped ? "price-down" : "price-up"}
                      >
                        {priceDropped ? "↓" : "↑"}{" "}
                        {formatPrice(Math.abs(priceDifference))}
                      </span>
                    )}
                  </div>

                  <PriceChart history={history} />

                  {history.length > 0 && (
                    <div className="recent-history">
                      <h4>Recent prices</h4>

                      {history.slice(-4).map((record) => (
                        <div className="history-row" key={record._id}>
                          <span>{formatDate(record.recordedAt)}</span>

                          <strong>{formatPrice(record.price)}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default TrackedProducts;
