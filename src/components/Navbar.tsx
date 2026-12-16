import { Link, NavLink } from "react-router-dom";
import type { UserRole } from "../types";

type NavbarProps = {
  role: UserRole | null;
};

function Navbar({ role }: NavbarProps) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon" aria-hidden="true">
            🍴
          </span>
          <span className="brand-text">KaonTa</span>
        </Link>

        {role === null && (
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Contact
            </NavLink>
            <NavLink
              to="/login"
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              Login
            </NavLink>
            <NavLink
              to="/register"
              className={({ isActive }) =>
                isActive ? "nav-link nav-cta active" : "nav-link nav-cta"
              }
            >
              Register
            </NavLink>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Navbar;