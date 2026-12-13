
type BrowseFoodEntry = {
  id: number;
  food_name: string;
  price: number;
  food_category: string;
  address_description: string;
  image_url: string;
  username: string;
  trial_count: number;
  has_tried: boolean;
};

type FoodEntryCardProps = {
  food_entry: BrowseFoodEntry;
  variant: "browse";
  onConfirm: (id: number) => void;
};

function FoodEntryCard({
  food_entry,
  variant,
  onConfirm,
}: FoodEntryCardProps) {
  if (variant !== "browse") return null;

  return (
    <article className="food-card">
      <div className="food-card-image">
        <img
          src={food_entry.image_url}
          alt={food_entry.food_name}
        />
        <span className="food-card-category">
          {food_entry.food_category}
        </span>
      </div>

      <div className="food-card-content">
        <div className="food-card-heading">
          <h3>{food_entry.food_name}</h3>
          <span className="food-card-price">
            ₱{food_entry.price.toFixed(2)}
          </span>
        </div>

        <p className="food-card-address">
          <span>📍</span> {food_entry.address_description}
        </p>

        <p className="food-card-submitter">
          Entry by <strong>{food_entry.username}</strong>
        </p>

        <div className="food-card-footer">
          <span className="trial-count">
            ♥ {food_entry.trial_count} students tried this
          </span>

          <button
            type="button"
            className={`tried-button ${
              food_entry.has_tried ? "tried" : ""
            }`}
            onClick={() => onConfirm(food_entry.id)}
            disabled={food_entry.has_tried}
          >
            {food_entry.has_tried
              ? "✓ Tried!"
              : "I've Tried This!"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default FoodEntryCard;
