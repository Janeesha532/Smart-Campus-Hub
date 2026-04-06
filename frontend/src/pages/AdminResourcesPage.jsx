import React, { useState, useCallback } from 'react';
import useResources from '../hooks/useResources';
import ResourceCard from '../components/resources/ResourceCard';
import ResourceForm from '../components/resources/ResourceForm';
import ResourceDeleteConfirm from '../components/resources/ResourceDeleteConfirm';

/**
 * Admin Resources Page - Manage campus resources (Admin only).
 * Provides CRUD operations with real-time updates.
 */
const AdminResourcesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [deletingResource, setDeletingResource] = useState(null);

  const {
    resources,
    loading,
    error,
    page,
    totalPages,
    setPage,
    refresh,
  } = useResources({}, 0, 12);

  /**
   * Open modal for adding a new resource.
   */
  const handleAddClick = () => {
    setEditingResource(null);
    setIsModalOpen(true);
  };

  /**
   * Open modal for editing an existing resource.
   */
  const handleEditClick = (resource) => {
    setEditingResource(resource);
    setIsModalOpen(true);
  };

  /**
   * Open delete confirmation dialog.
   */
  const handleDeleteClick = (resource) => {
    setDeletingResource(resource);
  };

  /**
   * Close the form modal and refresh if needed.
   */
  const handleModalClose = useCallback((shouldRefresh = false) => {
    setIsModalOpen(false);
    setEditingResource(null);
    if (shouldRefresh) {
      refresh();
    }
  }, [refresh]);

  /**
   * Close the delete confirmation dialog.
   */
  const handleDeleteClose = useCallback((shouldRefresh = false) => {
    setDeletingResource(null);
    if (shouldRefresh) {
      refresh();
    }
  }, [refresh]);

  /**
   * Toggle resource status immediately on change.
   */
  const handleStatusToggle = async (resource) => {
    // Status toggle is handled via the ResourceCard component
    // which will trigger a refresh after the API call
    refresh();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Add Button */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Resources</h1>
            <p className="mt-2 text-gray-600">Add, edit, or remove campus facilities and equipment</p>
          </div>
          <button
            onClick={handleAddClick}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Resource
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700">{error}</p>
            <button
              onClick={refresh}
              className="mt-3 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Resource Grid with Admin Actions */}
        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {resources.map((resource) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  isAdmin={true}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                  onStatusToggle={handleStatusToggle}
                />
              ))}
            </div>

            {/* Empty State */}
            {resources.length === 0 && (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg">No resources available</p>
                <button
                  onClick={handleAddClick}
                  className="mt-4 px-4 py-2 text-blue-600 hover:text-blue-800"
                >
                  Add your first resource
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-8 space-x-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 0}
                  className={`px-4 py-2 rounded-md ${
                    page === 0
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Previous
                </button>
                <span className="text-gray-700">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages - 1}
                  className={`px-4 py-2 rounded-md ${
                    page >= totalPages - 1
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <ResourceForm
          resource={editingResource}
          isOpen={isModalOpen}
          onClose={handleModalClose}
        />
      )}

      {/* Delete Confirmation */}
      {deletingResource && (
        <ResourceDeleteConfirm
          resource={deletingResource}
          isOpen={!!deletingResource}
          onClose={handleDeleteClose}
        />
      )}
    </div>
  );
};

export default AdminResourcesPage;
