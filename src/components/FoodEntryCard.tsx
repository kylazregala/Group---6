
import { useState, useEffect } from "react";
import type { FoodEntryCardProps, RejectionReason } from "../types";
import { REJECTION_REASON } from "../types";

function FoodEntryCard(props: FoodEntryCardProps) {
  const { food_entry, variant } = props;

  if (variant === "browse") {
    return <BrowseCard {...props} />;
  }

  if (variant === "manage") {
    return <ManageCard {...props} />;
  }

  if (variant === "moderate") {
    return <ModerationCard {...props} />;
  }

  return null;
}

// ==========================================
// BROWSE FOOD ENTRY
// ==========================================

function BrowseCard({
  food_entry,
  onConfirm,
}: FoodEntryCardProps) {
  return (
    <article className="food-card">
      <div className="food-card-image">
        {food_entry.image_url && (
          <img src={food_entry.image_url} alt={food_entry.food_name} />
        )}
        <span className="food-card-category">{food_entry.food_category}</span>
      </div>

      <div className="food-card-content">
        <div className="food-card-heading">
          <h3>{food_entry.food_name}</h3>
          <span className="food-card-price">
            ₱{food_entry.price.toFixed(2)}
          </span>
        </div>

        <p className="food-card-submitter">
          <strong>{food_entry.location_category}</strong>
        </p>

        <p className="food-card-address">
          <span>📍</span> {food_entry.address_description}
        </p>

        <p className="food-card-submitter">
          Entry by <strong>{food_entry.username}</strong>
        </p>

        <div className="food-card-footer">
          <span className="trial-count">
            ♥ {food_entry.trial_count} student/s tried this
          </span>

          <button
            type="button"
            className={`tried-button ${food_entry.has_tried ? "tried" : ""}`}
            onClick={() => onConfirm?.(food_entry.id)}
          >
            {food_entry.has_tried ? "✓ Tried!" : "I've Tried This!"}
          </button>
        </div>
      </div>
    </article>
  );
}

// ==========================================
// MANAGE FOOD ENTRY
// ==========================================

function ManageCard({
  food_entry,
  onEdit,
  onDelete,
  isDeleting = false,
}: FoodEntryCardProps) {
  const formattedStatus =
    food_entry.status.charAt(0).toUpperCase() + food_entry.status.slice(1);

  const rejectionText =
    food_entry.rejection_reason === "Other"
      ? food_entry.rejection_others_note || "Other"
      : food_entry.rejection_reason;

  return (
    <article className="food-card">
      <div className="food-card-image">
        {food_entry.image_url && (
          <img src={food_entry.image_url} alt={food_entry.food_name} />
        )}
        <span className="food-card-category">{food_entry.food_category}</span>
      </div>

      <div className="food-card-content">
        <div className="food-card-heading">
          <h3>{food_entry.food_name}</h3>
          <span className="food-card-price">
            ₱{food_entry.price.toFixed(2)}
          </span>
        </div>

        <p className="food-card-submitter">
          <strong>{food_entry.location_category}</strong>
        </p>

        <p className="food-card-submitter">
          Status: <strong>{formattedStatus}</strong>
        </p>

        {food_entry.status === "rejected" && rejectionText && (
          <p className="food-card-submitter-2">
            Reason: <strong>{rejectionText}</strong>
          </p>
        )}

        <div className="food-card-footer">
          <span className="trial-count">
            ♥ {food_entry.trial_count} student/s tried this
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

// ==========================================
// MODERATION FOOD ENTRY
// ==========================================

function ModerationCard({
  food_entry,
  onApprove,
  onReject,
  isReviewing,
  decision,
  onDecisionChange,
}: Pick<
  FoodEntryCardProps,
  | "food_entry"
  | "onApprove"
  | "onReject"
  | "isReviewing"
  | "decision"
  | "onDecisionChange"
>) {
  const [rejectionReason, setRejectionReason] = useState<RejectionReason | "">(
    "",
  );
  const [otherNote, setOtherNote] = useState("");

  useEffect(() => {
    if (decision !== "reject") {
      setRejectionReason("");
      setOtherNote("");
    }
  }, [decision]);

  const handleDecisionChange = (nextDecision: "approve" | "reject") => {
    onDecisionChange?.(decision === nextDecision ? null : nextDecision);
  };

  const handleSubmit = () => {
    if (decision === "approve") {
      onApprove?.(food_entry.id);
    } else if (decision === "reject" && rejectionReason !== "") {
      onReject?.(food_entry.id, {
        rejection_reason: rejectionReason,
        rejection_others_note:
          rejectionReason === "Other" ? otherNote.trim() : "",
      });
    }
  };

  return (
    <article className="food-card">
      <div className="food-card-image">
        {food_entry.image_url && (
          <img src={food_entry.image_url} alt={food_entry.food_name} />
        )}
        <span className="food-card-category">{food_entry.food_category}</span>
      </div>

      <div className="food-card-content">
        <div className="food-card-heading">
          <h3>{food_entry.food_name}</h3>
          <span className="food-card-price">
            ₱{food_entry.price.toFixed(2)}
          </span>
        </div>

        <p className="food-card-submitter">
          <strong>{food_entry.location_category}</strong>
        </p>

        <p className="food-card-address">
          <span>📍</span> {food_entry.address_description}
        </p>

        <p className="food-card-submitter">
          Submitted by <strong>{food_entry.username}</strong>
        </p>

        <p className="food-card-submitter">
          Submitted on:{" "}
          <strong>{new Date(food_entry.created_at).toLocaleString()}</strong>
        </p>

        <div className="moderation-controls">
          <p>
            <strong>Review this submission:</strong>
          </p>

          <label>
            <input
              type="radio"
              name={`decision-${food_entry.id}`}
              value="approve"
              checked={decision === "approve"}
              onClick={(event) => {
                if (decision === "approve") {
                  event.preventDefault();
                  handleDecisionChange("approve");
                }
              }}
              onChange={() => {
                if (decision !== "approve") {
                  handleDecisionChange("approve");
                }
              }}
              disabled={isReviewing}
            />
            Approve
          </label>

          <label>
            <input
              type="radio"
              name={`decision-${food_entry.id}`}
              value="reject"
              checked={decision === "reject"}
              onClick={(event) => {
                if (decision === "reject") {
                  event.preventDefault();
                  handleDecisionChange("reject");
                }
              }}
              onChange={() => {
                if (decision !== "reject") {
                  handleDecisionChange("reject");
                }
              }}
              disabled={isReviewing}
            />
            Reject
          </label>

          <div>
            <label htmlFor={`reason-${food_entry.id}`}>
              Rejection Reason:
            </label>

            <select
              id={`reason-${food_entry.id}`}
              value={rejectionReason}
              onChange={(event) =>
                setRejectionReason(event.target.value as RejectionReason | "")
              }
              disabled={decision !== "reject" || isReviewing}
            >
              <option value="" disabled>
                All Options
              </option>
              {REJECTION_REASON.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
          </div>

          {decision === "reject" && rejectionReason === "Other" && (
            <div>
              <label htmlFor={`other-note-${food_entry.id}`}>
                Explain the rejection:
              </label>

              <textarea
                id={`other-note-${food_entry.id}`}
                value={otherNote}
                onChange={(event) => setOtherNote(event.target.value)}
                disabled={decision !== "reject" || isReviewing}
                placeholder="Enter the reason..."
                rows={3}
              />
            </div>
          )}

          <button
            type="button"
            className="tried-button"
            onClick={handleSubmit}
            disabled={
              isReviewing ||
              decision === null ||
              (decision === "reject" && rejectionReason === "")
            }
          >
            {isReviewing
              ? "Processing..."
              : decision === null
                ? "Select a Decision"
                : decision === "approve"
                  ? "Confirm Approval"
                  : "Confirm Rejection"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default FoodEntryCard;
