import React from "react";
import Button from "../ui/Button";

interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  disableConfirm?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Yes",
  cancelText = "No",
  loading = false,
  disableConfirm = false,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
      <div className="w-[90%] max-w-sm rounded-xl border border-gray-300 bg-white shadow-xl p-5">
        {/* Header */}
        <div className="flex justify-between items-center  pb-3 mb-3">
          <h3 className="text-lg  font-semibold">{title}</h3>
          <span
            onClick={onClose}
            className="text-gray-400 hover:text-red-600 cursor-pointer text-xl leading-none"
            aria-label="Close"
          >
            ✕
          </span>
        </div>

        {/* Description */}
        {description && (
          <p className="text-lg text-left text-gray-600 mb-4">{description}</p>
        )}

        {/* Footer */}
        <div className="flex justify-end space-x-3 mt-4">
          <Button
            // variant="secondary"
            onClick={onClose}
            className="min-w-[80px]"
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            onClick={onConfirm}
            className="min-w-[80px]"
            disabled={disableConfirm || loading}
          >
            {loading ? "Processing..." : confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
