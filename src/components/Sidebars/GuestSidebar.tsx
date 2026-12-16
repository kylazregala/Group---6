import { NavLink } from "react-router-dom";

function GuestSidebar() {
  return (
    <>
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
    </>
  );
}

export default GuestSidebar;
