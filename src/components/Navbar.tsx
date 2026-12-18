import { Link, NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import type { UserRole } from "../types";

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
  const isLoggedIn = role === "student" || role === "admin";

  const closeSidebar = () => {
    if (isSidebarOpen) {
      onToggleSidebar();
    }
  };

  const navLinks = [
    { to: "/homepage", label: "Home", end: true },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
    { to: "/login", label: "Login" },
    { to: "/register", label: "Register" },
  ];

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <button
            type="button"
            className="sidebar-toggle"
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
            aria-expanded={isSidebarOpen}
            onClick={onToggleSidebar}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <Link
            to={
              role === "student"
                ? "/student-dashboard"
                : role === "admin"
                  ? "/admin-dashboard"
                  : "/homepage"
            }
            className="brand"
            onClick={closeSidebar}
          >
            <span className="brand-icon">🍴</span>
            <span className="brand-text">KaonTa</span>
          </Link>

          <div className="navbar-actions">
            {!isLoggedIn && (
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
              </nav>
            )}

            {isLoggedIn && (
              <button
                type="button"
                className="desktop-logout"
                onClick={onRequestLogout}
              >
                Logout
              </button>
            )}

            <div className="navbar-theme-toggle">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile navigation for guests */}
      {!isLoggedIn && (
        <div
          className={`mobile-sidebar-overlay ${isSidebarOpen ? "show" : ""}`}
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
                to="/homepage"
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
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}

export default Navbar;
