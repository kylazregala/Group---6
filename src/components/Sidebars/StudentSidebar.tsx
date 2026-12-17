
import { NavLink } from "react-router-dom";

type StudentSidebarProps = {
  username: string | null;
  onLogout: () => void;
};

function StudentSidebar({ username, onLogout }: StudentSidebarProps) {
  return (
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

      {/* Visible only on mobile layout */}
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

export default StudentSidebar;
