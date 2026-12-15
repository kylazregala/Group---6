
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FoodFilters from "../components/Explore/FoodFilters";
import FoodResults from "../components/Explore/FoodResults";
import { getFoodEntries } from "../services/foodEntryService";
import { addFoodTrial, removeFoodTrial } from "../services/foodTrialService";
import { isUserAuthenticated } from "../services/authService";
import type { FoodEntry } from "../types";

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

      const matchesBudget =
        maxBudget === "" || food.price <= Number(maxBudget);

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

  // Clear all filters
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

      <FoodFilters
        search={search}
        setSearch={setSearch}
        maxBudget={maxBudget}
        setMaxBudget={setMaxBudget}
        foodCategory={foodCategory}
        setFoodCategory={setFoodCategory}
        locationCategory={locationCategory}
        setLocationCategory={setLocationCategory}
        onClear={clearFilters}
      />

      <FoodResults
        foods={filteredFoods}
        loading={loading}
        error={error}
        onConfirm={handleConfirm}
        onClear={clearFilters}
        resetKey={`${search}|${maxBudget}|${foodCategory}|${locationCategory}`}
      />
    </main>
  );
}

export default Explore;
