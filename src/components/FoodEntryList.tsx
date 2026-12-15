import { useEffect, useState, type ReactNode } from "react";
import FoodEntryCard from "./FoodEntryCard";
import type {
  FoodEntry,
  FoodEntryCardVariant,
  RejectFoodEntryFormData,
} from "../types";

type FoodEntryListProps = {
  entries: FoodEntry[];
  variant: FoodEntryCardVariant;
  emptyState: ReactNode;
  resetKey?: string;

  onConfirm?: (id: number) => void;
  onEdit?: (entry: FoodEntry) => void;
  onDelete?: (entry: FoodEntry) => void;
  deletingId?: number | null;

  onApprove?: (id: number) => void;
  onReject?: (id: number, rejectionData: RejectFoodEntryFormData) => void;
  reviewingId?: number | null;

  selectedReviewId?: number | null;
  selectedDecision?: "approve" | "reject" | null;
  onDecisionChange?: (
    id: number,
    decision: "approve" | "reject" | null,
  ) => void;
};

function FoodEntryList({
  entries,
  variant,
  emptyState,
  resetKey,
  onConfirm,
  onEdit,
  onDelete,
  deletingId,
  onApprove,
  onReject,
  reviewingId,
  selectedReviewId,
  selectedDecision,
  onDecisionChange,
}: FoodEntryListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const entriesPerPage = 6;

  // Reset pagination when the search or filters change.
  useEffect(() => {
    setCurrentPage(1);
  }, [resetKey]);

  const totalPages = Math.max(1, Math.ceil(entries.length / entriesPerPage));

  // Keep the page within the available range.
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedEntries = entries.slice(
    (safeCurrentPage - 1) * entriesPerPage,
    safeCurrentPage * entriesPerPage,
  );

  if (entries.length === 0) {
    return <>{emptyState}</>;
  }

  return (
    <>
      <div className="pagination-controls">
        <button
          type="button"
          onClick={() => setCurrentPage(safeCurrentPage - 1)}
          disabled={safeCurrentPage === 1}
        >
          Prev
        </button>

        <span>
          Page {safeCurrentPage} of {totalPages}
        </span>

        <button
          type="button"
          onClick={() => setCurrentPage(safeCurrentPage + 1)}
          disabled={safeCurrentPage === totalPages}
        >
          Next
        </button>
      </div>

      <div className="food-grid">
        {paginatedEntries.map((entry) => (
          <FoodEntryCard
            key={entry.id}
            food_entry={entry}
            variant={variant}
            onConfirm={onConfirm}
            onEdit={onEdit}
            onDelete={onDelete}
            isDeleting={deletingId === entry.id}
            onApprove={onApprove}
            onReject={onReject}
            isReviewing={reviewingId === entry.id}
            decision={selectedReviewId === entry.id ? selectedDecision : null}
            onDecisionChange={(decision) =>
              onDecisionChange?.(entry.id, decision)
            }
          />
        ))}
      </div>
    </>
  );
}

export default FoodEntryList;
