
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
  type DragEvent,
  type CSSProperties,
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

type FieldName =
  | "foodName"
  | "price"
  | "category"
  | "locationCategory"
  | "address";

type FieldErrors = Partial<Record<FieldName, string>>;

function AddFoodEntry() {
  // FORM STATES
  const [foodName, setFoodName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<FoodCategory | "">("");
  const [locationCategory, setLocationCategory] = useState<
    LocationCategory | ""
  >("");
  const [address, setAddress] = useState("");

  // VALIDATION STATES
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<FieldName, boolean>>
  >({});

  // IMAGE STATES
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  // SUBMISSION STATES
  const [isSubmitting, setIsSubmitting] = useState(false);

  // NOTIFICATION STATES
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<
    "success" | "error" | ""
  >("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  // INLINE VALIDATION STYLES
  const invalidInputStyle: CSSProperties = {
    border: "1.5px solid #dc2626",
    boxShadow: "0 0 0 3px rgba(220, 38, 38, 0.15)",
    outline: "none",
  };

  const errorTextStyle: CSSProperties = {
    display: "block",
    color: "#dc2626",
    fontSize: "13px",
    fontWeight: 600,
    marginTop: "7px",
    lineHeight: 1.4,
  };

  // VALIDATION FUNCTIONS
  const validateFoodName = (value: string): string => {
    const name = value.trim();

    if (!name) {
      return "Please enter the food name.";
    }

    if (name.length < 2) {
      return "Food name must contain at least 2 characters.";
    }

    const validFormat = /^[\p{L}\p{N}\s&'’().,-]+$/u.test(name);
    const letterCount = (name.match(/\p{L}/gu) || []).length;

    if (!validFormat || letterCount < 2) {
      return "Please provide a valid food name.";
    }

    return "";
  };

  const validatePrice = (value: string): string => {
    if (!value.trim()) {
      return "Please enter the food price.";
    }

    const numericPrice = Number(value);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return "Price must be greater than ₱0.";
    }

    return "";
  };

  const validateCategory = (value: string): string => {
    if (!value) {
      return "Please select a food category.";
    }

    return FOOD_CATEGORIES.includes(value as FoodCategory)
      ? ""
      : "Please select a valid food category.";
  };

  const validateLocationCategory = (value: string): string => {
    if (!value) {
      return "Please select a location category.";
    }

    return LOCATION_CATEGORIES.includes(value as LocationCategory)
      ? ""
      : "Please select a valid location category.";
  };

  const validateAddress = (value: string): string => {
    const location = value.trim();

    if (!location) {
      return "Please provide the food location.";
    }

    if (location.length < 8) {
      return "Please provide a more detailed location.";
    }

    const letterCount = (location.match(/\p{L}/gu) || []).length;

    if (letterCount < 3) {
      return "Please enter a valid descriptive address.";
    }

    return "";
  };

  const validateField = (field: FieldName, value: string): string => {
    switch (field) {
      case "foodName":
        return validateFoodName(value);
      case "price":
        return validatePrice(value);
      case "category":
        return validateCategory(value);
      case "locationCategory":
        return validateLocationCategory(value);
      case "address":
        return validateAddress(value);
      default:
        return "";
    }
  };

  const handleFieldBlur = (field: FieldName, value: string) => {
    setTouched((previous) => ({
      ...previous,
      [field]: true,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: validateField(field, value),
    }));
  };

  const handleFieldChange = (field: FieldName, value: string) => {
    if (touched[field]) {
      setErrors((previous) => ({
        ...previous,
        [field]: validateField(field, value),
      }));
    }
  };

  const validateAllFields = (): boolean => {
    const newErrors: FieldErrors = {
      foodName: validateFoodName(foodName),
      price: validatePrice(price),
      category: validateCategory(category),
      locationCategory: validateLocationCategory(locationCategory),
      address: validateAddress(address),
    };

    setErrors(newErrors);

    setTouched({
      foodName: true,
      price: true,
      category: true,
      locationCategory: true,
      address: true,
    });

    return !Object.values(newErrors).some(Boolean);
  };

  // NOTIFICATIONS
  const clearNotification = () => {
    setMessage("");
    setMessageType("");
  };

  const showNotification = (
    text: string,
    type: "success" | "error",
    shouldScroll = false,
  ) => {
    setMessage(text);
    setMessageType(type);

    if (shouldScroll) {
      setTimeout(() => {
        notificationRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  };

  // IMAGE PREVIEW
  useEffect(() => {
    if (!image) {
      setImagePreview(null);
      return;
    }

    const previewURL = URL.createObjectURL(image);
    setImagePreview(previewURL);

    return () => URL.revokeObjectURL(previewURL);
  }, [image]);

  // IMAGE VALIDATION AND COMPRESSION
  const validateAndSetImage = async (selectedFile: File) => {
    clearNotification();

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      showNotification(
        "Please upload a valid JPG, PNG, or WebP image.",
        "error",
      );
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE) {
      showNotification(
        "Image size must not exceed 5MB.",
        "error",
      );
      return;
    }

    try {
      setIsCompressing(true);

      const compressedFile = await imageCompression(
        selectedFile,
        compressionOptions,
      );

      const webpFile = new File(
        [compressedFile],
        `${selectedFile.name.replace(/\.[^/.]+$/, "")}.webp`,
        {
          type: "image/webp",
          lastModified: Date.now(),
        },
      );

      setImage(webpFile);

      showNotification(
        "Image successfully compressed and converted to WebP.",
        "success",
      );
    } catch (error) {
      console.error("Image compression error:", error);

      showNotification(
        "Unable to process this image. Please try another image.",
        "error",
      );
    } finally {
      setIsCompressing(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // IMAGE SELECTION
  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      void validateAndSetImage(selectedFile);
    }
  };

  // REMOVE IMAGE
  const handleRemoveImage = () => {
    setImage(null);
    clearNotification();

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // DRAG AND DROP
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

  // RESET FORM
  const resetForm = () => {
    setFoodName("");
    setPrice("");
    setCategory("");
    setLocationCategory("");
    setAddress("");
    setImage(null);
    setErrors({});
    setTouched({});

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // SUBMIT FOOD ENTRY
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearNotification();

    if (isCompressing || isSubmitting) {
      return;
    }

    if (!validateAllFields()) {
      showNotification(
        "Please complete all required fields correctly before submitting.",
        "error",
        true,
      );
      return;
    }

    const formData: FoodEntryFormData = {
      food_name: foodName.trim(),
      price: Number(price),
      food_category: category as FoodCategory,
      location_category: locationCategory as LocationCategory,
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
        true,
      );
    } catch (error) {
      console.error("Food entry submission error:", error);

      showNotification(
        error instanceof Error
          ? error.message
          : "Something went wrong while submitting your food entry.",
        "error",
        true,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // REUSABLE FIELD STYLE
  const getFieldStyle = (
    field: FieldName,
  ): CSSProperties | undefined => {
    return errors[field] ? invalidInputStyle : undefined;
  };

  // USER INTERFACE
  return (
        <main className="page-container add-food-page">
      <div className="add-food-heading">
        {message && (
          <div
            ref={notificationRef}
            className={`form-feedback inline-notification ${
              messageType === "success" ? "success" : "error"
            }`}
            role={messageType === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            <span>{message}</span>

            <button
              type="button"
              className="notification-close"
              onClick={clearNotification}
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        <p className="eyebrow">SHARE SOMETHING DELICIOUS</p>
        <h1>Add Food Entry</h1>

        <p className="add-food-intro">
          Help fellow CTU-Danao students discover affordable food
          around campus. Submit a food entry for administrative review.
        </p>
      </div>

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
            onChange={(event) => {
              const value = event.target.value;
              setFoodName(value);
              handleFieldChange("foodName", value);
            }}
            onBlur={() => handleFieldBlur("foodName", foodName)}
            maxLength={100}
            required
            disabled={isSubmitting}
            aria-invalid={!!errors.foodName}
            style={getFieldStyle("foodName")}
          />

          {errors.foodName && (
            <small role="alert" style={errorTextStyle}>
              {errors.foodName}
            </small>
          )}
        </div>

        {/* COST */}
        <div className="form-group">
          <label htmlFor="price">
            Cost (₱) <span>*</span>
          </label>

          <input
            type="text"
            inputMode="decimal"
            id="price"
            placeholder="Enter food price"
            value={price}
            onChange={(event) => {
              const value = event.target.value;

              if (/^\d*\.?\d{0,2}$/.test(value)) {
                setPrice(value);
                handleFieldChange("price", value);
              }
            }}
            onBlur={() => handleFieldBlur("price", price)}
            required
            disabled={isSubmitting}
            aria-invalid={!!errors.price}
            style={getFieldStyle("price")}
          />

          {errors.price && (
            <small role="alert" style={errorTextStyle}>
              {errors.price}
            </small>
          )}
        </div>

        {/* FOOD CATEGORY */}
        <div className="form-group">
          <label htmlFor="category">
            Food Category <span>*</span>
          </label>

          <select
            id="category"
            value={category}
            onChange={(event) => {
              const value = event.target.value as FoodCategory | "";
              setCategory(value);
              handleFieldChange("category", value);
            }}
            onBlur={() => handleFieldBlur("category", category)}
            required
            disabled={isSubmitting}
            aria-invalid={!!errors.category}
            style={getFieldStyle("category")}
          >
            <option value="">Select food category</option>

            {FOOD_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {errors.category && (
            <small role="alert" style={errorTextStyle}>
              {errors.category}
            </small>
          )}
        </div>

        {/* LOCATION CATEGORY */}
        <div className="form-group">
          <label htmlFor="locationCategory">
            Location Category <span>*</span>
          </label>

          <select
            id="locationCategory"
            value={locationCategory}
            onChange={(event) => {
              const value = event.target.value as LocationCategory | "";
              setLocationCategory(value);
              handleFieldChange("locationCategory", value);
            }}
            onBlur={() =>
              handleFieldBlur("locationCategory", locationCategory)
            }
            required
            disabled={isSubmitting}
            aria-invalid={!!errors.locationCategory}
            style={getFieldStyle("locationCategory")}
          >
            <option value="">Select location category</option>

            {LOCATION_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {errors.locationCategory && (
            <small role="alert" style={errorTextStyle}>
              {errors.locationCategory}
            </small>
          )}
        </div>

        {/* DESCRIPTIVE ADDRESS */}
        <div className="form-group full-width">
          <label htmlFor="address">
            Descriptive Address <span>*</span>
          </label>

          <textarea
            id="address"
            placeholder="Describe the location using nearby landmarks (e.g., first fried chicken shop from the left side of the alley leading to Deca Homes)."
            value={address}
            onChange={(event) => {
              const value = event.target.value;
              setAddress(value);
              handleFieldChange("address", value);
            }}
            onBlur={() => handleFieldBlur("address", address)}
            rows={4}
            maxLength={300}
            required
            disabled={isSubmitting}
            aria-invalid={!!errors.address}
            style={getFieldStyle("address")}
          />

          {errors.address && (
            <small role="alert" style={errorTextStyle}>
              {errors.address}
            </small>
          )}

          <small>
            Use recognizable landmarks or nearby reference points.
          </small>
        </div>

        {/* FOOD IMAGE */}
        <div className="form-group full-width">
          <label htmlFor="foodImage">
            Food Image <small>(Optional)</small>
          </label>

          {/* Keep file input mounted so Remove can reset it */}
          <input
            ref={fileInputRef}
            type="file"
            id="foodImage"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            hidden
            disabled={isSubmitting || isCompressing || !!image}
          />

          {/* SHOW UPLOAD BOX ONLY WHEN NO IMAGE IS SELECTED */}
          {!image && (
            <div
              className={`image-upload-area ${
                isDragging ? "drag-active" : ""
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="upload-icon">↓</div>

              <p>Drag and drop your food image here</p>
              <span>or</span>

              <label htmlFor="foodImage" className="upload-button">
                Choose Image
              </label>

              <small>Maximum original image size: 5MB</small>

              {isCompressing && (
                <small>Compressing image, please wait...</small>
              )}
            </div>
          )}

          {/* SHOW SELECTED IMAGE INSTEAD OF UPLOAD BOX */}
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

        {/* ADMIN REVIEW NOTICE */}
        <div className="form-note full-width">
          <strong>Before submitting:</strong>
          <p>
            Your food entry will be submitted for administrative review.
            It will remain pending until an administrator approves or
            rejects it.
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
