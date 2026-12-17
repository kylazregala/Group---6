
import { Link, NavLink } from "react-router-dom";
import type { UserRole } from "../types";
import ThemeToggle from "./ThemeToggle";

type NavbarProps = {
  role: UserRole | null;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  onRequestLogout: () => void;
};

function Navbar({
  role,
  isSidebarOpen,
  onToggleSidebar,
  onRequestLogout,
}: NavbarProps) {
  const closeSidebar = () => {
    if (isSidebarOpen) {
      onToggleSidebar();
    }
  };

  const navLinks = [
    { to: "/", label: "Home", end: true },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
    { to: "/login", label: "Login" },
    { to: "/register", label: "Register" },
  ];

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">

          {/* Mobile Hamburger */}
          <button
            type="button"
            className="sidebar-toggle"
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
            aria-expanded={isSidebarOpen}
            aria-controls="mobile-navigation"
            onClick={onToggleSidebar}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* KaonTa Logo */}
          <Link to="/" className="brand" onClick={closeSidebar}>
            <span className="brand-icon">🍴</span>
            <span className="brand-text">KaonTa</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="navbar-actions">
            <nav className="nav-links" aria-label="Main navigation">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""} ${
                      link.to === "/register" ? "nav-cta" : ""
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              {role !== null && (
                <button
                  type="button"
                  className="desktop-logout"
                  onClick={onRequestLogout}
                >
                  Logout
                </button>
              )}
            </nav>

            {/* Theme Toggle */}
            <div className="navbar-theme-toggle">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div
        className={`mobile-sidebar-overlay ${
          isSidebarOpen ? "show" : ""
        }`}
        onClick={closeSidebar}
        aria-hidden={!isSidebarOpen}
      >
        <aside
          id="mobile-navigation"
          className={`mobile-sidebar ${isSidebarOpen ? "open" : ""}`}
          onClick={(event) => event.stopPropagation()}
          aria-label="Mobile navigation"
        >
          <div className="mobile-sidebar-header">
            <Link
              to="/"
              className="mobile-sidebar-brand"
              onClick={closeSidebar}
            >
              🍴 KaonTa
            </Link>

            <button
              type="button"
              className="mobile-sidebar-close"
              onClick={closeSidebar}
              aria-label="Close menu"
            >
              ×
            </button>
          </div>

          <nav className="mobile-sidebar-links">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `mobile-sidebar-link ${isActive ? "active" : ""}`
                }
              >
                {link.label}
              </NavLink>
            ))}

            {role !== null && (
              <button
                type="button"
                className="mobile-sidebar-logout"
                onClick={() => {
                  closeSidebar();
                  onRequestLogout();
                }}
              >
                Logout
              </button>
            )}
          </nav>
        </aside>
      </div>
    </>
  );
}

export default Navbar;
