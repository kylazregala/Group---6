import { NavLink, Link } from "react-router-dom";
import { Utensils } from "lucide-react";
import type { UserRole } from "../types";

type NavbarProps = {
  role: UserRole | null;
};

function Navbar({ role }: NavbarProps) {
  return (
    <header
      className="navbar"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <NavLink to="/" className="brand">
        <Utensils size={25} />
        <span>KaonTa</span>
      </NavLink>

      <nav>
        {role === null ? (
          <>
            <NavLink to="/">Home</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <Link to="/login" className="login-link">
              Login
            </Link>
            <Link to="/register" className="register-button">
              Register
            </Link>
          </>
        ) : (
          <>
            <NavLink to="/">Dashboard</NavLink>
            <NavLink to="/browse-food">Browse</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;