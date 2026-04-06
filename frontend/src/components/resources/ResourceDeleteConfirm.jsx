import React, { useState } from 'react';
import resourceService from '../../services/resourceService';

/**
 * ResourceDeleteConfirm Component - Confirmation dialog for deleting resources.
 * Handles the delete API call and displays loading/error states.
 */
const ResourceDeleteConfirm = ({ resource, isOpen, onClose }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Handles the delete confirmation.
   */
  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await resourceService.deleteResource(resource.id);
      onClose(true); // Close with refresh flag
    } catch (err) {
      setError(err.message);
      setIsDeleting(false);
    }
  };

  /**
   * Cancels the delete operation.
   */
  const handleCancel = () => {
    onClose(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={handleCancel} />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          {/* Icon */}
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
            <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>

          {/* Title */}
          <h3 className="text-lg font-semibold text-center text-gray-900 mb-2">
            Delete Resource
          </h3>

          {/* Description */}
          <p className="text-center text-gray-600 mb-4">
            Are you sure you want to delete <strong>{resource?.name}</strong>?
            This action cannot be undone.
          </p>

          {/* Warning for active bookings */}
          <p className="text-center text-sm text-amber-600 mb-6">
            Note: Resources with active bookings cannot be deleted.
          </p>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700 text-sm text-center">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-center space-x-3">
            <button
              onClick={handleCancel}
              disabled={isDeleting}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className={`px-4 py-2 text-white rounded-md ${
                isDeleting ? 'bg-red-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourceDeleteConfirm;
