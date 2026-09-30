import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { getTrackedProducts } from "../services/productApi";
import { useAuth } from "../context/AuthContext";
import PriceChart from "../components/PriceChart";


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


  // Authentication is still loading
  if (authLoading) {
    return <p>Loading...</p>;
  }


  // User is not logged in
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

          <p>
            Keep an eye on prices you are waiting to move.
          </p>
        </div>

        <Link to="/" className="secondary-button">
          Discover a Product
        </Link>
      </section>


      {/* Loading */}
      {loading && (
        <p className="page-status">
          Loading your tracked products...
        </p>
      )}


      {/* Error */}
      {error && (
        <div className="message error">
          {error}
        </div>
      )}


      {/* Empty watchlist */}
      {!loading && !error && products.length === 0 && (
        <section className="empty-state">
          <h2>Your watchlist is empty</h2>

          <p>
            Discover a product and select Track Product to add it here.
          </p>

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
              firstPrice !== undefined &&
              firstPrice > product.currentPrice;

            const priceDifference =
              firstPrice !== undefined
                ? Math.abs(firstPrice - product.currentPrice)
                : 0;


            return (
              <article
                className="tracked-card"
                key={item.trackingId}
              >

                {/* Store */}
                <div className="tracked-card-topline">
                  <span className="store-name">
                    {product.storeName}
                  </span>

                  <span className="history-count">
                    {history.length} records
                  </span>
                </div>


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
                      Previous price:{" "}
                      {formatPrice(product.previousPrice)}
                    </p>
                  </div>

                </div>


                {/* Price history */}
                {history.length > 0 && (
  <div className="history-panel">

    <div className="history-heading">

      <h3>Price History</h3>

      {priceDifference !== 0 && (
        <span
          className={
            priceDropped
              ? "price-down"
              : "price-up"
          }
        >
          {priceDropped ? "↓" : "↑"}{" "}
          {formatPrice(Math.abs(priceDifference))}
        </span>
      )}

    </div>


    <PriceChart history={history} />


    <div className="recent-history">

      <h4>Recent prices</h4>

      {history.slice(-4).map((record) => (

        <div
          className="history-row"
          key={record._id}
        >

          <span>
            {formatDate(record.recordedAt)}
          </span>

          <strong>
            {formatPrice(record.price)}
          </strong>

        </div>

      ))}

    </div>

  </div>
)}

              </article>
            );
          })}

        </section>
      )}

    </main>
  );
}

export default TrackedProducts;