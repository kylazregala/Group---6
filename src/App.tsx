import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { supabase } from "./lib/supabaseClient";
import type { UserRole, Profile } from "./types";
import { getUserProfile } from "./services/profileService";

// Layout components
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";
import ConfirmationModal from "./components/ConfirmationModal";

// Pages
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddFoodEntry from "./pages/AddFoodEntry";
import ManageFoodEntries from "./pages/ManageFoodEntries";
import About from "./pages/About";
import Contact from "./pages/Contact";

// Dashboard components
import StudentDashboard from "./components/Homes/StudentDashboard";
import GuestDashboard from "./components/Homes/GuestDashboard";
import AdminDashboard from "./components/Homes/AdminDashboard";

// =========================================
// DASHBOARD PATH
// =========================================

function getDashboardPath(role: UserRole | null): string {
  switch (role) {
    case "student":
      return "/student-dashboard";
    case "guest":
      return "/guest-dashboard";
    case "admin":
      return "/admin-dashboard";
    default:
      return "/login";
  }
}

// =========================================
// PROTECTED ROUTE
// =========================================

type ProtectedRouteProps = {
  role: UserRole | null;
  allowedRoles: UserRole[];
  loading: boolean;
  children: ReactNode;
};

function ProtectedRoute({
  role,
  allowedRoles,
  loading,
  children,
}: ProtectedRouteProps) {
  if (loading) {
    return <div className="info-message">Loading your dashboard...</div>;
  }

  if (role === null) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return <>{children}</>;
}

// =========================================
// MAIN APP
// =========================================

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState<UserRole | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // =========================================
  // AUTHENTICATION AND PROFILE
  // =========================================

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const loadUserProfile = async (userId: string) => {
      const currentRequest = ++requestId;

      try {
        const userProfile = await getUserProfile(userId);

        if (!active || currentRequest !== requestId) {
          return;
        }

        setProfile(userProfile);
        setRole(userProfile.role);
      } catch (error) {
        console.error("Error loading user profile:", error);

        if (!active || currentRequest !== requestId) {
          return;
        }

        setProfile(null);
        setRole(null);
      } finally {
        if (active && currentRequest === requestId) {
          setLoading(false);
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED") {
        return;
      }

      if (!session?.user) {
        requestId++;

        setProfile(null);
        setRole(null);
        setLoading(false);

        return;
      }

      setLoading(true);

      // Load profile after the Supabase auth callback.
      setTimeout(() => {
        if (active) {
          void loadUserProfile(session.user.id);
        }
      }, 0);
    });

    const checkSession = async () => {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (!active) {
          return;
        }

        if (session?.user) {
          await loadUserProfile(session.user.id);
        } else {
          setProfile(null);
          setRole(null);
          setLoading(false);
        }
      } catch (error) {
        console.error("Error checking session:", error);

        if (!active) {
          return;
        }

        setProfile(null);
        setRole(null);
        setLoading(false);
      }
    };

    void checkSession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Close the mobile sidebar whenever the page changes
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // =========================================
  // LOGOUT
  // =========================================

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setRole(null);
      setProfile(null);
      setShowLogoutModal(false);
      setIsSidebarOpen(false);

      navigate("/homepage", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // =========================================
  // SIDEBAR CONTROLS
  // =========================================

  const handleToggleSidebar = () => {
    setIsSidebarOpen((previous) => !previous);
  };

  // Guest accounts are stored as "guest" in App but use the public navbar.
  const sidebarRole: UserRole | null = role === "guest" ? null : role;

  const isLoggedIn = role === "student" || role === "admin";

  // =========================================
  // SIDEBAR VISIBILITY
  // =========================================

  // These pages never show the sidebar
  const alwaysHideSidebarPages = ["/", "/homepage", "/login", "/register"];

  // These pages show the sidebar only for logged-in users
  const sidebarWhenLoggedInPages = [
    "/browse-food",
    "/explore",
    "/about",
    "/contact",
  ];

  const hideSidebar =
    alwaysHideSidebarPages.includes(location.pathname) ||
    (!isLoggedIn && sidebarWhenLoggedInPages.includes(location.pathname));

  const isDashboardLayout = !hideSidebar;

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return <div className="info-message">Loading account...</div>;
  }

  // =========================================
  // APPLICATION ROUTES
  // =========================================

  return (
    <div
      className={`app-container${
        isDashboardLayout ? " authenticated-app" : ""
      }`}
    >
      <Navbar
        role={sidebarRole}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={handleToggleSidebar}
        onRequestLogout={() => setShowLogoutModal(true)}
      />

      {!hideSidebar && (
        <Sidebar
          role={sidebarRole}
          username={profile?.username ?? null}
          isOpen={isSidebarOpen}
          onRequestLogout={() => setShowLogoutModal(true)}
        />
      )}

      <main className="main-content">
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/homepage" replace />} />

            <Route
              path="/homepage"
              element={
                role === "student" ? (
                  <Navigate to="/student-dashboard" replace />
                ) : role === "admin" ? (
                  <Navigate to="/admin-dashboard" replace />
                ) : (
                  <Home role={null} />
                )
              }
            />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route
              path="/student-dashboard"
              element={
                <ProtectedRoute
                  role={role}
                  allowedRoles={["student"]}
                  loading={loading}
                >
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/guest-dashboard"
              element={
                <ProtectedRoute
                  role={role}
                  allowedRoles={["guest"]}
                  loading={loading}
                >
                  <GuestDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute
                  role={role}
                  allowedRoles={["admin"]}
                  loading={loading}
                >
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="/browse-food" element={<Explore />} />
            <Route path="/explore" element={<Explore />} />

            <Route
              path="/add-food"
              element={
                <ProtectedRoute
                  role={role}
                  allowedRoles={["student"]}
                  loading={loading}
                >
                  <AddFoodEntry />
                </ProtectedRoute>
              }
            />

            <Route
              path="/manage-food"
              element={
                <ProtectedRoute
                  role={role}
                  allowedRoles={["student", "admin"]}
                  loading={loading}
                >
                  <ManageFoodEntries />
                </ProtectedRoute>
              }
            />

            <Route path="/about" element={<About />} />

            <Route path="/contact" element={<Contact />} />

            <Route path="*" element={<Navigate to="/homepage" replace />} />
          </Routes>
        </div>

        <Footer />
      </main>

      <ConfirmationModal
        isOpen={showLogoutModal}
        title="Confirm Logout"
        message="Are you sure you want to log out?"
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutModal(false)}
      />
    </div>
  );
}

export default App;
