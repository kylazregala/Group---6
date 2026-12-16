
import { useState } from "react";
import FoodEntryList from "../FoodEntryList";
import {
  approveFoodEntry,
  rejectFoodEntry,
} from "../../services/foodEntryService";
import type { FoodEntry, RejectFoodEntryFormData } from "../../types";

type AdminFoodEntriesProps = {
  entries: FoodEntry[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onError: (message: string) => void;
  onStatus: (message: string) => void;
};

function AdminFoodEntries({
  entries,
  loading,
  onRefresh,
  onError,
  onStatus,
}: AdminFoodEntriesProps) {
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [selectedReviewId, setSelectedReviewId] = useState<number | null>(null);
  const [selectedDecision, setSelectedDecision] = useState<
    "approve" | "reject" | null
  >(null);

  const pendingEntries = entries.filter(
    (entry) => entry.status === "pending",
  );

  const handleDecisionChange = (
    id: number,
    decision: "approve" | "reject" | null,
  ) => {
    if (decision === null) {
      setSelectedReviewId(null);
      setSelectedDecision(null);
    } else {
      setSelectedReviewId(id);
      setSelectedDecision(decision);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      setReviewingId(id);
      onError("");
      onStatus("");

      await approveFoodEntry(id);

      onStatus("Food entry approved successfully.");
      setSelectedReviewId(null);
      setSelectedDecision(null);
      await onRefresh();
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to approve food entry.",
      );
    } finally {
      setReviewingId(null);
    }
  };

  const handleReject = async (
    id: number,
    rejectionData: RejectFoodEntryFormData,
  ) => {
    try {
      setReviewingId(id);
      onError("");
      onStatus("");

      await rejectFoodEntry(id, rejectionData);

      onStatus("Food entry rejected successfully.");
      setSelectedReviewId(null);
      setSelectedDecision(null);
      await onRefresh();
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to reject food entry.",
      );
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <>
      <div className="food-list-heading">
        <div>
          <h2>Pending Food Entries</h2>
          <p>Review submissions awaiting administrator approval.</p>
        </div>

        <span className="food-results">
          {pendingEntries.length} Entries
        </span>
      </div>

      {loading ? (
        <p className="info-message">Loading food entries...</p>
      ) : (
        <FoodEntryList
          entries={pendingEntries}
          variant="moderate"
          emptyState={
            <div className="browse-empty-state">
              <span>🍽️</span>
              <h3>No pending entries</h3>
              <p>
                There are currently no food submissions waiting for review.
              </p>
            </div>
          }
          onApprove={handleApprove}
          onReject={handleReject}
          reviewingId={reviewingId}
          selectedReviewId={selectedReviewId}
          selectedDecision={selectedDecision}
          onDecisionChange={handleDecisionChange}
        />
      )}
    </>
  );
}

export default AdminFoodEntries;
