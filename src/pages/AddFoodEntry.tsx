
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
  type DragEvent,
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

  const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [foodName, setFoodName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<FoodCategory | "">("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [hasTried, setHasTried] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  // Create and clean up the selected image preview URL.
  useEffect(() => {
    if (!image) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(image);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [image]);

  function showError(text: string) {
    setMessage(text);
    setMessageType("error");
  }

  // Validate and set an image selected through the picker or dropped.
  function handleImageFile(selectedFile: File) {
    if (!selectedFile.type.startsWith("image/")) {
      showError("Please select a valid image file.");
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE) {
      showError("Image size must not exceed 5 MB.");
      return;
    }

    setImage(selectedFile);
    setMessage("");
    setMessageType("");
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      handleImageFile(selectedFile);
    }

    // Allows selecting the same file again after removing it.
    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();

    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];

    if (droppedFile) {
      handleImageFile(droppedFile);
    }
  }

  function removeImage() {
    setImage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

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
      showError("Please complete all required fields.");
      return;
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      showError("Please enter a valid food cost greater than zero.");
      return;
    }

    // Temporary frontend-only preview.
    // Database insertion and Storage upload will be added with Supabase.
    const foodEntryPreview = {
      food_name: foodName.trim(),
      price: numericPrice,
      category,
      address_description: address.trim(),
      image,
      has_tried: hasTried,
      status: "pending",
    };

    console.log("Food Entry Preview:", foodEntryPreview);

    setMessage(
      "Your form is valid! This is a preview only. Your food entry will be submitted for administrative review once database integration is ready."
    );
    setMessageType("success");
  }

  return (
    <main className="page-container add-food-page">
      <div className="add-food-heading">
        <span className="eyebrow">SHARE AFFORDABLE FOOD</span>

        <h1>Add a Food Entry</h1>

        <p className="add-food-intro">
          Help fellow CTU-Danao students discover affordable meals
          by sharing food options within their budget.
        </p>
      </div>

      <form className="food-entry-form" onSubmit={handleSubmit}>
        {/* Food Name */}
        <div className="form-group">
          <label htmlFor="foodName">Food Name <span>*</span></label>

          <input
            id="foodName"
            name="foodName"
            type="text"
            placeholder="e.g. Chicken Adobo"
            value={foodName}
            onChange={(event) => setFoodName(event.target.value)}
            maxLength={100}
            required
          />
        </div>

        {/* Cost */}
        <div className="form-group">
          <label htmlFor="price">Cost (₱) <span>*</span></label>

          <input
            id="price"
            name="price"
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
          <label htmlFor="category">Food Category <span>*</span></label>

          <select
            id="category"
            name="category"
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
        <div className="form-group full-width">
          <label htmlFor="address">
            Descriptive Address <span>*</span>
          </label>

          <textarea
            id="address"
            name="address"
            rows={4}
            placeholder="Describe the location using nearby landmarks (e.g., near the basketball court or beside the sari-sari store)."
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            maxLength={300}
            required
          />

          <small>
            Use recognizable landmarks or nearby reference points.
            Do not provide exact residential addresses or full business names.
          </small>
        </div>

        {/* Food Image */}
        <div className="form-group full-width">
          <label htmlFor="foodImage">Food Image</label>

          <div
            className={`image-upload-area ${isDragging ? "dragging" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="upload-icon" aria-hidden="true">
              ↑
            </div>

            <p className="upload-title">
              Drag and drop your food image here
            </p>

            <p className="upload-subtitle">or choose an image from your device</p>

            <input
              ref={fileInputRef}
              id="foodImage"
              name="foodImage"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />

            <small>Image files only · Maximum size: 5 MB</small>
          </div>

          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Preview of selected food" />

              <div className="image-preview-info">
                <strong>{image?.name}</strong>
                <small>
                  {image ? `${(image.size / 1024 / 1024).toFixed(2)} MB` : ""}
                </small>

                <button
                  type="button"
                  className="remove-image-btn"
                  onClick={removeImage}
                >
                  Remove Image
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Optional Tried This Checkbox */}
        <label className="tried-checkbox">
          <input
            type="checkbox"
            name="hasTried"
            checked={hasTried}
            onChange={(event) => setHasTried(event.target.checked)}
          />

          <span>I've Tried This!</span>
          <small>Check this if you have personally tried this food.</small>
        </label>

        {/* Review Notice */}
        <div className="form-note">
          <strong>Before you submit</strong>
          <p>
            Food entries will be marked as pending and must be reviewed
            by an administrator before appearing to other students.
          </p>
        </div>

        {/* Feedback */}
        {message && (
          <div
            className={`form-feedback ${messageType}`}
            role="status"
            aria-live="polite"
          >
            {message}
          </div>
        )}

        {/* Submit */}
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
