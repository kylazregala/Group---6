import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddFoodEntry from "./pages/AddFoodEntry";

function App() {
  return (
    <>
      <Navbar />
      <div className="sidebar-layout">
        <Sidebar />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/browse-food" element={<Explore />} />
            <Route path="/add-food" element={<AddFoodEntry />} />
            <Route
              path="/manage-food"
              element={"Page File Not Available Yet. To be fixed to be hidden from guests."}
            />
            <Route path="/logout" element={"Page File Not Available Yet"} />
          </Routes>
        </main>
      </div>

      <Footer />
    </>
  );
}

export default App;
