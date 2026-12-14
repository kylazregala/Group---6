
import type { UserRole } from "../types";

import AdminDashboard from "./Homes/AdminDashboard";
import HeroSection from "./Homes/HeroSection";
import StudentFavorites from "./Homes/StudentFavorites";
import QuickActions from "./Homes/QuickActions";

type HomeProps = {
  role: UserRole | null;
};

function Home({ role }: HomeProps) {
  // ADMIN LANDING PAGE
  if (role === "admin") {
    return <AdminDashboard />;
  }

  return (
    <main style={{ width: "100%", padding: "32px 5% 64px" }}>
      {/* GUEST LANDING PAGE */}
      {role === null && <HeroSection />}

      {/* STUDENT FAVORITES */}
      {role === "student" && <StudentFavorites />}

      {/* QUICK ACTION CARDS */}
      <QuickActions />
    </main>
  );
}

export default Home;
