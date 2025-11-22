import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { removeAdminToken } from '../../utils/storage';
import ConfirmationModal from '../modals/ConfirmationModal';
import { logout as logoutService } from '../../services/users';
import { paths } from '../../config/paths';

const LogoutButton: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logoutService(); // Call POST /admin/logout
    } catch (err) {
      console.error('Logout request failed, continuing logout anyway.', err);
      // Optional: show toast or error
    } finally {
      removeAdminToken(); // Always remove token
      setLoading(false);
      setOpen(false); // Close the confirmation modal
      navigate(paths.auth.login.path);
    }
  };

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
        }}
        className="text-red-600 hover:underline font-medium"
      >
        Logout <i className="fa-solid fa-right-from-bracket ml-2" />
      </button>

      <ConfirmationModal
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        description="Are you sure you want to logout?"
        confirmText={loading ? 'Logging out...' : 'Logout'}
        cancelText="Cancel"
      />
    </>
  );
};

export default LogoutButton;
