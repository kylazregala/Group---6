
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
  type DragEvent,
} from "react";

import imageCompression from "browser-image-compression";

import {
  FOOD_CATEGORIES,
  LOCATION_CATEGORIES,
  type FoodCategory,
  type LocationCategory,
  type FoodEntryFormData,
} from "../types";

import { addFoodEntry } from "../services/foodEntryService";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const compressionOptions = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1200,
  useWebWorker: true,
  fileType: "image/webp",
};

function AddFoodEntry() {
  // =====================================
  // FORM STATES
  // =====================================

  const [foodName, setFoodName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<FoodCategory | "">("");
  const [locationCategory, setLocationCategory] =
    useState<LocationCategory | "">("");
  const [address, setAddress] = useState("");

  // =====================================
  // IMAGE STATES
  // =====================================

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // =====================================
  // SUBMISSION STATES
  // =====================================

  const [isSubmitting, setIsSubmitting] = useState(false);

  // =====================================
  // NOTIFICATION STATES
  // =====================================

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  const notificationRef = useRef<HTMLDivElement>(null);

  const [scrollRequest, setScrollRequest] = useState(0);

  // =====================================
  // SCROLL PAGE AND SCROLLABLE CONTAINERS
  // =====================================

  const scrollPageToTop = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });

    document.documentElement.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });

    document.body.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });

    let parent = notificationRef.current?.parentElement;

    while (parent) {
      parent.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });

      parent = parent.parentElement;
    }
  };

  useEffect(() => {
    if (scrollRequest === 0) return;

    const frame = window.requestAnimationFrame(() => {
      scrollPageToTop();
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [scrollRequest]);

  // =====================================
  // SHOW NOTIFICATION
  // =====================================

  const showNotification = (
    text: string,
    type: "success" | "error",
    shouldScroll = false
  ) => {
    setMessage(text);
    setMessageType(type);

    if (shouldScroll) {
      setScrollRequest((previous) => previous + 1);
    }
  };

  // =====================================
  // CLEAR NOTIFICATION
  // =====================================

  const clearNotification = () => {
    setMessage("");
    setMessageType("");
  };

  // =====================================
  // IMAGE PREVIEW
  // =====================================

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

  // =====================================
  // VALIDATE AND COMPRESS IMAGE
  // =====================================

  const validateAndSetImage = async (selectedFile: File) => {
    clearNotification();

    if (!selectedFile.type.startsWith("image/")) {
      showNotification(
        "Please select a valid image file.",
        "error"
      );

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE) {
      showNotification(
        "Image size must not exceed 5MB.",
        "error"
      );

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

      showNotification(
        "Image successfully compressed and converted to WebP.",
        "success"
      );
    } catch (error) {
      console.error("Image compression error:", error);

      showNotification(
        "Unable to process this image. Please try another image.",
        "error"
      );
    } finally {
      setIsCompressing(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // =====================================
  // IMAGE SELECTION
  // =====================================

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      void validateAndSetImage(selectedFile);
    }
  };

  // =====================================
  // REMOVE IMAGE
  // =====================================

  const handleRemoveImage = () => {
    setImage(null);
    clearNotification();

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // =====================================
  // DRAG AND DROP
  // =====================================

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

  // =====================================
  // RESET FORM
  // =====================================

  const resetForm = () => {
    setFoodName("");
    setPrice("");
    setCategory("");
    setLocationCategory("");
    setAddress("");
    setImage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // =====================================
  // SUBMIT FOOD ENTRY
  // =====================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    clearNotification();

    if (isCompressing || isSubmitting) {
      return;
    }

    if (
      !foodName.trim() ||
      !price ||
      !category ||
      !locationCategory ||
      !address.trim()
    ) {
      showNotification(
        "Please complete all required fields.",
        "error",
        true
      );

      return;
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      showNotification(
        "Please enter a valid cost greater than zero.",
        "error",
        true
      );

      return;
    }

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

      await addFoodEntry(formData);

      resetForm();

      showNotification(
        "Food entry successfully submitted for administrative review!",
        "success",
        true
      );

      console.log("Food entry successfully submitted.");
    } catch (error) {
      console.error("Food entry submission error:", error);

      showNotification(
        error instanceof Error
          ? error.message
          : "Something went wrong while submitting your food entry.",
        "error",
        true
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // =====================================
  // COMPONENT UI
  // =====================================

  return (
    <main className="page-container add-food-page">

      {/* TOP POPUP NOTIFICATION */}
      {message && (
        <div
          ref={notificationRef}
          className={`form-feedback top-notification ${
            messageType === "success" ? "success" : "error"
          }`}
          role="status"
          aria-live="polite"
        >
          <span className="notification-icon">
            {messageType === "success" ? "✓" : "!"}
          </span>

          <span className="notification-message">
            {message}
          </span>

          <button
            type="button"
            className="notification-close"
            onClick={clearNotification}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      {/* PAGE HEADING */}
      <div className="add-food-heading">
        <p className="eyebrow">SHARE SOMETHING DELICIOUS</p>

        <h1>Add Food Entry</h1>

        <p className="add-food-intro">
          Help fellow CTU-Danao students discover affordable food
          around campus. Submit a food entry for administrative review.
        </p>
      </div>

      {/* FOOD ENTRY FORM */}
      <form
        className="food-entry-form"
        onSubmit={handleSubmit}
        noValidate
      >

        {/* FOOD NAME */}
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

        {/* PRICE */}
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

        {/* FOOD CATEGORY */}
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

            {FOOD_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* LOCATION CATEGORY */}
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

            {LOCATION_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* ADDRESS */}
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
          </small>
        </div>

        {/* FOOD IMAGE */}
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

          {/* IMAGE PREVIEW */}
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

        {/* FOOD TRIAL INFORMATION */}
        <div className="form-group full-width tried-checkbox">
          <p>
            <strong>Food Trial Confirmation</strong>
          </p>

          <p className="tried-description">
            You can confirm that you've personally tried this food
            after your food entry has been approved by an administrator.
          </p>
        </div>

        {/* ADMIN REVIEW NOTICE */}
        <div className="form-note full-width">
          <strong>Before submitting:</strong>

          <p>
            Your food entry will be submitted for administrative
            review. It will remain pending until an administrator
            approves or rejects it.
          </p>
        </div>

        {/* SUBMIT BUTTON */}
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
