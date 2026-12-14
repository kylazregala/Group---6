import { NavLink } from "react-router-dom";
import type { UserRole } from "../types";

type SidebarProps = {
  role: UserRole | null;
  username: string | null;
  onLogout: () => void;
};

function Sidebar({ role, username, onLogout }: SidebarProps) {
  return (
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
              onClick={onLogout}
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
              onClick={onLogout}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
