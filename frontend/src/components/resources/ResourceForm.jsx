import React, { useState, useEffect } from 'react';
import resourceService from '../../services/resourceService';

// Resource type options
const RESOURCE_TYPES = [
  { value: 'LECTURE_HALL', label: 'Lecture Hall' },
  { value: 'LAB', label: 'Lab' },
  { value: 'MEETING_ROOM', label: 'Meeting Room' },
  { value: 'EQUIPMENT', label: 'Equipment' },
];

// Room types (for conditional rendering)
const ROOM_TYPES = ['LECTURE_HALL', 'LAB', 'MEETING_ROOM'];

/**
 * ResourceForm Component - Modal form for adding/editing resources.
 * Validates input before submission and displays inline errors.
 */
const ResourceForm = ({ resource, isOpen, onClose }) => {
  const isEditing = !!resource;

  // Form state with all fields
  const [formData, setFormData] = useState({
    // Basic fields (always visible)
    name: '',
    type: 'LECTURE_HALL',
    capacity: '',
    location: '',
    availabilityStart: '08:00',
    availabilityEnd: '18:00',
    status: 'ACTIVE',
    // Room-specific fields
    building: '',
    floor: '',
    roomNumber: '',
    hasProjector: false,
    hasAC: false,
    // Equipment-specific fields
    quantity: '',
    storageLocation: '',
    brand: '',
    model: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // Check if current type is a room type
  const isRoomType = formData.type === 'LECTURE_HALL' || formData.type === 'LAB' || formData.type === 'MEETING_ROOM';
  const isEquipmentType = formData.type === 'EQUIPMENT';

  console.log('Current type:', formData.type, 'isRoomType:', isRoomType, 'isEquipmentType:', isEquipmentType);

  // Reset type-specific fields when type changes
  useEffect(() => {
    const newType = formData.type;
    const isNowRoom = newType === 'LECTURE_HALL' || newType === 'LAB' || newType === 'MEETING_ROOM';
    const isNowEquipment = newType === 'EQUIPMENT';
    
    setFormData((prev) => ({
      ...prev,
      // Reset room fields if switching to equipment
      ...(isNowEquipment && {
        building: '',
        floor: '',
        roomNumber: '',
        hasProjector: false,
        hasAC: false,
        capacity: '',
      }),
      // Reset equipment fields if switching to room
      ...(isNowRoom && {
        quantity: '',
        storageLocation: '',
        brand: '',
        model: '',
      }),
    }));
  }, [formData.type]);

  // Populate form when editing existing resource
  useEffect(() => {
    if (resource) {
      setFormData({
        name: resource.name || '',
        type: resource.type || 'LECTURE_HALL',
        capacity: resource.capacity || '',
        location: resource.location || '',
        availabilityStart: resource.availabilityStart || '08:00',
        availabilityEnd: resource.availabilityEnd || '18:00',
        status: resource.status || 'ACTIVE',
        // Room fields
        building: resource.building || '',
        floor: resource.floor || '',
        roomNumber: resource.roomNumber || '',
        hasProjector: resource.hasProjector || false,
        hasAC: resource.hasAC || false,
        // Equipment fields
        quantity: resource.quantity || '',
        storageLocation: resource.storageLocation || '',
        brand: resource.brand || '',
        model: resource.model || '',
      });
    }
  }, [resource]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setErrors({});
      setSubmitError(null);
      if (!isEditing) {
        setFormData({
          name: '',
          type: 'LECTURE_HALL',
          capacity: '',
          location: '',
          availabilityStart: '08:00',
          availabilityEnd: '18:00',
          status: 'ACTIVE',
          building: '',
          floor: '',
          roomNumber: '',
          hasProjector: false,
          hasAC: false,
          quantity: '',
          storageLocation: '',
          brand: '',
          model: '',
        });
      }
    }
  }, [isOpen, isEditing]);

  /**
   * Validates the form data.
   * Returns true if valid, false otherwise.
   */
  const validate = () => {
    const newErrors = {};

    // Basic validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length > 100) {
      newErrors.name = 'Name must not exceed 100 characters';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    // Time validation: end must be after start
    if (formData.availabilityStart >= formData.availabilityEnd) {
      newErrors.availabilityEnd = 'End time must be after start time';
    }

    // Room type validation
    if (isRoomType) {
      if (formData.capacity && (isNaN(formData.capacity) || formData.capacity < 1)) {
        newErrors.capacity = 'Capacity must be at least 1';
      }
      // Floor validation
      if (formData.floor && (isNaN(formData.floor) || formData.floor < 0)) {
        newErrors.floor = 'Floor must be 0 or greater';
      }
    }

    // Equipment type validation
    if (isEquipmentType) {
      if (!formData.quantity || isNaN(formData.quantity) || formData.quantity < 1) {
        newErrors.quantity = 'Quantity is required and must be at least 1';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handles form field changes.
   */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    setFormData((prev) => ({ ...prev, [name]: newValue }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  /**
   * Handles form submission.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      // Prepare data for submission
      const dataToSubmit = {
        ...formData,
        capacity: formData.capacity ? parseInt(formData.capacity, 10) : null,
        floor: formData.floor ? parseInt(formData.floor, 10) : null,
        quantity: formData.quantity ? parseInt(formData.quantity, 10) : null,
      };

      if (isEditing) {
        await resourceService.updateResource(resource.id, dataToSubmit);
      } else {
        await resourceService.createResource(dataToSubmit);
      }

      onClose(true); // Close with refresh flag
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Closes the modal without saving.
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
        <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {isEditing ? 'Edit Resource' : 'Add Resource'}
            </h2>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Submit Error */}
          {submitError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700 text-sm">{submitError}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ==================== BASIC INFO SECTION ==================== */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., Lecture Hall A"
                  />
                  {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                </div>

                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {RESOURCE_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="status"
                        value="ACTIVE"
                        checked={formData.status === 'ACTIVE'}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Active</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="status"
                        value="UNAVAILABLE"
                        checked={formData.status === 'UNAVAILABLE'}
                        onChange={handleChange}
                        className="h-4 w-4 text-red-600 focus:ring-red-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Unavailable</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="status"
                        value="MAINTENANCE"
                        checked={formData.status === 'MAINTENANCE'}
                        onChange={handleChange}
                        className="h-4 w-4 text-amber-600 focus:ring-amber-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Maintenance</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* ==================== LOCATION DETAILS SECTION ==================== */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Location Details</h3>
              
              {/* Location (always visible) */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  General Location <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.location ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={isRoomType ? "e.g., Main Campus" : "e.g., Storage Room A"}
                />
                {errors.location && <p className="mt-1 text-sm text-red-600">{errors.location}</p>}
              </div>

              {/* Room-specific location fields */}
              {isRoomType && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Building
                    </label>
                    <input
                      type="text"
                      name="building"
                      value={formData.building}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Building A"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Floor
                    </label>
                    <input
                      type="number"
                      name="floor"
                      value={formData.floor}
                      onChange={handleChange}
                      min="0"
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.floor ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="e.g., 1"
                    />
                    {errors.floor && <p className="mt-1 text-sm text-red-600">{errors.floor}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Room Number
                    </label>
                    <input
                      type="text"
                      name="roomNumber"
                      value={formData.roomNumber}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 101"
                    />
                  </div>
                </div>
              )}

              {/* Equipment-specific storage location */}
              {isEquipmentType && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Storage Location
                  </label>
                  <input
                    type="text"
                    name="storageLocation"
                    value={formData.storageLocation}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Cabinet B, Shelf 3"
                  />
                </div>
              )}
            </div>

            {/* ==================== ADDITIONAL DETAILS SECTION ==================== */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Details</h3>

              {/* Room-specific details */}
              {isRoomType && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Capacity (required for rooms) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Capacity <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="capacity"
                        value={formData.capacity}
                        onChange={handleChange}
                        min="1"
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.capacity ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="e.g., 50"
                      />
                      {errors.capacity && <p className="mt-1 text-sm text-red-600">{errors.capacity}</p>}
                    </div>
                  </div>

                  {/* Amenities checkboxes */}
                  <div className="flex space-x-6">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="hasProjector"
                        checked={formData.hasProjector}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Has Projector</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="hasAC"
                        checked={formData.hasAC}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Has AC</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Equipment-specific details */}
              {isEquipmentType && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Quantity (required for equipment) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      min="1"
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.quantity ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="e.g., 10"
                    />
                    {errors.quantity && <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>}
                  </div>

                  {/* Brand */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Brand
                    </label>
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Dell"
                    />
                  </div>

                  {/* Model */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Model
                    </label>
                    <input
                      type="text"
                      name="model"
                      value={formData.model}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., OptiPlex 7090"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* ==================== AVAILABILITY SECTION ==================== */}
            {!isEquipmentType && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Availability</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Available From <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="time"
                      name="availabilityStart"
                      value={formData.availabilityStart}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Available To <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="time"
                      name="availabilityEnd"
                      value={formData.availabilityEnd}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.availabilityEnd ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.availabilityEnd && (
                      <p className="mt-1 text-sm text-red-600">{errors.availabilityEnd}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-4 py-2 text-white rounded-md ${
                  isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResourceForm;
