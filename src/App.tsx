import { useEffect, useState } from "react";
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

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";
import ConfirmationModal from "./components/ConfirmationModal";

import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddFoodEntry from "./pages/AddFoodEntry";
import ManageFoodEntries from "./pages/ManageFoodEntries";
import AdminDashboard from "./components/Homes/AdminDashboard";
import About from "./pages/About";
import Contact from "./pages/Contact";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState<UserRole | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Hide sidebar on guest-accessible landing and authentication pages.
  const hideSidebar =
    role === null &&
    ["/", "/login", "/register", "/about", "/contact", "/browse-food"].includes(
      location.pathname,
    );

  const handleRequestLogout = () => {
    setShowLogoutConfirm(true);
  };

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    let active = true;
    let authCheckId = 0;

    async function getUserRole(userId: string, requestId: number) {
      try {
        const data = await getUserProfile(userId);

        if (!active || requestId !== authCheckId) return;

        setProfile(data);
        setRole(data.role);
      } catch (error) {
        if (!active || requestId !== authCheckId) return;

        console.error("Unable to retrieve user profile:", error);

        setRole(null);
        setProfile(null);
      } finally {
        if (active && requestId === authCheckId) {
          setLoading(false);
        }
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Token refreshes do not require reloading the user's profile.
      if (event === "TOKEN_REFRESHED") return;

      const requestId = ++authCheckId;

      if (!session?.user) {
        setRole(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      void getUserRole(session.user.id, requestId);
    });

    // Check the existing session.
    const initialRequestId = authCheckId;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active || initialRequestId !== authCheckId) return;

      if (error) {
        console.error("Session error:", error);

        setRole(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      const userId = data.session?.user.id;

      if (!userId) {
        setRole(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      const requestId = ++authCheckId;
      void getUserRole(userId, requestId);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Logout error:", error);
        return;
      }

      setRole(null);
      setProfile(null);

      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const handleConfirmLogout = async () => {
    await handleLogout();
    setShowLogoutConfirm(false);
  };

  if (loading) {
    return <p className="info-message">Loading account...</p>;
  }

  return (
    <>
      {/* LOGOUT CONFIRMATION MODAL */}
      <ConfirmationModal
        isOpen={showLogoutConfirm}
        title="Confirm Logout"
        message="Are you sure you want to log out of your KaonTa account?"
        confirmText="Yes, Logout"
        cancelText="Cancel"
        isLoading={loggingOut}
        loadingText="Logging out..."
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />

      <Navbar
        role={role}
        isSidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onRequestLogout={handleRequestLogout}
      />

      <div className={`sidebar-layout ${hideSidebar ? "no-sidebar" : ""}`}>
        {(!hideSidebar || role === null) && (
          <>
            <Sidebar
              role={role}
              username={profile?.username ?? null}
              isOpen={sidebarOpen}
              onRequestLogout={handleRequestLogout}
            />

            {role !== null && sidebarOpen && (
              <button
                type="button"
                className="sidebar-overlay"
                aria-label="Close sidebar"
                onClick={() => setSidebarOpen(false)}
              />
            )}
          </>
        )}

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home role={role} />} />

            {/* Registration stays visible even if Supabase
                temporarily creates a session. */}
            <Route path="/register" element={<Register />} />

            {/* Logged-in users cannot access the login page. */}
            <Route
              path="/login"
              element={role ? <Navigate to="/" replace /> : <Login />}
            />

            <Route path="/browse-food" element={<Explore />} />

            <Route
              path="/add-food"
              element={
                role === "student" ? (
                  <AddFoodEntry />
                ) : (
                  <Navigate
                    to={role === "admin" ? "/admin-dashboard" : "/login"}
                    replace
                  />
                )
              }
            />

            <Route path="/about" element={<About />} />

            <Route path="/contact" element={<Contact />} />

            <Route
              path="/manage-food"
              element={
                role === "student" || role === "admin" ? (
                  <ManageFoodEntries />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />

            <Route
              path="/admin-dashboard"
              element={
                role === "admin" ? (
                  <AdminDashboard />
                ) : (
                  <Navigate to={role === "student" ? "/" : "/login"} replace />
                )
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <Footer />
        </main>
      </div>
    </>
  );
}

export default App;
