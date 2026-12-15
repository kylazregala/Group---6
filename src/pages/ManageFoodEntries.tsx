import { useEffect, useState, useRef, type FormEvent } from "react";
import imageCompression from "browser-image-compression";
import FoodEntryList from "../components/FoodEntryList";
import ConfirmationModal from "../components/ConfirmationModal";
import { supabase } from "../lib/supabaseClient";
import {
  deleteFoodEntry,
  getFoodEntries,
  getMyFoodEntries,
  updateFoodEntry,
  approveFoodEntry,
  rejectFoodEntry,
} from "../services/foodEntryService";
import type {
  FoodCategory,
  FoodEntry,
  FoodEntryUpdate,
  LocationCategory,
  RejectFoodEntryFormData,
} from "../types";
import { FOOD_CATEGORIES, LOCATION_CATEGORIES } from "../types";

function ManageFoodEntries() {
  const [entryToDelete, setEntryToDelete] = useState<FoodEntry | null>(null);
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const editFormRef = useRef<HTMLFormElement>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [selectedReviewId, setSelectedReviewId] = useState<number | null>(null);
  const [selectedDecision, setSelectedDecision] = useState<
    "approve" | "reject" | null
  >(null);

  const [isAdmin, setIsAdmin] = useState(false);

  // Edit state
  const [editingEntry, setEditingEntry] = useState<FoodEntry | null>(null);
  const [foodName, setFoodName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<FoodCategory>("Stew");
  const [locationCategory, setLocationCategory] =
    useState<LocationCategory>("Inside Campus");
  const [address, setAddress] = useState("");
  const [newImage, setNewImage] = useState<File | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadEntries = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("You must be logged in.");

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;

      const admin = profile.role === "admin";
      setIsAdmin(admin);

      const data = admin ? await getFoodEntries() : await getMyFoodEntries();

      setEntries(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Unable to load food entries.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEntries();
  }, []);

  const handleStartEdit = (entry: FoodEntry) => {
    setStatusMsg("");
    setErrorMsg("");
    setEditingEntry(entry);
    setFoodName(entry.food_name);
    setPrice(String(entry.price));
    setCategory(entry.food_category);
    setLocationCategory(entry.location_category);
    setAddress(entry.address_description);
    setNewImage(null);

    setTimeout(() => {
      editFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleEditImageChange = async (file: File | undefined) => {
    if (!file) {
      setNewImage(null);
      return;
    }

    const compressed = await imageCompression(file, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1200,
      useWebWorker: true,
      fileType: "image/webp",
    });

    const webpFile = new File(
      [compressed],
      `${file.name.replace(/\.[^/.]+$/, "")}.webp`,
      { type: "image/webp", lastModified: Date.now() },
    );

    setNewImage(webpFile);
  };

  const handleSaveEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingEntry) return;

    const numericPrice = Number(price);

    if (
      !foodName.trim() ||
      !Number.isFinite(numericPrice) ||
      numericPrice <= 0 ||
      !address.trim()
    ) {
      setErrorMsg(
        "Please complete all required edit fields with a valid price.",
      );
      return;
    }

    try {
      setSavingEdit(true);
      setErrorMsg("");
      setStatusMsg("");

      const updates: FoodEntryUpdate = {
        food_name: foodName.trim(),
        price: numericPrice,
        food_category: category,
        location_category: locationCategory,
        address_description: address.trim(),
        status: "pending",
      };

      await updateFoodEntry(editingEntry.id, updates, newImage);

      setEditingEntry(null);
      setNewImage(null);
      setStatusMsg("Entry updated and returned to pending review.");

      await loadEntries();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to update food entry.",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteEntry = async () => {
    if (!entryToDelete) return;

    const entry = entryToDelete;

    try {
      setDeletingId(entry.id);
      setErrorMsg("");
      setStatusMsg("");

      await deleteFoodEntry(entry.id);

      setEntries((prev) => prev.filter((item) => item.id !== entry.id));

      setStatusMsg(`"${entry.food_name}" was deleted.`);
      setEntryToDelete(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to delete food entry.",
      );
    } finally {
      setDeletingId(null);
    }
  };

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
      setErrorMsg("");
      setStatusMsg("");

      await approveFoodEntry(id);

      setStatusMsg("Food entry approved successfully.");
      await loadEntries();
    } catch (err) {
      setErrorMsg(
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
      setErrorMsg("");
      setStatusMsg("");

      await rejectFoodEntry(id, rejectionData);

      setStatusMsg("Food entry rejected successfully.");
      await loadEntries();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to reject food entry.",
      );
    } finally {
      setReviewingId(null);
    }
  };

  const pendingEntries = entries.filter((entry) => entry.status === "pending");

  return (
    <section className="page-container browse-page">
      <div className="browse-header">
        <span className="eyebrow">
          {isAdmin ? "ADMINISTRATION" : "STUDENT SUBMISSIONS"}
        </span>

        <h1>Manage Food Entries</h1>

        <p>
          {isAdmin
            ? "Review pending food submissions and approve or reject them."
            : "View, edit, or delete the food entries you have submitted. Editing an entry sets its status back to pending review."}
        </p>
      </div>

      {statusMsg && (
        <div className="form-feedback success" style={{ marginBottom: "20px" }}>
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div className="form-feedback error" style={{ marginBottom: "20px" }}>
          {errorMsg}
        </div>
      )}

      {!isAdmin && editingEntry && (
        <form
          ref={editFormRef}
          onSubmit={handleSaveEdit}
          className="browse-filter"
          style={{ gridTemplateColumns: "1fr 1fr", marginBottom: "36px" }}
        >
          <div className="filter-group">
            <label htmlFor="editFoodName">Food Name</label>
            <input
              id="editFoodName"
              type="text"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              required
            />
          </div>

          <div className="filter-group">
            <label htmlFor="editPrice">Cost (₱)</label>
            <input
              id="editPrice"
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="filter-group">
            <label htmlFor="editCategory">Food Category</label>
            <select
              id="editCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value as FoodCategory)}
            >
              {FOOD_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="editLocation">Location Category</label>
            <select
              id="editLocation"
              value={locationCategory}
              onChange={(e) =>
                setLocationCategory(e.target.value as LocationCategory)
              }
            >
              {LOCATION_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="editAddress">Descriptive Address</label>
            <input
              id="editAddress"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="filter-group" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="editImage">Replace Food Image (Optional)</label>
            <input
              id="editImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleEditImageChange(e.target.files?.[0])}
            />
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", gap: "12px" }}>
            <button
              type="submit"
              className="primary-button"
              disabled={savingEdit}
            >
              {savingEdit
                ? "Saving..."
                : "Save Changes (Sets Entry to Pending Status)"}
            </button>

            <button
              type="button"
              className="clear-filter-button"
              onClick={() => setEditingEntry(null)}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="food-list-heading">
        <div>
          <h2>{isAdmin ? "Pending Food Entries" : "My Food Entries"}</h2>
          <p>
            {isAdmin
              ? "Review submissions awaiting administrator approval."
              : "All food entries submitted under your account"}
          </p>
        </div>

        <span className="food-results">
          {isAdmin ? pendingEntries.length : entries.length} Entries
        </span>
      </div>

      {loading ? (
        <p>Loading food entries...</p>
      ) : (
        <FoodEntryList
          entries={isAdmin ? pendingEntries : entries}
          variant={isAdmin ? "moderate" : "manage"}
          emptyState={
            <div className="browse-empty-state">
              <span>🍽️</span>
              <h3>{isAdmin ? "No pending entries" : "No food entries yet"}</h3>
              <p>
                {isAdmin
                  ? "There are currently no food submissions waiting for review."
                  : "You have not submitted any food entries yet."}
              </p>
            </div>
          }
          onApprove={handleApprove}
          onReject={handleReject}
          reviewingId={reviewingId}
          onEdit={handleStartEdit}
          onDelete={(entry) => setEntryToDelete(entry)}
          deletingId={deletingId}
          selectedReviewId={selectedReviewId}
          selectedDecision={selectedDecision}
          onDecisionChange={handleDecisionChange}
        />
      )}

      <ConfirmationModal
        isOpen={entryToDelete !== null}
        title="Delete Food Entry?"
        message={
          entryToDelete
            ? `Are you sure you want to delete "${entryToDelete.food_name}"? This will also remove its image and trial confirmations.`
            : ""
        }
        confirmText="Delete"
        cancelText="Cancel"
        isLoading={deletingId !== null}
        loadingText="Deleting..."
        onConfirm={handleDeleteEntry}
        onCancel={() => setEntryToDelete(null)}
      />
    </section>
  );
}

export default ManageFoodEntries;
