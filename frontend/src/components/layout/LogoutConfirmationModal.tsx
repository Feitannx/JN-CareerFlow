import { useEffect } from "react";
import { LogOut, X } from "lucide-react";

import "../../styles/LogoutConfirmationModal.css";

interface LogoutConfirmationModalProps {
  isOpen: boolean;
  isLoggingOut: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function LogoutConfirmationModal({
  isOpen,
  isLoggingOut,
  onCancel,
  onConfirm,
}: LogoutConfirmationModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isLoggingOut) {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, isLoggingOut, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="logout-modal-overlay"
      onClick={!isLoggingOut ? onCancel : undefined}
    >
      <div
        className="logout-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-modal-title"
        aria-describedby="logout-modal-description"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="logout-modal-close"
          onClick={onCancel}
          disabled={isLoggingOut}
          aria-label="Close confirmation"
        >
          <X size={19} />
        </button>

        <div className="logout-modal-icon">
          <LogOut size={25} />
        </div>

        <h2 id="logout-modal-title">Log out of your account?</h2>

        <p id="logout-modal-description">
          Are you sure you want to log out of JN CareerFlow? You will need to
          sign in again to access your account.
        </p>

        <div className="logout-modal-actions">
          <button
            type="button"
            className="logout-modal-cancel"
            onClick={onCancel}
            disabled={isLoggingOut}
          >
            Cancel
          </button>

          <button
            type="button"
            className="logout-modal-confirm"
            onClick={onConfirm}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Logging out..." : "Yes, Log Out"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LogoutConfirmationModal;
