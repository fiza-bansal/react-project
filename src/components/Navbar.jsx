import { Link, NavLink, useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "../auth";

function Navbar({ isDarkMode, onToggleTheme, onLogout, isLoggedIn }) {
  const getLinkClass = ({ isActive }) => (isActive ? "active" : "");
  const user = isLoggedIn ? getCurrentUser() : null;
  const navigate = useNavigate();

  function handleLogout() {
    logoutUser();
    onLogout();
    navigate("/login");
  }

  return (
    <header className="navbar">

      {/* Logo */}
      <Link className="nav-logo" to="/">
        <span className="bracket">&#123;</span>
        Algo Arena
        <span className="bracket">&#125;</span>
      </Link>

      {/* Main Navigation */}
      <nav className="nav-links">
        <NavLink to="/" end className={getLinkClass}>
          Home
        </NavLink>

        <NavLink to="/problems" className={getLinkClass}>
          Problems
        </NavLink>

        <NavLink to="/skill-track" className={getLinkClass}>
          Skill Track
        </NavLink>

        <NavLink to="/battle" className={getLinkClass}>
          Battleground
        </NavLink>
      </nav>

      {/* Right Side Actions */}
      <div className="nav-actions">

        {user ? (
          <button type="button" className="nav-auth-btn" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <>
            <NavLink to="/login" className="nav-auth-btn">
              Login
            </NavLink>

            <NavLink to="/signup" className="nav-signup-btn">
              Sign Up
            </NavLink>
          </>
        )}

        <button
          type="button"
          className="theme-toggle"
          aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          onClick={onToggleTheme}
        >
          {isDarkMode ? "☀️" : "🌙"}
        </button>

      </div>
    </header>
  );
}

export default Navbar;