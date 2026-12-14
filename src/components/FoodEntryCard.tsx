import type { FoodEntryCardProps } from "../types";

function FoodEntryCard({
  food_entry,
  variant,
  onConfirm,
  onEdit,
  onDelete,
  isDeleting = false,
}: FoodEntryCardProps) {
  if (variant === "browse") {
    return (
      <article className="food-card">
        <div className="food-card-image">
          {food_entry.image_url && (
            <img
              src={food_entry.image_url}
              alt={food_entry.food_name}
            />
          )}

          <span className="food-card-category">
            {food_entry.food_category}
          </span>
        </div>

<<<<<<< HEAD
        <div className="food-card-content">
          <div className="food-card-heading">
            <h3>{food_entry.food_name}</h3>
=======
        <p className="food-card-submitter"><strong>{food_entry.location_category}</strong></p>

        <p className="food-card-address">
          <span>📍</span> {food_entry.address_description}
        </p>
>>>>>>> 023261168dfebd32ebef48b8c99ec3cdeec5fe12

            <span className="food-card-price">
              ₱{food_entry.price.toFixed(2)}
            </span>
          </div>

<<<<<<< HEAD
          <p className="food-card-address">
            <span>📍</span> {food_entry.address_description}
          </p>
=======
        <div className="food-card-footer">
          <span className="trial-count">
            ♥ {food_entry.trial_count} student/s tried this
          </span>
>>>>>>> 023261168dfebd32ebef48b8c99ec3cdeec5fe12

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
              onClick={() => onConfirm?.(food_entry.id)}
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

  if (variant === "manage") {
    const formattedStatus =
      food_entry.status.charAt(0).toUpperCase() +
      food_entry.status.slice(1);

    const rejectionText =
      food_entry.rejection_reason === "Other"
        ? food_entry.rejection_others_note || "Other"
        : food_entry.rejection_reason;

    return (
      <article className="food-card">
        <div className="food-card-image">
          {food_entry.image_url && (
            <img
              src={food_entry.image_url}
              alt={food_entry.food_name}
            />
          )}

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

          <p className="food-card-submitter">
            Status: <strong>{formattedStatus}</strong> ·{" "}
            <span>{food_entry.location_category}</span>
          </p>

          <p className="food-card-address">
            <span>📍</span> {food_entry.address_description}
          </p>

          {food_entry.status === "rejected" && rejectionText && (
            <p className="food-card-submitter">
              Rejection reason: <strong>{rejectionText}</strong>
            </p>
          )}

          <div className="food-card-footer">
            <span className="trial-count">
              ♥ {food_entry.trial_count} students tried this
            </span>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                className="tried-button"
                onClick={() => onEdit?.(food_entry)}
                disabled={isDeleting}
              >
                Edit
              </button>

              <button
                type="button"
                className="remove-image-btn"
                onClick={() => onDelete?.(food_entry)}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return null;
}

export default FoodEntryCard;