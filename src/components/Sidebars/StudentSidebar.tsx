
import { NavLink } from "react-router-dom";

type StudentSidebarProps = {
  username: string | null;
};

function StudentSidebar({ username }: StudentSidebarProps) {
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
    </>
  );
}

export default StudentSidebar;
