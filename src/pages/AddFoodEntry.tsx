
import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

import type { FoodCategory } from "../types";

function AddFoodEntry() {
  const categories: FoodCategory[] = [
    "Stew",
    "Soup",
    "Fried",
    "Boiled",
    "Steamed",
  ];

  // Form states
  const [foodName, setFoodName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<FoodCategory | "">("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [hasTried, setHasTried] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">(
    ""
  );

  // Generate image preview
  useEffect(() => {
    if (!image) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(image);
    setImagePreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [image]);

  // Handle image selection
  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      setMessageType("error");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage("Image size must not exceed 5 MB.");
      setMessageType("error");
      event.target.value = "";
      return;
    }

    setMessage("");
    setMessageType("");
    setImage(selectedFile);
  }

  // Remove selected image
  function removeImage() {
    setImage(null);

    const fileInput = document.getElementById(
      "foodImage"
    ) as HTMLInputElement | null;

    if (fileInput) {
      fileInput.value = "";
    }
  }

  // Handle form submission
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    if (
      !foodName.trim() ||
      !price ||
      !category ||
      !address.trim()
    ) {
      setMessage("Please complete all required fields.");
      setMessageType("error");
      return;
    }

    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      setMessage("Please enter a valid food price.");
      setMessageType("error");
      return;
    }

    // Temporary frontend submission.
    // Supabase integration will be added once the database is ready.
    console.log("Food Entry Details:", {
      food_name: foodName.trim(),
      price: Number(price),
      category,
      address_description: address.trim(),
      image,
      has_tried: hasTried,
      status: "pending",
    });

    setMessage(
      "Your food entry has passed frontend validation! Database submission will be enabled once Supabase is ready."
    );
    setMessageType("success");
  }

  return (
    <main className="page-container add-food-page">
      <span className="eyebrow">SHARE AFFORDABLE FOOD</span>

      <h1>Add a Food Entry</h1>

      <p className="add-food-intro">
        Help fellow CTU-Danao students discover affordable meals by
        sharing food options within their budget.
      </p>

      <form className="food-entry-form" onSubmit={handleSubmit}>
        {/* Food Name */}
        <div className="form-group">
          <label htmlFor="foodName">Food Name *</label>

          <input
            id="foodName"
            type="text"
            placeholder="e.g. Chicken Adobo"
            value={foodName}
            onChange={(event) => setFoodName(event.target.value)}
            required
          />
        </div>

        {/* Food Price */}
        <div className="form-group">
          <label htmlFor="price">Cost (₱) *</label>

          <input
            id="price"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="e.g. 50"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
          />
        </div>

        {/* Food Category */}
        <div className="form-group">
          <label htmlFor="category">Food Category *</label>

          <select
            id="category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as FoodCategory | "")
            }
            required
          >
            <option value="">Select a food category</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Descriptive Address */}
        <div className="form-group">
          <label htmlFor="address">Descriptive Address *</label>

          <textarea
            id="address"
            rows={4}
            placeholder="e.g. Near the basketball court or beside the sari-sari store."
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            required
          />

          <small>
            Use recognizable landmarks or nearby reference points.
            Avoid exact residential addresses or full business names.
          </small>
        </div>

        {/* Food Image */}
        <div className="form-group">
          <label htmlFor="foodImage">Food Image</label>

          <input
            id="foodImage"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />

          <small>
            Upload an actual image of the food. Maximum file size: 5 MB.
          </small>

          {imagePreview && (
            <div className="image-preview">
              <img
                src={imagePreview}
                alt="Selected food preview"
              />

              <button
                type="button"
                className="remove-image-btn"
                onClick={removeImage}
              >
                Remove Image
              </button>
            </div>
          )}
        </div>

        {/* Tried This Checkbox */}
        <label className="tried-checkbox">
          <input
            type="checkbox"
            checked={hasTried}
            onChange={(event) => setHasTried(event.target.checked)}
          />

          <span>I've Tried This!</span>
        </label>

        {/* Submission Notice */}
        <p className="form-note">
          Your submission will be marked as pending until reviewed
          by an administrator.
        </p>

        {/* Feedback Message */}
        {message && (
          <div
            className={`form-feedback ${messageType}`}
            role="status"
          >
            {message}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="primary-button submit-food-btn"
        >
          Add Entry for Review
        </button>
      </form>
    </main>
  );
}

export default AddFoodEntry;
