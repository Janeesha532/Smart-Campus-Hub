import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketService, resourceService } from '../services/api';

const TicketForm = () => {
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [formData, setFormData] = useState({
    resourceId: '',
    location: '',
    category: 'EQUIPMENT_FAULT',
    description: '',
    priority: 'MEDIUM',
    contactDetails: ''
  });
  const [files, setFiles] = useState([]);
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
      console.error('Failed to load resources');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 3) {
      setError('Maximum 3 files allowed');
      return;
    }
    setFiles(selectedFiles);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Create ticket first
      const response = await ticketService.create(formData);
      const ticketId = response.data.data.id;

      // Upload attachments if any
      if (files.length > 0) {
        await ticketService.uploadAttachments(ticketId, files);
      }

      navigate('/tickets/my');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Create Incident Ticket</h2>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              name="category"
              className="form-control"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="EQUIPMENT_FAULT">Equipment Fault</option>
              <option value="FACILITY_DAMAGE">Facility Damage</option>
              <option value="CLEANING">Cleaning</option>
              <option value="IT_ISSUE">IT Issue</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Related Resource (Optional)</label>
            <select
              name="resourceId"
              className="form-control"
              value={formData.resourceId}
              onChange={handleChange}
            >
              <option value="">Select a resource</option>
              {resources.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Location (if not related to a resource)</label>
            <input
              type="text"
              name="location"
              className="form-control"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Building A, Floor 2"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
              placeholder="Describe the issue in detail..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              name="priority"
              className="form-control"
              value={formData.priority}
              onChange={handleChange}
              required
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Contact Details</label>
            <input
              type="text"
              name="contactDetails"
              className="form-control"
              value={formData.contactDetails}
              onChange={handleChange}
              placeholder="Phone or email for updates"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Attachments (Max 3 images)</label>
            <input
              type="file"
              className="form-control"
              accept="image/*"
              multiple
              onChange={handleFileChange}
            />
            {files.length > 0 && (
              <small style={{ display: 'block', marginTop: '5px' }}>
                {files.length} file(s) selected
              </small>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Ticket'}
          </button>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={() => navigate('/tickets/my')}
            style={{ marginLeft: '10px' }}
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
};

export default TicketForm;
