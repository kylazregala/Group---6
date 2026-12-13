
import { useMemo, useState } from "react";
import FoodEntryCard from "../components/FoodEntryCard";

const sampleFoods = [
  {
    id: 1,
    food_name: "Chicken Rice Meal",
    price: 65,
    food_category: "Fried",
    address_description: "Near the school canteen",
    image_url:
      "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800",
    username: "Juan",
    trial_count: 12,
    has_tried: false,
  },
  {
    id: 2,
    food_name: "Banana Cue",
    price: 15,
    food_category: "Fried",
    address_description: "Beside the basketball court",
    image_url:
      "https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=800",
    username: "Maria",
    trial_count: 8,
    has_tried: false,
  },
  {
    id: 3,
    food_name: "Pork Sinigang",
    price: 75,
    food_category: "Soup",
    address_description: "Near the main campus gate",
    image_url:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=800",
    username: "Mark",
    trial_count: 15,
    has_tried: false,
  },
  {
    id: 4,
    food_name: "Boiled Egg",
    price: 12,
    food_category: "Boiled",
    address_description: "Across the school library",
    image_url:
      "https://images.unsplash.com/photo-1518569656558-1f25e69d93d7?w=800",
    username: "Ana",
    trial_count: 5,
    has_tried: false,
  },
  {
    id: 5,
    food_name: "Chicken Tinola",
    price: 60,
    food_category: "Stew",
    address_description: "Near the sari-sari store",
    image_url:
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=800",
    username: "Pedro",
    trial_count: 10,
    has_tried: false,
  },
];

function Explore() {
  const [foods, setFoods] = useState(sampleFoods);
  const [search, setSearch] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [category, setCategory] = useState("All Categories");

  const filteredFoods = useMemo(() => {
    return foods.filter((food) => {
      const matchesSearch = food.food_name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesBudget =
        maxBudget === "" || food.price <= Number(maxBudget);

      const matchesCategory =
        category === "All Categories" ||
        food.food_category === category;

      return (
        matchesSearch &&
        matchesBudget &&
        matchesCategory
      );
    });
  }, [foods, search, maxBudget, category]);

  const handleConfirm = (id: number) => {
    setFoods((previousFoods) =>
      previousFoods.map((food) =>
        food.id === id && !food.has_tried
          ? {
              ...food,
              has_tried: true,
              trial_count: food.trial_count + 1,
            }
          : food
      )
    );
  };

  const clearFilters = () => {
    setSearch("");
    setMaxBudget("");
    setCategory("All Categories");
  };

  return (
    <main className="browse-page">
      <section className="browse-header">
        <span className="eyebrow">DISCOVER FOOD</span>

        <h1>Explore Affordable Food</h1>

        <p>
          Discover delicious and affordable meals around
          your campus. Find food that matches your budget!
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
          <label htmlFor="max-budget">
            Maximum Budget (₱)
          </label>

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
          <label htmlFor="food-category">
            Food Category
          </label>

          <select
            id="food-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>All Categories</option>
            <option>Stew</option>
            <option>Soup</option>
            <option>Fried</option>
            <option>Boiled</option>
            <option>Steamed</option>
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

          <span className="food-results">
            {filteredFoods.length} results
          </span>
        </div>

        {filteredFoods.length > 0 ? (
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
            <p>
              Try changing your search or adjusting your filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Explore;
