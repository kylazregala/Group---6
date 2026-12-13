import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    //<div className="sidebar-layout">
      <aside className="sidebar-wrapper">
        <div className="sidebar-content">
          <NavLink to="/register" className="register-button">
            Sign-up Now!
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
          <NavLink to="/logout" className="register-button">
            Logout
          </NavLink>
        </div>
      </aside>
    //</div>
  );
}

export default Sidebar;
