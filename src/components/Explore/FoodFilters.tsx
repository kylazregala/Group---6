
import { FOOD_CATEGORIES, LOCATION_CATEGORIES } from "../../types";

type FoodFiltersProps = {
  search: string;
  setSearch: (value: string) => void;
  maxBudget: string;
  setMaxBudget: (value: string) => void;
  foodCategory: string;
  setFoodCategory: (value: string) => void;
  locationCategory: string;
  setLocationCategory: (value: string) => void;
  onClear: () => void;
};

function FoodFilters({
  search,
  setSearch,
  maxBudget,
  setMaxBudget,
  foodCategory,
  setFoodCategory,
  locationCategory,
  setLocationCategory,
  onClear,
}: FoodFiltersProps) {
  return (
    <section className="browse-filter">
      <div className="filter-group search-group">
        <label htmlFor="food-search">Search Food</label>

        <div className="search-input-wrapper">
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

          {FOOD_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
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

          {LOCATION_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="clear-filter-button"
        onClick={onClear}
      >
        Clear Filters
      </button>
    </section>
  );
}

export default FoodFilters;
