// // File: ui/modals/ConfirmationModal.tsx
// import React from 'react';
// import {
//   Dialog,
//   DialogContent,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle
// } from '../ui/Dialog';
// import Button from '../ui/Button';

// interface ConfirmationModalProps {
//   open: boolean;
//   onClose: () => void;
//   onConfirm: () => void;
//   title: string;
//   description?: string;
//   confirmText?: string;
//   cancelText?: string;
// }

// const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
//   open,
//   onClose,
//   onConfirm,
//   title,
//   description,
//   confirmText = 'Yes',
//   cancelText = 'No'
// }) => {
//   if (!open) return null;
//   return (
//     <div
//       style={{
//         position: 'fixed',
//         top: '30%',
//         left: '30%',
//         width: '300px',
//         backgroundColor: 'white',
//         border: '2px solid black',
//         zIndex: 9999,
//         padding: '20px',
//       }}
//     >
//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//         <h3>{title}</h3>
//         <button
//           type="button"
//           className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
//           onClick={onClose}
//         >
//           ✕
//         </button>
//       </div>
//       {description && <p className="text-sm text-gray-600 dark:text-gray-300">{description}</p>}
//       <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
//         <Button onClick={onClose}>{cancelText}</Button>
//         <Button onClick={onConfirm}>{confirmText}</Button>
//       </div>
//     </div>
//   );
// };

// export default ConfirmationModal;

import React from 'react'
import Button from '../ui/Button';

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
  confirmText = 'Yes',
  cancelText = 'No',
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
            className="text-gray-400 hover:text-gray-600 cursor-pointer text-xl leading-none"
          
            aria-label="Close"
          >
            ✕
          </span>
        </div>

        {/* Description */}
        {description && (
          <p className="text-lg text-red-400 mb-4">{description}</p>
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
            {loading ? 'Processing...' : confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
