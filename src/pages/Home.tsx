
import type { UserRole } from "../types";

import AdminDashboard from "../components/Homes/AdminDashboard";
import HeroSection from "../components/Homes/HeroSection";
import QuickActions from "../components/Homes/QuickActions";

type HomeProps = {
  role: UserRole | null;
};

function Home({ role }: HomeProps) {
  if (role === "admin") {
    return <AdminDashboard />;
  }

  return (
    <main className="home-page">
      <HeroSection />
      <QuickActions />
    </main>
  );
}

export default Home;
