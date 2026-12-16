
import type { UserRole } from "../types";
import GuestSidebar from "./Sidebars/GuestSidebar";
import StudentSidebar from "./Sidebars/StudentSidebar";
import AdminSidebar from "./Sidebars/AdminSidebar";

type SidebarProps = {
  role: UserRole | null;
  username: string | null;
  isOpen: boolean;
  onRequestLogout: () => void;
};

function Sidebar({ role, username, isOpen, onRequestLogout}: SidebarProps) {
  return (
    <aside
      className={`sidebar-wrapper mobile-drawer ${
        role === null ? "guest-mobile-drawer" : ""
      } ${isOpen ? "is-open" : ""}`}
    >
      <div
        className="sidebar-content"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          height: "auto",
        }}
      >
        {role === null && <GuestSidebar />}

        {role === "student" && (
          <StudentSidebar username={username} onLogout={onRequestLogout} />
        )}

        {role === "admin" && (
          <AdminSidebar username={username} onLogout={onRequestLogout} />
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
