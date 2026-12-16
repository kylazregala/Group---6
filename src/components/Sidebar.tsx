import { useState } from "react";
import { NavLink } from "react-router-dom";
import type { UserRole } from "../types";

type SidebarProps = {
  role: UserRole | null;
  username: string | null;
  onLogout: () => Promise<void> | void;
};

function Sidebar({ role, username, onLogout }: SidebarProps) {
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
      <aside className="sidebar-wrapper">
        <div className="sidebar-content">
          {/* GUEST */}
          {role === null && (
            <>
              <NavLink to="/register" className="register-button">
                Sign-up Now!
              </NavLink>
              <NavLink to="/browse-food" className="register-button">
                Browse Food
              </NavLink>
            </>
          )}

          {/* STUDENT */}
          {role === "student" && (
            <>
              <NavLink to="/" className="register-button">
                Hello, {username}!
              </NavLink>
              <NavLink to="/browse-food" className="register-button">
                Browse Food
              </NavLink>
              <NavLink to="/add-food" className="register-button">
                Add Food Entry
              </NavLink>
              <NavLink to="/manage-food" className="register-button">
                Manage Food Entries
              </NavLink>
              <button
                type="button"
                className="register-button"
                onClick={() => setShowLogoutConfirm(true)}
              >
                Logout
              </button>
            </>
          )}

          {/* ADMIN */}
          {role === "admin" && (
            <>
              <NavLink to="/admin-dashboard" className="register-button">
                Hello, Admin {username}!
              </NavLink>
              <NavLink to="/browse-food" className="register-button">
                Browse Food
              </NavLink>
              <NavLink to="/manage-food" className="register-button">
                Manage Food Entries
              </NavLink>

              <div className="sidebar-divider"></div>

              <p className="sidebar-label">ADMIN PANEL</p>

              <a href="/admin-dashboard#moderation" className="register-button">
                Approve Entries
              </a>

              <a href="/admin-dashboard#approved" className="register-button">
                Approved Entries
              </a>

              <button
                type="button"
                className="register-button"
                onClick={() => setShowLogoutConfirm(true)}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </aside>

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

export default Sidebar;