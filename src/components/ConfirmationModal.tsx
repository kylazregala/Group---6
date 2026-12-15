
type ConfirmationModalProps = {
  isOpen: boolean;
  title: string;
  message: string;
  variant?: "confirmation" | "loading";
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  loadingText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
};

function ConfirmationModal({
  isOpen,
  title,
  message,
  variant = "confirmation",
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
  loadingText = "Processing...",
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div
        className="confirmation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
      >
        <h2 id="confirmation-title">{title}</h2>
        <p>{message}</p>

        {variant === "confirmation" && (
          <div className="modal-actions">
            <button
              type="button"
              className="modal-cancel"
              onClick={onCancel}
              disabled={isLoading}
            >
              {cancelText}
            </button>

            <button
              type="button"
              className="modal-confirm"
              onClick={onConfirm}
              disabled={isLoading}
            >
              {isLoading ? loadingText : confirmText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ConfirmationModal;
