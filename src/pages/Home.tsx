import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import type { UserRole, FoodEntry } from "../types";
import { getTopFoodEntries } from "../services/topFoodService";
import AdminDashboard from "./Homes/AdminDashboard";

type HomeProps = {
  role: UserRole | null;
};

function Home({ role }: HomeProps) {
  const [topFoods, setTopFoods] = useState<FoodEntry[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadingFoods, setLoadingFoods] = useState(false);

  useEffect(() => {
    if (role !== "student") return;

    async function loadTopFoods() {
      try {
        setLoadingFoods(true);

        const data = await getTopFoodEntries();
        setTopFoods(data);
      } catch (error) {
        console.error("Unable to retrieve top food entries:", error);
      } finally {
        setLoadingFoods(false);
      }
    }

    loadTopFoods();
  }, [role]);

  const nextFood = () => {
    setCurrentIndex((prev) => (prev === topFoods.length - 1 ? 0 : prev + 1));
  };

  const previousFood = () => {
    setCurrentIndex((prev) => (prev === 0 ? topFoods.length - 1 : prev - 1));
  };

  const currentFood = topFoods[currentIndex];

  return (
    <main style={{ width: "100%", padding: "32px 5% 64px" }}>
      {/* TOP DASHBOARD CARD */}
      {role === null && (
        <section
          style={{
            background: "#ffffff",
            border: "1px solid #e6dfd5",
            borderRadius: "16px",
            padding: "32px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: "28px",
            alignItems: "center",
            marginBottom: "28px",
          }}
        >
          <div>
            <span className="hero-label">WELCOME TO KAONTA</span>
            <h1 style={{ marginTop: "8px", marginBottom: "12px" }}>
              Gutom ka? <span>KaonTa!</span>
            </h1>
            <p style={{ marginBottom: "20px", lineHeight: 1.6 }}>
              Discover affordable meals around CTU Danao Campus, check student
              favorites, and manage your food entries in one place.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              <Link to="/browse-food" className="primary-btn">
                Browse Food Spots →
              </Link>
              {role === null && (
                <>
                  <Link
                    to="/register"
                    style={{
                      padding: "12px 18px",
                      color: "#b86b24",
                      background: "#fff8ef",
                      border: "1px solid #e3c29d",
                      borderRadius: "9px",
                      fontSize: "14px",
                      fontWeight: 600,
                    }}
                  >
                    Register
                  </Link>
                  <Link
                    to="/login"
                    style={{
                      padding: "12px 18px",
                      color: "#514a42",
                      background: "#faf8f5",
                      border: "1px solid #ded8ce",
                      borderRadius: "9px",
                      fontSize: "14px",
                      fontWeight: 600,
                    }}
                  >
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>

          <div
            style={{
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid #ece6dd",
              background: "#faf8f5",
            }}
          >
            <img
              src="https://images.cookjunkie.com/recipes/ab51de26fd2a7dcd30a858eb38995559fcf14970e3eab76ec583856e333e3ec4.jpg"
              alt="Filipino beef tapsilog with garlic rice and fried egg"
              style={{
                width: "100%",
                height: "240px",
                objectFit: "cover",
                display: "block",
              }}
            />
            <div style={{ padding: "12px 16px" }}>
              <strong style={{ display: "block", fontSize: "14px" }}>
                Budget Meals Around CTU Danao
              </strong>
              <span style={{ fontSize: "13px", color: "#6f675e" }}>
                Student-friendly prices and trusted spots
              </span>
            </div>
          </div>
        </section>
      )}

      {/* STUDENT FAVORITES CAROUSEL */}
      {role === "student" && (
        <section className="top-food-section" style={{ marginBottom: "28px" }}>
          <div className="section-heading">
            <span>STUDENT FAVORITES</span>
            <h2>Top 3 Most Tried Meals</h2>
            <p>
              Discover the food entries that fellow students have tried and
              confirmed.
            </p>
          </div>

          {loadingFoods ? (
            <p className="top-food-message">Loading student favorites...</p>
          ) : topFoods.length === 0 ? (
            <p className="top-food-message">
              No student favorites available yet.
            </p>
          ) : (
            <div className="top-food-carousel">
              <button
                type="button"
                className="carousel-arrow"
                onClick={previousFood}
                aria-label="Previous food entry"
              >
                &#10094;
              </button>

              <article className="top-food-card">
                <div className="top-food-image">
                  {currentFood.image_url ? (
                    <img
                      src={currentFood.image_url}
                      alt={currentFood.food_name}
                    />
                  ) : (
                    <div className="top-food-no-image">No image available</div>
                  )}

                  <span className="top-food-rank">
                    #{currentIndex + 1} Student Favorite
                  </span>
                </div>

                <div className="top-food-details">
                  <span className="top-food-category">
                    {currentFood.food_category}
                  </span>

                  <h3>{currentFood.food_name}</h3>

                  <p className="top-food-price">
                    ₱{currentFood.price.toFixed(2)}
                  </p>

                  <p>{currentFood.location_category}</p>

                  <p>📍 {currentFood.address_description}</p>

                  <p>
                    Entry by <strong>{currentFood.username}</strong>
                  </p>

                  <div className="top-food-count">
                    ♥ {currentFood.trial_count} student/s tried this
                  </div>

                  <Link to="/browse-food" className="primary-btn">
                    Explore Food Entries →
                  </Link>
                </div>
              </article>

              <button
                type="button"
                className="carousel-arrow"
                onClick={nextFood}
                aria-label="Next food entry"
              >
                &#10095;
              </button>
            </div>
          )}

          {!loadingFoods && topFoods.length > 0 && (
            <div className="carousel-indicators">
              {topFoods.map((food, index) => (
                <button
                  key={food.id}
                  type="button"
                  className={currentIndex === index ? "active" : ""}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Show food entry ${index + 1}`}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {role === "admin" && <AdminDashboard />}

      {/* QUICK ACTION CARDS */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "18px",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e6dfd5",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <h3 style={{ marginBottom: "8px" }}>Budget-Friendly</h3>
          <p
            style={{ fontSize: "14px", lineHeight: 1.55, marginBottom: "14px" }}
          >
            Find meals that fit your daily allowance between classes.
          </p>
          <Link
            to="/browse-food"
            style={{ color: "#b86b24", fontWeight: 600, fontSize: "14px" }}
          >
            Go to Browse Food →
          </Link>
        </div>

        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e6dfd5",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <h3 style={{ marginBottom: "8px" }}>Share a Spot</h3>
          <p
            style={{ fontSize: "14px", lineHeight: 1.55, marginBottom: "14px" }}
          >
            Know a great and affordable food spot? Submit a new entry here.
          </p>
          <Link
            to="/add-food"
            style={{ color: "#b86b24", fontWeight: 600, fontSize: "14px" }}
          >
            Add Food Entry →
          </Link>
        </div>

        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e6dfd5",
            borderRadius: "14px",
            padding: "22px",
          }}
        >
          <h3 style={{ marginBottom: "8px" }}>About & Contact</h3>
          <p
            style={{ fontSize: "14px", lineHeight: 1.55, marginBottom: "14px" }}
          >
            Learn more about KaonTa or reach out to the team on their dedicated
            pages.
          </p>
          <div
            style={{
              display: "flex",
              gap: "14px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            <Link to="/about" style={{ color: "#b86b24" }}>
              About Page →
            </Link>
            <Link to="/contact" style={{ color: "#b86b24" }}>
              Contact Page →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
