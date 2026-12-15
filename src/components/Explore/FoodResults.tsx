
import FoodEntryList from "../FoodEntryList";
import type { FoodEntry } from "../../types";

type FoodResultsProps = {
  foods: FoodEntry[];
  loading: boolean;
  error: string;
  onConfirm: (id: number) => void;
  onClear: () => void;
  resetKey: string;
};

function FoodResults({
  foods,
  loading,
  error,
  onConfirm,
  onClear,
  resetKey,
}: FoodResultsProps) {
  return (
    <section className="food-list-section">
      <div className="food-list-heading">
        <div>
          <h2>Food Entries</h2>
          <p>Explore food shared by fellow students.</p>
        </div>

        {!loading && !error && (
          <span className="food-results">{foods.length} results</span>
        )}
      </div>

      {loading ? (
        <p>Loading food entries...</p>
      ) : error ? (
        <div className="browse-empty-state">
          <h3>{error}</h3>
        </div>
      ) : (
        <FoodEntryList
          entries={foods}
          variant="browse"
          resetKey={resetKey}
          emptyState={
            <div className="browse-empty-state">
              <span>🍜</span>
              <h3>No food entries found</h3>
              <p>Try changing your search or adjusting your filters.</p>
              <button type="button" onClick={onClear}>
                Clear Filters
              </button>
            </div>
          }
          onConfirm={onConfirm}
        />
      )}
    </section>
  );
}

export default FoodResults;
