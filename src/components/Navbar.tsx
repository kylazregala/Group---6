
import { Link, NavLink } from "react-router-dom";
import { Utensils } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <Utensils size={25} />
        <span>KaonTa</span>
      </Link>

      <nav>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/explore">Explore Food</NavLink>
        <Link to="/login" className="login-link">
          Login
        </Link>
        <Link to="/register" className="register-button">
          Get Started
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;
