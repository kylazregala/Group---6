import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FoodEntryCard from "../components/FoodEntryCard";
import { getFoodEntries } from "../services/foodEntryService";
import { addFoodTrial } from "../services/foodTrialService";
import { removeFoodTrial } from "../services/foodTrialService";
import { isUserAuthenticated } from "../services/authService";
import type { FoodEntry } from "../types";
import { FOOD_CATEGORIES } from "../types";
import { LOCATION_CATEGORIES } from "../types";

function Explore() {
  const navigate = useNavigate();
  const [foods, setFoods] = useState<FoodEntry[]>([]);
  const [search, setSearch] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [foodCategory, setFoodCategory] = useState("All Food Categories");
  const [locationCategory, setLocationCategory] = useState(
    "All Location Categories",
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch food entries from Supabase
  useEffect(() => {
    async function fetchFoods() {
      try {
        setLoading(true);
        setError("");

        const data = await getFoodEntries();
        setFoods(data.filter((food) => food.status === "approved"));
      } catch (err) {
        console.error("Error fetching food entries:", err);
        setError("Unable to load food entries.");
      } finally {
        setLoading(false);
      }
    }

    fetchFoods();
  }, []);

  // Confirm that the current student has tried a food entry
  const handleConfirm = async (id: number) => {
    try {
      const isAuthenticated = await isUserAuthenticated();

      if (!isAuthenticated) {
        navigate("/register");
        return;
      }

      const food = foods.find((item) => item.id === id);

      if (!food) return;

      if (food.has_tried) {
        await removeFoodTrial({
          user_id: "",
          food_entry_id: id,
        });

        setFoods((previousFoods) =>
          previousFoods.map((item) =>
            item.id === id
              ? {
                  ...item,
                  trial_count: Math.max(0, item.trial_count - 1),
                  has_tried: false,
                }
              : item,
          ),
        );
      } else {
        await addFoodTrial({
          user_id: "",
          food_entry_id: id,
        });

        setFoods((previousFoods) =>
          previousFoods.map((item) =>
            item.id === id
              ? {
                  ...item,
                  trial_count: item.trial_count + 1,
                  has_tried: true,
                }
              : item,
          ),
        );
      }
    } catch (err) {
      console.error("Error updating food trial:", err);

      if (err instanceof Error) {
        alert(err.message);
      } else {
        alert("Unable to update your food trial. Please try again.");
      }
    }
  };

  // Search and filter food entries
  const filteredFoods = useMemo(() => {
    return foods.filter((food) => {
      const matchesSearch = food.food_name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesBudget = maxBudget === "" || food.price <= Number(maxBudget);

      const matchesFoodCategory =
        foodCategory === "All Food Categories" ||
        food.food_category === foodCategory;

      const matchesLocationCategory =
        locationCategory === "All Location Categories" ||
        food.location_category === locationCategory;

      return (
        matchesSearch &&
        matchesBudget &&
        matchesFoodCategory &&
        matchesLocationCategory
      );
    });
  }, [foods, search, maxBudget, foodCategory, locationCategory]);

  const clearFilters = () => {
    setSearch("");
    setMaxBudget("");
    setFoodCategory("All Food Categories");
    setLocationCategory("All Location Categories");
  };

  return (
    <main className="browse-page">
      <section className="browse-header">
        <span className="eyebrow">DISCOVER FOOD</span>

        <h1>Explore Affordable Food</h1>

        <p>
          Discover delicious and affordable meals around your campus. Find food
          that matches your budget!
        </p>
      </section>

      <section className="browse-filter">
        <div className="filter-group search-group">
          <label htmlFor="food-search">Search Food</label>

          <div className="search-input-wrapper">
            <span>🔍</span>
            <input
              id="food-search"
              type="search"
              placeholder="Search by food name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-group">
          <label htmlFor="max-budget">Maximum Budget (₱)</label>

          <input
            id="max-budget"
            type="number"
            min="0"
            placeholder="Enter your budget"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="food-category">Food Category</label>

          <select
            id="food-category"
            value={foodCategory}
            onChange={(e) => setFoodCategory(e.target.value)}
          >
            <option>All Food Categories</option>

            {FOOD_CATEGORIES.map((foodCategory) => (
              <option key={foodCategory} value={foodCategory}>
                {foodCategory}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="location-category">Location Category</label>

          <select
            id="location-category"
            value={locationCategory}
            onChange={(e) => setLocationCategory(e.target.value)}
          >
            <option>All Location Categories</option>

            {LOCATION_CATEGORIES.map((locationCategory) => (
              <option key={locationCategory} value={locationCategory}>
                {locationCategory}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="clear-filter-button"
          onClick={clearFilters}
        >
          Clear Filters
        </button>
      </section>

      <section className="food-list-section">
        <div className="food-list-heading">
          <div>
            <h2>Food Entries</h2>
            <p>Explore food shared by fellow students.</p>
          </div>

          {!loading && !error && (
            <span className="food-results">{filteredFoods.length} results</span>
          )}
        </div>

        {loading ? (
          <p>Loading food entries...</p>
        ) : error ? (
          <div className="browse-empty-state">
            <h3>{error}</h3>
          </div>
        ) : filteredFoods.length > 0 ? (
          <div className="food-grid">
            {filteredFoods.map((food) => (
              <FoodEntryCard
                key={food.id}
                food_entry={food}
                variant="browse"
                onConfirm={handleConfirm}
              />
            ))}
          </div>
        ) : (
          <div className="browse-empty-state">
            <span>🍜</span>
            <h3>No food entries found</h3>
            <p>Try changing your search or adjusting your filters.</p>
            <button type="button" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Explore;
