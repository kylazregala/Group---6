
import { useEffect, useState } from "react";
import {
  getFoodEntries,
  approveFoodEntry,
  rejectFoodEntry,
} from "../services/foodEntryService";

import type {
  FoodEntry,
  RejectionReason,
  RejectFoodEntryFormData,
} from "../types";

import { REJECTION_REASON } from "../types";

function AdminDashboard() {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);

  const [selectedReasons, setSelectedReasons] = useState<
    Record<number, RejectionReason>
  >({});

  const [rejectionNotes, setRejectionNotes] = useState<
    Record<number, string>
  >({});

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getFoodEntries();
        setEntries(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    void fetchEntries();
  }, []);

  const handleApprove = async (entryId: number) => {
    try {
      setProcessingId(entryId);
      setError("");

      await approveFoodEntry(entryId);

      setEntries((current) =>
        current.filter((entry) => entry.id !== entryId)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to approve entry."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (entryId: number) => {
    const reason = selectedReasons[entryId] ?? REJECTION_REASON[0];
    const note = rejectionNotes[entryId] ?? "";

    if (reason === "Other" && !note.trim()) {
      setError("Please provide an explanation for Other.");
      return;
    }

    const rejectionData: RejectFoodEntryFormData = {
      rejection_reason: reason,
      rejection_others_note: reason === "Other" ? note.trim() : "",
    };

    try {
      setProcessingId(entryId);
      setError("");

      await rejectFoodEntry(entryId, rejectionData);

      setEntries((current) =>
        current.filter((entry) => entry.id !== entryId)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reject entry."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const pendingEntries = entries.filter(
    (entry) => entry.status === "pending"
  );

  return (
    <div className="admin-container">
      <main className="admin-main" id="dashboard">
        <header className="admin-header">
          <div>
            <h1>Approve Entries</h1>
            <p>Review and moderate submitted food entries.</p>
          </div>
          <span className="admin-badge">Administrator</span>
        </header>

        {error && <p className="error-message">{error}</p>}

        {loading ? (
          <p className="info-message">Loading pending entries...</p>
        ) : (
          <>
            <section className="summary-section">
              <div className="summary-card pending-card">
                <p>Pending Entries</p>
                <h2>{pendingEntries.length}</h2>
              </div>
            </section>

            <section className="dashboard-panel" id="moderation">
              <div className="panel-header">
                <div>
                  <h2>Entries to Approve</h2>
                  <p>Food submissions waiting for review.</p>
                </div>

                <span className="pending-badge">
                  {pendingEntries.length} Pending
                </span>
              </div>

              {pendingEntries.length > 0 ? (
                <div className="food-entry-list">
                  {pendingEntries.map((entry) => {
                    const reason =
                      selectedReasons[entry.id] ?? REJECTION_REASON[0];

                    const isProcessing = processingId === entry.id;

                    return (
                      <article className="food-entry-card" key={entry.id}>
                        {entry.image_url && (
                          <img
                            src={entry.image_url}
                            alt={entry.food_name}
                            className="food-entry-image"
                          />
                        )}

                        <div className="food-entry-details">
                          <h3>{entry.food_name}</h3>
                          <p>Category: {entry.food_category}</p>
                          <p>Price: ₱{entry.price}</p>
                          <p>Submitted by: {entry.username}</p>

                          <div className="moderation-controls">
                            <label htmlFor={`reason-${entry.id}`}>
                              Rejection Reason
                            </label>

                            <select
                              id={`reason-${entry.id}`}
                              value={reason}
                              disabled={isProcessing}
                              onChange={(event) =>
                                setSelectedReasons((current) => ({
                                  ...current,
                                  [entry.id]: event.target.value as RejectionReason,
                                }))
                              }
                            >
                              {REJECTION_REASON.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>

                            {reason === "Other" && (
                              <textarea
                                placeholder="Explain the reason for rejection..."
                                value={rejectionNotes[entry.id] ?? ""}
                                disabled={isProcessing}
                                onChange={(event) =>
                                  setRejectionNotes((current) => ({
                                    ...current,
                                    [entry.id]: event.target.value,
                                  }))
                                }
                              />
                            )}

                            <div className="moderation-buttons">
                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() => void handleApprove(entry.id)}
                              >
                                {isProcessing ? "Processing..." : "Approve"}
                              </button>

                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() => void handleReject(entry.id)}
                              >
                                {isProcessing ? "Processing..." : "Reject"}
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="info-message">No pending entries found.</p>
              )}
            </section>
          </>
        )}

        <footer className="admin-footer">
          KaonTa Admin Dashboard
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
