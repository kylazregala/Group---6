import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import type { UserRole, FoodEntry } from "../types";
import { getTopFoodEntries } from "../services/topFoodService";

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
    <main>
      {/* HERO / DASHBOARD SECTION */}
      {role === null && (
        <section className="hero">
          <div className="hero-content">
            <span className="hero-label">AFFORDABLE FOOD DISCOVERY</span>

            <h1>
              Gutom ka?
              <br />
              <span>KaonTa!</span>
            </h1>

            <p>
              Discover affordable food spots around CTU Danao Campus. Find
              delicious meals that fit your budget and enjoy recommendations
              from fellow students.
            </p>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                alignItems: "center",
              }}
            >
              <Link to="/browse-food" className="primary-btn">
                Explore Food Spots →
              </Link>
              <Link
                to="/register"
                style={{
                  padding: "13px 22px",
                  color: "#b86b24",
                  background: "#fff8ef",
                  border: "1.5px solid #b86b24",
                  borderRadius: "9px",
                  fontSize: "14px",
                  fontWeight: 600,
                }}
              >
                Create Account
              </Link>
            </div>

            <div className="hero-note">
              <span>Affordable meals</span>
              <span>•</span>
              <span>Student reviews</span>
              <span>•</span>
              <span>Local food spots</span>
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.cookjunkie.com/recipes/ab51de26fd2a7dcd30a858eb38995559fcf14970e3eab76ec583856e333e3ec4.jpg"
              alt="Filipino beef tapsilog with garlic rice and fried egg"
            />

            <div className="image-caption">
              <span>Filipino favorites, all in one place.</span>
              <strong>Good food, affordable prices!</strong>
            </div>
          </div>
        </section>
      )}

      {/* STUDENT FAVORITES CAROUSEL */}
      {role === "student" && (
        <section className="top-food-section">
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

      {/* ABOUT SECTION */}
      <section id="about" className="features">
        <div className="section-heading">
          <span>ABOUT KAONTA</span>
          <h2>Built by students, for CTU Danao students.</h2>
          <p>
            KaonTa is a student-driven food discovery platform designed to help
            Technologists locate budget-friendly meals, hidden carenderias, and
            verified student favorites inside and outside CTU Danao Campus.
          </p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">₱</div>
            <h3>Budget-Friendly</h3>
            <p>
              Filter meals based on your daily allowance so you never overspend
              between classes.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📍</div>
            <h3>Landmark-Based</h3>
            <p>
              Easily find stalls inside and outside campus using familiar
              student landmarks.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">✅</div>
            <h3>Student-Verified</h3>
            <p>
              Real "I've Tried This!" confirmations from fellow students help
              you pick trusted spots.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section
        id="contact"
        style={{
          width: "100%",
          padding: "75px 7%",
          background: "#fffdf9",
          borderTop: "1px solid #eee8df",
        }}
      >
        <div className="section-heading">
          <span>CONTACT US</span>
          <h2>Have questions or suggestions?</h2>
          <p>
            Reach out to the KaonTa development team for inquiries, feedback, or
            food entry concerns.
          </p>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">🏫</div>
            <h3>Campus Location</h3>
            <p>
              Cebu Technological University – Danao Campus, Sabang, Danao City,
              Cebu
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">✉️</div>
            <h3>Email Support</h3>
            <p>
              support@kaonta.test
              <br />
              admin@kaonta.test
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>Student Community</h3>
            <p>
              Already have an account?{" "}
              <Link to="/login" style={{ color: "#b86b24", fontWeight: 600 }}>
                Login here
              </Link>{" "}
              to manage entries and confirm tried meals.
            </p>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="home-cta" style={{ background: "#f7f2e9" }}>
        <h2>Ready to find your next meal?</h2>
        <p>
          Browse approved meals around CTU Danao Campus or log in to share your
          own finds.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <Link to="/browse-food" className="primary-btn">
            Find Food Now →
          </Link>
          <Link
            to="/login"
            style={{
              padding: "14px 25px",
              color: "#514a42",
              background: "#fff",
              border: "1.5px solid #ded8ce",
              borderRadius: "9px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Login
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Home;
