import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { resourceService } from '../services/api';

const Resources = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [filters, setFilters] = useState({
    type: '',
    location: '',
    minCapacity: '',
    status: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.type) params.type = filters.type;
      if (filters.location) params.location = filters.location;
      if (filters.minCapacity) params.minCapacity = filters.minCapacity;
      if (filters.status) params.status = filters.status;
      
      const response = await resourceService.getAll(params);
      if (response.data.success) {
        setResources(response.data.data);
      }
    } catch (err) {
      setError('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const applyFilters = () => {
    fetchResources();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      try {
        await resourceService.delete(id);
        fetchResources();
      } catch (err) {
        setError('Failed to delete resource');
      }
    }
  };

  const handleStatusToggle = async (id, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'OUT_OF_SERVICE' : 'ACTIVE';
    try {
      await resourceService.updateStatus(id, newStatus);
      fetchResources();
    } catch (err) {
      setError('Failed to update status');
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Resources Catalogue</h2>
          {user?.role === 'ADMIN' && (
            <a href="/resources/new" className="btn btn-primary">Add Resource</a>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}

        {/* Filters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginBottom: '20px' }}>
          <select name="type" className="form-control" value={filters.type} onChange={handleFilterChange}>
            <option value="">All Types</option>
            <option value="LECTURE_HALL">Lecture Hall</option>
            <option value="LAB">Lab</option>
            <option value="MEETING_ROOM">Meeting Room</option>
            <option value="EQUIPMENT">Equipment</option>
          </select>
          
          <input
            type="text"
            name="location"
            className="form-control"
            placeholder="Location"
            value={filters.location}
            onChange={handleFilterChange}
          />
          
          <input
            type="number"
            name="minCapacity"
            className="form-control"
            placeholder="Min Capacity"
            value={filters.minCapacity}
            onChange={handleFilterChange}
          />
          
          <select name="status" className="form-control" value={filters.status} onChange={handleFilterChange}>
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="OUT_OF_SERVICE">Out of Service</option>
          </select>
          
          <button className="btn btn-primary" onClick={applyFilters}>Apply Filters</button>
        </div>

        {/* Resources Table */}
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Capacity</th>
              <th>Location</th>
              <th>Status</th>
              {user?.role === 'ADMIN' && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {resources.map(resource => (
              <tr key={resource.id}>
                <td>{resource.name}</td>
                <td>{resource.type}</td>
                <td>{resource.capacity}</td>
                <td>{resource.location}</td>
                <td>
                  <span className={`badge badge-${resource.status.toLowerCase().replace('_', '-')}`}>
                    {resource.status}
                  </span>
                </td>
                {user?.role === 'ADMIN' && (
                  <td>
                    <button 
                      className="btn btn-secondary" 
                      style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                      onClick={() => handleStatusToggle(resource.id, resource.status)}
                    >
                      Toggle Status
                    </button>
                    <a 
                      href={`/resources/${resource.id}/edit`}
                      className="btn btn-primary"
                      style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                    >
                      Edit
                    </a>
                    <button 
                      className="btn btn-danger"
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                      onClick={() => handleDelete(resource.id)}
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        
        {resources.length === 0 && (
          <p style={{ textAlign: 'center', color: '#666' }}>No resources found</p>
        )}
      </div>
    </div>
  );
};

export default Resources;
