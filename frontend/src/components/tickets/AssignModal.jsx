import React, { useState, useEffect } from 'react';
import ticketService from '../../services/ticketService';
import userService from '../../services/userService';

/**
 * AssignModal Component - Modal for assigning a technician to a ticket.
 * Fetches available technicians from the admin API.
 */
const AssignModal = ({ isOpen, onClose, ticket, onAssigned }) => {
  const [technicians, setTechnicians] = useState([]);
  const [selectedTechnicianId, setSelectedTechnicianId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch technicians when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchTechnicians();
    }
  }, [isOpen]);

  const fetchTechnicians = async () => {
    setError(null);
    try {
      const techUsers = await userService.getTechnicians();
      setTechnicians(Array.isArray(techUsers) ? techUsers : []);
    } catch (err) {
      setTechnicians([]);
      setError(err.response?.data?.message || err.message || 'Failed to load technicians');
    }
  };

  const handleSubmit = async () => {
    if (!selectedTechnicianId) {
      setError('Please select a technician');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await ticketService.assignTechnician(ticket.id, parseInt(selectedTechnicianId, 10));
      onAssigned?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedTechnicianId('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" 
        onClick={handleClose} 
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          {/* Header */}
          <div className="mb-4">
            <h3 className="text-lg font-medium text-gray-900">Assign Technician</h3>
            <p className="text-sm text-gray-500 mt-1">
              Ticket #{ticket?.id}: {ticket?.title}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Technician Select */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Technician
            </label>
            <select
              value={selectedTechnicianId}
              onChange={(e) => {
                setSelectedTechnicianId(e.target.value);
                setError(null);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose a technician...</option>
              {technicians.map((tech) => (
                <option key={tech.id} value={tech.id}>
                  {tech.name} ({tech.email})
                </option>
              ))}
            </select>
            {technicians.length === 0 && (
              <p className="mt-2 text-xs text-gray-500">
                No active technicians found. Add technician users first, then assign the ticket.
              </p>
            )}
          </div>

          {/* Current Assignment Info */}
          {ticket?.assignedToName && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                <span className="font-medium">Currently assigned to:</span> {ticket.assignedToName}
              </p>
              <p className="text-xs text-yellow-600 mt-1">
                Assigning a new technician will replace the current assignment.
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end space-x-3">
            <button
              onClick={handleClose}
              disabled={loading}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || !selectedTechnicianId}
              className={`px-4 py-2 text-white rounded-md ${
                loading || !selectedTechnicianId
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {loading ? 'Assigning...' : 'Assign Technician'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignModal;
