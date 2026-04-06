import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import bookingService from '../services/bookingService';
import resourceService from '../services/resourceService';
import ConflictAlert from '../components/bookings/ConflictAlert';

/**
 * BookingRequestPage Component - Multi-step form for requesting a resource booking.
 * Step 1: Select a resource from available ACTIVE resources.
 * Step 2: Fill in booking details (date, time, purpose, attendees).
 */
const BookingRequestPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(true);
  const [selectedResource, setSelectedResource] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [conflictError, setConflictError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Form data for step 2
  const [formData, setFormData] = useState({
    date: '',
    startTime: '09:00',
    endTime: '10:00',
    purpose: '',
    expectedAttendees: '',
  });

  // Form validation errors
  const [errors, setErrors] = useState({});

  // Fetch available resources on mount
  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    setLoadingResources(true);
    try {
      const data = await resourceService.getAllResources({ status: 'ACTIVE' }, 0, 100);
      setResources(data.content || []);
    } catch (err) {
      setConflictError(err.message);
    } finally {
      setLoadingResources(false);
    }
  };

  /**
   * Handles resource selection from step 1.
   */
  const handleResourceSelect = (resource) => {
    setSelectedResource(resource);
    setStep(2);
    setConflictError(null);
  };

  /**
   * Goes back to resource selection.
   */
  const handleBack = () => {
    setStep(1);
    setSelectedResource(null);
    setConflictError(null);
    setErrors({});
  };

  /**
   * Handles form field changes.
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    // Clear conflict error when user changes something
    if (conflictError) {
      setConflictError(null);
    }
  };

  /**
   * Validates the form before submission.
   */
  const validate = () => {
    const newErrors = {};
    const today = new Date().toISOString().split('T')[0];

    if (!formData.date) {
      newErrors.date = 'Date is required';
    } else if (formData.date < today) {
      newErrors.date = 'Date cannot be in the past';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    } else if (formData.endTime <= formData.startTime) {
      newErrors.endTime = 'End time must be after start time';
    }

    if (!formData.purpose.trim()) {
      newErrors.purpose = 'Purpose is required';
    }

    if (formData.expectedAttendees && formData.expectedAttendees < 1) {
      newErrors.expectedAttendees = 'Must be at least 1';
    }

    // Validate within resource availability if selected
    if (selectedResource) {
      if (formData.startTime < selectedResource.availabilityStart) {
        newErrors.startTime = `Start time must be after ${selectedResource.availabilityStart}`;
      }
      if (formData.endTime > selectedResource.availabilityEnd) {
        newErrors.endTime = `End time must be before ${selectedResource.availabilityEnd}`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handles form submission.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setConflictError(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      const bookingData = {
        resourceId: selectedResource.id,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        purpose: formData.purpose.trim(),
        expectedAttendees: formData.expectedAttendees ? parseInt(formData.expectedAttendees, 10) : null,
      };

      await bookingService.createBooking(bookingData);
      setSuccessMessage('Booking request submitted successfully!');
      
      // Redirect after short delay
      setTimeout(() => {
        navigate('/bookings/my');
      }, 2000);
    } catch (err) {
      if (err.message.includes('already booked')) {
        setConflictError(err.message);
      } else {
        setConflictError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (successMessage) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
            <svg className="mx-auto h-12 w-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="mt-4 text-xl font-semibold text-green-900">{successMessage}</h2>
            <p className="mt-2 text-green-700">Redirecting to your bookings...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Request a Booking</h1>
          <div className="mt-2 flex items-center text-sm text-gray-600">
            <span className={`font-medium ${step === 1 ? 'text-blue-600' : ''}`}>Step 1: Select Resource</span>
            <svg className="mx-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className={`font-medium ${step === 2 ? 'text-blue-600' : ''}`}>Step 2: Booking Details</span>
          </div>
        </div>

        {/* Conflict Alert */}
        {conflictError && <ConflictAlert message={conflictError} onDismiss={() => setConflictError(null)} />}

        {/* Step 1: Resource Selection */}
        {step === 1 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Select a Resource</h2>
            
            {loadingResources ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : resources.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <p className="text-gray-500">No resources available for booking</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {resources.map((resource) => (
                  <button
                    key={resource.id}
                    onClick={() => handleResourceSelect(resource)}
                    className="text-left p-4 bg-white rounded-lg shadow hover:shadow-md transition-shadow border-2 border-transparent hover:border-blue-500"
                  >
                    <h3 className="font-semibold text-gray-900">{resource.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{resource.location}</p>
                    <p className="text-sm text-gray-500 mt-2">
                      Available: {resource.availabilityStart} - {resource.availabilityEnd}
                    </p>
                    {resource.capacity && (
                      <p className="text-sm text-gray-500">Capacity: {resource.capacity}</p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Booking Details Form */}
        {step === 2 && selectedResource && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Booking Details</h2>
                <p className="text-gray-600 mt-1">
                  Booking: <span className="font-medium">{selectedResource.name}</span> at {selectedResource.location}
                </p>
              </div>
              <button
                onClick={handleBack}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                ← Change Resource
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.date ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
              </div>

              {/* Time Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.startTime ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.startTime && <p className="mt-1 text-sm text-red-600">{errors.startTime}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.endTime ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.endTime && <p className="mt-1 text-sm text-red-600">{errors.endTime}</p>}
                </div>
              </div>

              {/* Purpose */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Purpose <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="purpose"
                  rows={3}
                  value={formData.purpose}
                  onChange={handleChange}
                  placeholder="Describe the purpose of this booking..."
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                    errors.purpose ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.purpose && <p className="mt-1 text-sm text-red-600">{errors.purpose}</p>}
              </div>

              {/* Expected Attendees */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expected Attendees (optional)
                </label>
                <input
                  type="number"
                  name="expectedAttendees"
                  value={formData.expectedAttendees}
                  onChange={handleChange}
                  min="1"
                  placeholder="e.g., 10"
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.expectedAttendees ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.expectedAttendees && (
                  <p className="mt-1 text-sm text-red-600">{errors.expectedAttendees}</p>
                )}
              </div>

              {/* Submit */}
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`px-6 py-2 text-white rounded-md ${
                    submitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingRequestPage;
