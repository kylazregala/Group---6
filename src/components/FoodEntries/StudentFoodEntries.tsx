
import { useRef, useState, type FormEvent } from "react";
import imageCompression from "browser-image-compression";
import FoodEntryList from "../FoodEntryList";
import ConfirmationModal from "../ConfirmationModal";
import {
  deleteFoodEntry,
  updateFoodEntry,
} from "../../services/foodEntryService";
import type {
  FoodCategory,
  FoodEntry,
  FoodEntryUpdate,
  LocationCategory,
} from "../../types";
import { FOOD_CATEGORIES, LOCATION_CATEGORIES } from "../../types";

type StudentFoodEntriesProps = {
  entries: FoodEntry[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onError: (message: string) => void;
  onStatus: (message: string) => void;
};

function StudentFoodEntries({
  entries,
  loading,
  onRefresh,
  onError,
  onStatus,
}: StudentFoodEntriesProps) {
  const [entryToDelete, setEntryToDelete] = useState<FoodEntry | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const editFormRef = useRef<HTMLFormElement>(null);

  const [editingEntry, setEditingEntry] = useState<FoodEntry | null>(null);
  const [foodName, setFoodName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<FoodCategory>("Stew");
  const [locationCategory, setLocationCategory] =
    useState<LocationCategory>("Inside Campus");
  const [address, setAddress] = useState("");
  const [newImage, setNewImage] = useState<File | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const handleStartEdit = (entry: FoodEntry) => {
    onStatus("");
    onError("");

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

    try {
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
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to process the image.",
      );
    }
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
      onError("Please complete all required edit fields with a valid price.");
      return;
    }

    try {
      setSavingEdit(true);
      onError("");
      onStatus("");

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
      onStatus("Entry updated and returned to pending review.");

      await onRefresh();
    } catch (err) {
      onError(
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
      onError("");
      onStatus("");

      await deleteFoodEntry(entry.id);

      onStatus(`"${entry.food_name}" was deleted.`);
      setEntryToDelete(null);

      await onRefresh();
    } catch (err) {
      onError(
        err instanceof Error ? err.message : "Failed to delete food entry.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      {editingEntry && (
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
            <textarea
              id="editAddress"
              value={address}
              rows={6}
              cols={40}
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
              onChange={(e) =>
                void handleEditImageChange(e.target.files?.[0])
              }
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
                : "Save Changes for Admin Review"}
            </button>

            <button
              type="button"
              className="clear-filter-button"
              onClick={() => {
                setEditingEntry(null);
                setNewImage(null);
              }}
              disabled={savingEdit}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="food-list-heading">
        <div>
          <h2>My Food Entries</h2>
          <p>All food entries submitted under your account</p>
        </div>

        <span className="food-results">{entries.length} Entries</span>
      </div>

      {loading ? (
        <p className="info-message">Loading food entries...</p>
      ) : (
        <FoodEntryList
          entries={entries}
          variant="manage"
          emptyState={
            <div className="browse-empty-state">
              <span>🍽️</span>
              <h3>No food entries yet</h3>
              <p>You have not submitted any food entries yet.</p>
            </div>
          }
          onEdit={handleStartEdit}
          onDelete={(entry) => setEntryToDelete(entry)}
          deletingId={deletingId}
        />
      )}

      <ConfirmationModal
        isOpen={entryToDelete !== null}
        title="Delete Food Entry?"
        message={
          entryToDelete
            ? `Are you sure you want to delete "${entryToDelete.food_name}"? This will also remove its trial counts.`
            : ""
        }
        confirmText="Delete"
        cancelText="Cancel"
        isLoading={deletingId !== null}
        loadingText="Deleting..."
        onConfirm={handleDeleteEntry}
        onCancel={() => setEntryToDelete(null)}
      />
    </>
  );
}

export default StudentFoodEntries;
