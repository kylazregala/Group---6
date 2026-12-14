import type { UserRole } from "../types";

import GuestSidebar from "./Sidebars/GuestSidebar";
import StudentSidebar from "./Sidebars/StudentSidebar";
import AdminSidebar from "./Sidebars/AdminSidebar";

type SidebarProps = {
  role: UserRole | null;
  username: string | null;
  onLogout: () => void;
};

function Sidebar({ role, username, onLogout }: SidebarProps) {
  return (
    <aside className="sidebar-wrapper">
      <div className="sidebar-content">
        {role === null && <GuestSidebar />}

        {role === "student" && (
          <StudentSidebar username={username} onLogout={onLogout} />
        )}

        {role === "admin" && (
          <AdminSidebar username={username} onLogout={onLogout} />
        )}
      </div>
    </aside>
  );
}

export default Sidebar;