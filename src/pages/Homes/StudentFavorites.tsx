import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import type { FoodEntry } from "../../types";
import { getTopFoodEntries } from "../../services/topFoodService";

function StudentFavorites() {
  const [topFoods, setTopFoods] = useState<FoodEntry[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadingFoods, setLoadingFoods] = useState(false);
  const [imageStatus, setImageStatus] = useState<
    "loading" | "loaded" | "error"
  >("loading");

  useEffect(() => {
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
  }, []);

  const nextFood = () => {
    setCurrentIndex((prev) => (prev === topFoods.length - 1 ? 0 : prev + 1));
  };

  const previousFood = () => {
    setCurrentIndex((prev) => (prev === 0 ? topFoods.length - 1 : prev - 1));
  };

  const currentFood = topFoods[currentIndex];

  useEffect(() => {
    setImageStatus("loading");
  }, [currentFood?.image_url]);

  return (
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
        <p className="top-food-message">No student favorites available yet.</p>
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

          <article key={currentFood.id} className="top-food-card">
            <div className="top-food-image">
              {currentFood.image_url ? (
                <>
                  {imageStatus === "loading" && (
                    <div className="top-food-image-skeleton skeleton" />
                  )}

                  {imageStatus === "error" ? (
                    <div className="top-food-no-image">Image unavailable</div>
                  ) : (
                    <img
                      src={currentFood.image_url}
                      alt={currentFood.food_name}
                      className={imageStatus === "loaded" ? "loaded" : ""}
                      onLoad={() => setImageStatus("loaded")}
                      onError={() => {
                        console.error(
                          "Unable to load image:",
                          currentFood.image_url,
                        );
                        setImageStatus("error");
                      }}
                    />
                  )}
                </>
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

              <p className="top-food-price">₱{currentFood.price.toFixed(2)}</p>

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
  );
}

export default StudentFavorites;
