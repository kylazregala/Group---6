import { useState } from "react";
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
  return (
    <>
      <header className="navbar">
        <div
          className="navbar-inner"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div className="navbar-brand-group">
            <button
              type="button"
              className="sidebar-toggle"
              aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
              aria-expanded={isSidebarOpen}
              aria-controls="app-sidebar"
              onClick={onToggleSidebar}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>

            <Link to="/" className="brand">
              <span className="brand-icon">🍴</span>
              <span className="brand-text">KaonTa</span>
            </Link>
          </div>

          {role === null ? (
            <nav
              className="nav-links guest-nav-links"
              aria-label="Main navigation"
            >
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
              <ThemeToggle />
            </nav>
          ) : (
            <nav className="nav-links" aria-label="Account actions">
              <ThemeToggle />
              <button
                type="button"
                className="register-button desktop-logout"
                onClick={onRequestLogout}
              >
                Logout
              </button>
            </nav>
          )}
        </div>
      </header>
    </>
  );
}

export default Navbar;
