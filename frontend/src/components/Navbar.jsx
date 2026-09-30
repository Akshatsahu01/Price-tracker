import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link to="/" className="logo">
        PriceTrack
      </Link>

      <nav className="nav-links">
        <Link to="/">Home</Link>

        {user ? (
          <>
            <Link to="/tracked-products">Tracked products</Link>
            <span className="welcome-text">
              Hi, {user.name}
            </span>

            <button
              type="button"
              className="nav-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup" className="nav-button">
              Sign Up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;