import { NavLink } from "react-router-dom";

function GuestSidebar() {
  return (
    <>
      <NavLink to="/register" className="register-button">
        Sign-up Now!
      </NavLink>

      <NavLink to="/browse-food" className="register-button">
        Browse Food
      </NavLink>
    </>
  );
}

export default GuestSidebar;