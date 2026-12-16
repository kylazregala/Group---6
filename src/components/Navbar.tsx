import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import type { UserRole } from "../types";
import ThemeToggle from "./ThemeToggle";

type NavbarProps = {
  role: UserRole | null;
  onLogout: () => Promise<void> | void;
};

function Navbar({ role, onLogout }: NavbarProps) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleConfirmLogout = async () => {
    try {
      setLoggingOut(true);
      await onLogout();
      setShowLogoutConfirm(false);
    } finally {
      setLoggingOut(false);
    }
  };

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
          <Link
            to="/"
            className="brand"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            <span className="brand-icon" aria-hidden="true">
              🍴
            </span>
            <span className="brand-text">KaonTa</span>
          </Link>

          {role === null ? (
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
              <ThemeToggle />
            </nav>
          ) : (
            <nav
              className="nav-links"
              aria-label="Account actions"
              style={{
                display: "flex",
                alignItems: "center",
                marginLeft: "auto",
                flexShrink: 0,
                gap: "12px",
              }}
            >
              <ThemeToggle />
              <button
                type="button"
                className="register-button"
                onClick={() => setShowLogoutConfirm(true)}
                style={{
                  width: "auto",
                  padding: "8px 18px",
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                }}
              >
                Logout
              </button>
            </nav>
          )}
        </div>
      </header>

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogoutConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          onClick={() => !loggingOut && setShowLogoutConfirm(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.45)",
            display: "grid",
            placeItems: "center",
            padding: "16px",
            zIndex: 999,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "380px",
              background: "#ffffff",
              borderRadius: "14px",
              padding: "24px",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.18)",
              textAlign: "center",
            }}
          >
            <h3
              id="logout-modal-title"
              style={{ margin: "0 0 8px", fontSize: "20px" }}
            >
              Confirm Logout
            </h3>
            <p style={{ margin: "0 0 20px", fontSize: "14px", opacity: 0.8 }}>
              Are you sure you want to log out of your KaonTa account?
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "12px",
              }}
            >
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                disabled={loggingOut}
                style={{
                  padding: "10px 18px",
                  borderRadius: "8px",
                  border: "1px solid #d6cfc7",
                  background: "#ffffff",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                disabled={loggingOut}
                className="register-button"
                style={{
                  width: "auto",
                  padding: "10px 18px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                {loggingOut ? "Logging out..." : "Yes, Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;