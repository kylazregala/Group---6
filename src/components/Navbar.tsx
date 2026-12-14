import { NavLink, Link } from "react-router-dom";
import { Utensils } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        <Utensils size={25} />
        <span>KaonTa</span>
      </NavLink>

      {/*<nav>
        <NavLink to="/">Home</NavLink>
        <a href="/#about">About</a>
        <a href="/#contact">Contact</a>
        <Link to="/login" className="login-link">
          Login
        </Link>
        <Link to="/register" className="register-button">
          Register
        </Link>
      </nav>*/}
      
    </header>
  );
}

export default Navbar;