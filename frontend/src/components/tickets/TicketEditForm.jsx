import React, { useState, useEffect, useRef } from 'react';
import { Upload, X } from 'lucide-react';
import ticketService from '../../services/ticketService';

/**
 * TicketEditForm Component - Form for editing ticket details.
 * Allows users to update title, description, category, priority, location, contact info, and attachments.
 */
const TicketEditForm = ({ ticket, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: ticket.title || '',
    description: ticket.description || '',
    category: ticket.category || '',
    priority: ticket.priority || '',
    location: ticket.location || '',
    preferredContactEmail: ticket.preferredContactEmail || '',
    preferredContactPhone: ticket.preferredContactPhone || '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [newFiles, setNewFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [isUploadingAttachments, setIsUploadingAttachments] = useState(false);
  const fileInputRef = useRef(null);

  const MAX_FILES = 3;
  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  // Reset form when ticket changes
  useEffect(() => {
    setFormData({
      title: ticket.title || '',
      description: ticket.description || '',
      category: ticket.category || '',
      priority: ticket.priority || '',
      location: ticket.location || '',
      preferredContactEmail: ticket.preferredContactEmail || '',
      preferredContactPhone: ticket.preferredContactPhone || '',
    });
    setNewFiles([]);
    setFilePreviews([]);
    setUploadProgress({});
  }, [ticket.id]);

  // Generate previews for selected files
  useEffect(() => {
    const urls = newFiles.map((f) => URL.createObjectURL(f));
    setFilePreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [newFiles]);

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Only JPEG, PNG, or WebP images are allowed';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File size must not exceed 5MB';
    }
    return null;
  };

  const handleFileSelect = (files) => {
    const selectedFiles = Array.from(files);
    const existingCount = ticket.attachments?.length || 0;
    const totalCount = existingCount + newFiles.length + selectedFiles.length;

    if (totalCount > MAX_FILES) {
      setError(`Maximum ${MAX_FILES} attachments allowed. Current: ${existingCount + newFiles.length}`);
      return;
    }

    const newErrors = [];
    const validFiles = [];

    selectedFiles.forEach(file => {
      const validationError = validateFile(file);
      if (validationError) {
        newErrors.push(`${file.name}: ${validationError}`);
      } else {
        validFiles.push(file);
      }
    });

    if (newErrors.length > 0) {
      setError(newErrors.join('; '));
    } else {
      setNewFiles(prev => [...prev, ...validFiles]);
      setError(null);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(null);
  };

  const handleRemoveNewFile = (index) => {
    setNewFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDeleteExistingAttachment = async (attachmentId) => {
    if (!window.confirm('Delete this attachment?')) return;

    try {
      await ticketService.deleteAttachment(attachmentId);
      onSave();
    } catch (err) {
      setError('Failed to delete attachment');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      // Update ticket details
      await ticketService.updateTicketDetails(ticket.id, formData);

      // Upload new attachments if any
      if (newFiles.length > 0) {
        setIsUploadingAttachments(true);
        for (let i = 0; i < newFiles.length; i++) {
          const file = newFiles[i];
          try {
            await ticketService.uploadAttachment(
              ticket.id,
              file,
              (progress) => {
                setUploadProgress(prev => ({
                  ...prev,
                  [i]: progress
                }));
              }
            );
          } catch (uploadErr) {
            setError(`Failed to upload ${file.name}: ${uploadErr.message}`);
          }
        }
        setIsUploadingAttachments(false);
      }

      onSave();
    } catch (err) {
      setError(err.message || 'Failed to update ticket');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Ticket Details</h3>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            maxLength="150"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Brief description of the issue"
          />
          <p className="mt-1 text-xs text-gray-500">{formData.title.length}/150</p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            maxLength="2000"
            required
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Detailed description of the issue"
          />
          <p className="mt-1 text-xs text-gray-500">{formData.description.length}/2000</p>
        </div>

        {/* Category and Priority */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select category...</option>
              <option value="ELECTRICAL">Electrical</option>
              <option value="PLUMBING">Plumbing</option>
              <option value="IT_EQUIPMENT">IT Equipment</option>
              <option value="FURNITURE">Furniture</option>
              <option value="CLEANLINESS">Cleanliness</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Priority <span className="text-red-500">*</span>
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select priority...</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            maxLength="200"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Building A, Room 101"
          />
          <p className="mt-1 text-xs text-gray-500">{formData.location.length}/200</p>
        </div>

        {/* Contact Information */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              name="preferredContactEmail"
              value={formData.preferredContactEmail}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="your.email@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone
            </label>
            <input
              type="tel"
              name="preferredContactPhone"
              value={formData.preferredContactPhone}
              onChange={handleInputChange}
              maxLength="50"
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="(+1) 555-0000"
            />
          </div>
        </div>

        {/* Attachments Section */}
        <div className="border-t pt-4">
          <h4 className="font-medium text-gray-900 mb-3">Attachments</h4>
          
          {/* Existing Attachments */}
          {ticket.attachments && ticket.attachments.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Current Attachments ({ticket.attachments.length})</p>
              <div className="space-y-2">
                {ticket.attachments.map((attachment) => (
                  <div key={attachment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md border border-gray-200">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{attachment.fileName}</p>
                      <p className="text-xs text-gray-500">
                        {(attachment.fileSize / 1024).toFixed(2)} KB • Uploaded by {attachment.uploadedByName || 'Unknown'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteExistingAttachment(attachment.id)}
                      className="ml-3 p-2 text-red-600 hover:bg-red-50 rounded"
                      title="Delete attachment"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Files Section */}
          {newFiles.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">New Files to Upload ({newFiles.length})</p>
              <div className="space-y-2">
                {newFiles.map((file, index) => (
                  <div key={index} className="relative">
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-md border border-blue-200">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-900">{file.name}</p>
                        <p className="text-xs text-blue-700">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                        {filePreviews[index] && (
                          <img
                            src={filePreviews[index]}
                            alt="Preview"
                            className="mt-2 h-32 w-32 object-cover rounded"
                          />
                        )}
                        {uploadProgress[index] !== undefined && (
                          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${uploadProgress[index]}%` }}
                            />
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveNewFile(index)}
                        disabled={isUploadingAttachments}
                        className="ml-3 p-2 text-gray-600 hover:bg-gray-100 rounded disabled:opacity-50"
                        title="Remove file"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* File Upload Area */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition"
          >
            <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
            <p className="text-sm font-medium text-gray-700">Click to upload or drag and drop</p>
            <p className="text-xs text-gray-500 mt-1">
              PNG, JPG or WebP up to 5MB each
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Max {MAX_FILES} files total ({(ticket.attachments?.length || 0) + newFiles.length} already)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
              disabled={isUploadingAttachments}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t">
          <button
            type="submit"
            disabled={isSaving}
            className={`flex-1 px-4 py-2 text-white rounded-md font-medium ${
              isSaving
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-md font-medium hover:bg-gray-200 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default TicketEditForm;
