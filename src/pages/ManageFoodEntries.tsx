import { useEffect, useState, type FormEvent } from "react";
import imageCompression from "browser-image-compression";
import FoodEntryCard from "../components/FoodEntryCard";
import {
  deleteFoodEntry,
  getMyFoodEntries,
  updateFoodEntry,
} from "../services/foodEntryService";
import type {
  FoodCategory,
  FoodEntry,
  FoodEntryUpdate,
  LocationCategory,
} from "../types";

const FOOD_CATEGORIES: FoodCategory[] = [
  "Stew",
  "Soup",
  "Fried",
  "Boiled",
  "Steamed",
];

const LOCATION_CATEGORIES: LocationCategory[] = [
  "Inside Campus",
  "Outside Campus",
];

function ManageFoodEntries() {
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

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

  const loadMyEntries = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const data = await getMyFoodEntries();
      setEntries(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to load your food entries."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMyEntries();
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
      { type: "image/webp", lastModified: Date.now() }
    );

    setNewImage(webpFile);
  };

  const handleSaveEdit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingEntry) return;

    const numericPrice = Number(price);
    if (!foodName.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0 || !address.trim()) {
      setErrorMsg("Please complete all required edit fields with a valid price.");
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
      await loadMyEntries();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Failed to update food entry."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteEntry = async (entry: FoodEntry) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${entry.food_name}"? This will also remove its image and trial confirmations.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(entry.id);
      setErrorMsg("");
      setStatusMsg("");

      await deleteFoodEntry(entry.id);
      setEntries((prev) => prev.filter((item) => item.id !== entry.id));
      setStatusMsg(`"${entry.food_name}" was deleted.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Failed to delete food entry."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="page-container browse-page">
      <div className="browse-header">
        <span className="eyebrow">STUDENT SUBMISSIONS</span>
        <h1>Manage Food Entries</h1>
        <p>
          View, edit, or delete the food entries you have submitted. Editing an
          entry sets its status back to pending review.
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

      {editingEntry && (
        <form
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
              {savingEdit ? "Saving..." : "Save Changes (Set Pending)"}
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
          <h2>My Food Entries</h2>
          <p>All food entries submitted under your account</p>
        </div>
        <span className="food-results">{entries.length} Entries</span>
      </div>

      {loading ? (
        <p>Loading your food entries...</p>
      ) : entries.length === 0 ? (
        <div className="browse-empty-state">
          <span>🍽️</span>
          <h3>No food entries yet</h3>
          <p>You have not submitted any food entries yet.</p>
        </div>
      ) : (
        <div className="food-grid">
          {entries.map((entry) => (
            <FoodEntryCard
              key={entry.id}
              food_entry={entry}
              variant="manage"
              onEdit={handleStartEdit}
              onDelete={handleDeleteEntry}
              isDeleting={deletingId === entry.id}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default ManageFoodEntries;