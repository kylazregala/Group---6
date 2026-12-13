import { NavLink } from "react-router-dom";
import { Utensils } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        <Utensils size={25} />
        <span>KaonTa</span>
      </NavLink>
    </header>
  );
}

export default Navbar;
