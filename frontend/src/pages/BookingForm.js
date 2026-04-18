import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingService, resourceService } from '../services/api';

const BookingForm = () => {
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [formData, setFormData] = useState({
    resourceId: '',
    startTime: '',
    endTime: '',
    purpose: '',
    attendees: 1
  });
  const [conflict, setConflict] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const response = await resourceService.getAll({ status: 'ACTIVE' });
      if (response.data.success) {
        setResources(response.data.data);
      }
    } catch (err) {
      setError('Failed to load resources');
    }
  };

  const checkConflict = async () => {
    if (!formData.resourceId || !formData.startTime || !formData.endTime) return;
    
    try {
      const response = await bookingService.checkConflict(
        formData.resourceId,
        formData.startTime,
        formData.endTime
      );
      setConflict(response.data.data);
    } catch (err) {
      console.error('Conflict check failed', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setConflict(null);
  };

  const handleTimeChange = async (e) => {
    handleChange(e);
    // Debounce conflict check
    setTimeout(() => checkConflict(), 500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (conflict?.hasConflict) {
      setError('This time slot is not available. Please choose a different time.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await bookingService.create(formData);
      navigate('/bookings/my');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Create Booking Request</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        {conflict && (
          <div className={conflict.hasConflict ? "error-message" : "success-message"}>
            {conflict.conflictMessage}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Resource</label>
            <select
              name="resourceId"
              className="form-control"
              value={formData.resourceId}
              onChange={handleChange}
              required
            >
              <option value="">Select a resource</option>
              {resources.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.type}) - Capacity: {r.capacity}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Start Time</label>
            <input
              type="datetime-local"
              name="startTime"
              className="form-control"
              value={formData.startTime}
              onChange={handleTimeChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">End Time</label>
            <input
              type="datetime-local"
              name="endTime"
              className="form-control"
              value={formData.endTime}
              onChange={handleTimeChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Purpose</label>
            <input
              type="text"
              name="purpose"
              className="form-control"
              value={formData.purpose}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Expected Attendees</label>
            <input
              type="number"
              name="attendees"
              className="form-control"
              value={formData.attendees}
              onChange={handleChange}
              min="1"
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading || conflict?.hasConflict}
          >
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={() => navigate('/bookings/my')}
            style={{ marginLeft: '10px' }}
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;
