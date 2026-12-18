import { Link, NavLink } from "react-router-dom";
import type { UserRole } from "../types";

type SidebarProps = {
  role: UserRole | null;
  username: string | null;
  isOpen: boolean;
  onRequestLogout: () => void;
};

type SidebarLink = {
  to: string;
  label: string;
};

function getLinks(role: UserRole | null): SidebarLink[] {
  if (role === "student") {
    return [
      { to: "/browse-food", label: "Browse Food" },
      { to: "/add-food", label: "Add Food Entry" },
      { to: "/manage-food", label: "Manage Food Entries" },
    ];
  }

  if (role === "admin") {
    return [
      { to: "/admin-dashboard", label: "Dashboard" },
      { to: "/browse-food", label: "Browse Food" },
      { to: "/manage-food", label: "Manage Food Entries" },
    ];
  }

  return [];
}

function Sidebar({
  role,
  username,
  isOpen,
  onRequestLogout,
}: SidebarProps) {
  if (role !== "student" && role !== "admin") {
    return null;
  }

  const links = getLinks(role);

  return (
    <aside
      className={`sidebar-wrapper ${isOpen ? "is-open" : ""}`}
      aria-label="Sidebar navigation"
    >
      <div className="sidebar-content">
        <Link
          to={role === "admin" ? "/admin-dashboard" : "/student-dashboard"}
          style={{cursor:"pointer"}}
          className="sidebar-greeting">
          Hello, {username ?? "there"}!
        </Link>

        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="sidebar-logout-button"
          onClick={onRequestLogout}
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;