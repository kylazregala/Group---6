import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import { supabase } from "./lib/supabaseClient";
import type { UserRole, Profile } from "./types";
import { getUserProfile } from "./services/profileService";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddFoodEntry from "./pages/AddFoodEntry";
import ManageFoodEntries from "./pages/ManageFoodEntries";
import AdminDashboard from "./pages/Homes/AdminDashboard";
import About from "./pages/About";
import Contact from "./pages/Contact";

function App() {
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function getUserRole(userId: string | null) {
      if (!userId) {
        if (active) {
          setRole(null);
          setProfile(null);
          setLoading(false);
        }
        return;
      }

      try {
        const data = await getUserProfile(userId);

        if (!active) return;

        setProfile(data);
        setRole(data.role);
      } catch (error) {
        if (!active) return;

        console.error("Unable to retrieve user profile:", error);
        setRole(null);
        setProfile(null);
      }

      setLoading(false);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setRole(null);
        setProfile(null);
        setLoading(false);
      } else {
        getUserRole(session.user.id);
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Session error:", error);
        if (active) {
          setRole(null);
          setProfile(null);
          setLoading(false);
        }
        return;
      }

      getUserRole(data.session?.user.id ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error);
      return;
    }

    setRole(null);
    setProfile(null);
    navigate("/", { replace: true });
  };

  if (loading) {
    return <p>Loading account...</p>;
  }

  return (
    <>
      <Navbar role={role} />

      <div className="sidebar-layout">
        <Sidebar
          role={role}
          username={profile?.username ?? null}
          onLogout={handleLogout}
        />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home role={role} />} />

            <Route
              path="/register"
              element={role ? <Navigate to="/" replace /> : <Register />}
            />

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