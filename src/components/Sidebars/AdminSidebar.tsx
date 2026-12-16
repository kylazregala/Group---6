import { NavLink } from "react-router-dom";

type AdminSidebarProps = {
  username: string | null;
  onLogout: () => void;
};

function AdminSidebar({ username, onLogout }: AdminSidebarProps) {
  return (
    <>
      <NavLink to="/" className="register-button">
        Hello, Admin {username}!
      </NavLink>

      <NavLink to="/browse-food" className="register-button">
        Browse Food
      </NavLink>

      <NavLink to="/manage-food" className="register-button">
        Manage Food Entries
      </NavLink>

      <NavLink to="/admin-dashboard#approved" className="register-button">
        Approved Entries
      </NavLink>

      <button
        type="button"
        className="register-button mobile-logout"
        onClick={onLogout}
      >
        Logout
      </button>
    </>
  );
}

export default AdminSidebar;
