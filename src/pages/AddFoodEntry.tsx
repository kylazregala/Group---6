
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
  type DragEvent,
} from "react";

import imageCompression from "browser-image-compression";

import type {
  FoodCategory,
  LocationCategory,
  FoodEntryFormData,
} from "../types";

import { addFoodEntry } from "../services/foodEntryService";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const compressionOptions = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1200,
  useWebWorker: true,
  fileType: "image/webp",
};

function AddFoodEntry() {
  // Dropdown options
  const categories: FoodCategory[] = [
    "Stew",
    "Soup",
    "Fried",
    "Boiled",
    "Steamed",
  ];

  const locationCategories: LocationCategory[] = [
    "Inside Campus",
    "Outside Campus",
  ];

  // Form states
  const [foodName, setFoodName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<FoodCategory | "">("");
  const [locationCategory, setLocationCategory] =
    useState<LocationCategory | "">("");
  const [address, setAddress] = useState("");

  // Image states
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Optional food trial confirmation
  const [hasTried, setHasTried] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Feedback states
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  // Create and clean up image preview URL
  useEffect(() => {
    if (!image) {
      setImagePreview(null);
      return;
    }

    const previewURL = URL.createObjectURL(image);
    setImagePreview(previewURL);

    return () => {
      URL.revokeObjectURL(previewURL);
    };
  }, [image]);

  // Validate, compress, and convert image to WebP
  const validateAndSetImage = async (selectedFile: File) => {
    setMessage("");
    setMessageType("");

    if (!selectedFile.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      setMessageType("error");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE) {
      setMessage("Image size must not exceed 5MB.");
      setMessageType("error");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    try {
      setIsCompressing(true);

      const compressedFile = await imageCompression(
        selectedFile,
        compressionOptions
      );

      const webpFile = new File(
        [compressedFile],
        `${selectedFile.name.replace(/\.[^/.]+$/, "")}.webp`,
        {
          type: "image/webp",
          lastModified: Date.now(),
        }
      );

      setImage(webpFile);

      setMessage("Image successfully compressed and converted to WebP.");
      setMessageType("success");
    } catch (error) {
      console.error("Image compression error:", error);

      setMessage("Unable to process this image. Please try another image.");
      setMessageType("error");
    } finally {
      setIsCompressing(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Image selection
  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      void validateAndSetImage(selectedFile);
    }
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setImage(null);
    setMessage("");
    setMessageType("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Drag-and-drop handlers
  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    const nextTarget = event.relatedTarget;

    if (
      !(nextTarget instanceof Node) ||
      !event.currentTarget.contains(nextTarget)
    ) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];

    if (droppedFile) {
      void validateAndSetImage(droppedFile);
    }
  };

  // Reset form after successful submission
  const resetForm = () => {
    setFoodName("");
    setPrice("");
    setCategory("");
    setLocationCategory("");
    setAddress("");
    setImage(null);
    setHasTried(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Form submission
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    if (isCompressing || isSubmitting) {
      return;
    }

    // Validate required fields
    if (
      !foodName.trim() ||
      !price ||
      !category ||
      !locationCategory ||
      !address.trim()
    ) {
      setMessage("Please complete all required fields.");
      setMessageType("error");
      return;
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setMessage("Please enter a valid cost greater than zero.");
      setMessageType("error");
      return;
    }

    // Prepare form data
    const formData: FoodEntryFormData = {
      food_name: foodName.trim(),
      price: numericPrice,
      food_category: category,
      location_category: locationCategory,
      address_description: address.trim(),
      image,
    };

    try {
      setIsSubmitting(true);

      // Save food entry and optional food trial
      await addFoodEntry(formData, hasTried);

      setMessage(
        "Food entry successfully submitted for administrative review!"
      );

      setMessageType("success");

      // Reset form after successful submission
      resetForm();

      console.log("Food entry successfully submitted.", {
        hasTried,
      });

    } catch (error) {
      console.error("Food entry submission error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while submitting your food entry."
      );

      setMessageType("error");

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-container add-food-page">
      {/* Page Heading */}
      <div className="add-food-heading">
        <p className="eyebrow">SHARE SOMETHING DELICIOUS</p>

        <h1>Add Food Entry</h1>

        <p className="add-food-intro">
          Help fellow CTU-Danao students discover affordable food
          around campus. Submit a food entry for administrative review.
        </p>
      </div>

      {/* Food Entry Form */}
      <form
        className="food-entry-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {/* Food Name */}
        <div className="form-group">
          <label htmlFor="foodName">
            Food Name <span>*</span>
          </label>

          <input
            type="text"
            id="foodName"
            placeholder="Enter the name of the food"
            value={foodName}
            onChange={(event) => setFoodName(event.target.value)}
            maxLength={100}
            required
            disabled={isSubmitting}
          />
        </div>

        {/* Cost */}
        <div className="form-group">
          <label htmlFor="price">
            Cost (₱) <span>*</span>
          </label>

          <input
            type="number"
            id="price"
            placeholder="Enter food price"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
            disabled={isSubmitting}
          />
        </div>

        {/* Food Category */}
        <div className="form-group">
          <label htmlFor="category">
            Food Category <span>*</span>
          </label>

          <select
            id="category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as FoodCategory | "")
            }
            required
            disabled={isSubmitting}
          >
            <option value="">Select food category</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Location Category */}
        <div className="form-group">
          <label htmlFor="locationCategory">
            Location Category <span>*</span>
          </label>

          <select
            id="locationCategory"
            value={locationCategory}
            onChange={(event) =>
              setLocationCategory(
                event.target.value as LocationCategory | ""
              )
            }
            required
            disabled={isSubmitting}
          >
            <option value="">Select location category</option>

            {locationCategories.map((item) => (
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
            placeholder="Describe the location using nearby landmarks (e.g., near the basketball court or beside the sari-sari store)."
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            rows={4}
            maxLength={300}
            required
            disabled={isSubmitting}
          />

          <small>
            Use recognizable landmarks or nearby reference points.
            Avoid exact residential addresses or full business names.
          </small>
        </div>

        {/* Food Image */}
        <div className="form-group full-width">
          <label htmlFor="foodImage">
            Food Image <small>(Optional)</small>
          </label>

          <div
            className={`image-upload-area ${
              isDragging ? "drag-active" : ""
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="upload-icon">↑</div>

            <p>Drag and drop your food image here</p>

            <span>or</span>

            <label
              htmlFor="foodImage"
              className="upload-button"
            >
              Choose Image
            </label>

            <input
              ref={fileInputRef}
              type="file"
              id="foodImage"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              hidden
              disabled={isSubmitting || isCompressing}
            />

            <small>Maximum original image size: 5MB</small>

            {isCompressing && (
              <small>Compressing image, please wait...</small>
            )}
          </div>

          {/* Image Preview */}
          {image && imagePreview && (
            <div className="image-preview">
              <img
                src={imagePreview}
                alt="Selected food preview"
              />

              <div className="image-preview-info">
                <p>{image.name}</p>

                <small>
                  {(image.size / (1024 * 1024)).toFixed(2)} MB · WebP
                </small>
              </div>

              <button
                type="button"
                className="remove-image-btn"
                onClick={handleRemoveImage}
                disabled={isSubmitting || isCompressing}
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* I've Tried This Food */}
        <div className="form-group full-width tried-checkbox">
          <label htmlFor="hasTried" className="checkbox-label">
            <input
              type="checkbox"
              id="hasTried"
              checked={hasTried}
              onChange={(event) => setHasTried(event.target.checked)}
              disabled={isSubmitting}
            />

            <span>I've Tried This Food</span>
          </label>

          <p className="tried-description">
            Confirm if you've personally tasted this food.
          </p>

          <p className="tried-checkbox-note">
            ⓘ Your confirmation will be recorded if you check this box.
          </p>
        </div>

        {/* Review Notice */}
        <div className="form-note full-width">
          <strong>Before submitting:</strong>

          <p>
            Your food entry will be submitted for administrative
            review. It will remain pending until an administrator
            approves or rejects it.
          </p>
        </div>

        {/* Feedback Message */}
        {message && (
          <div
            className={`form-feedback ${
              messageType === "success" ? "success" : "error"
            }`}
            role="status"
            aria-live="polite"
          >
            {message}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="primary-button submit-food-btn full-width"
          disabled={isCompressing || isSubmitting}
        >
          {isSubmitting
            ? "Submitting..."
            : isCompressing
              ? "Processing Image..."
              : "Add Entry for Review"}
        </button>
      </form>
    </main>
  );
}

export default AddFoodEntry;
