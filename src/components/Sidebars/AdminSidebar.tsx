import { NavLink } from "react-router-dom";

type AdminSidebarProps = {
  username: string | null;
  onLogout: () => void;
};

function AdminSidebar({ username, onLogout }: AdminSidebarProps) {
  return (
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
  );
}

export default AdminSidebar;