import React, { useState, useEffect } from 'react';
import { resourceService, bookingService, userService } from '../services/api';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState({
    totalResources: 0,
    activeResources: 0,
    outOfServiceResources: 0,
    lectureHalls: 0,
    labs: 0,
    meetingRooms: 0,
    equipmentCount: 0
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, usersRes] = await Promise.all([
        resourceService.getAnalytics(),
        userService.getAll()
      ]);
      
      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.data);
      }
      if (usersRes.data.success) {
        setUsers(usersRes.data.data);
      }
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await userService.updateRole(userId, newRole);
      fetchData();
    } catch (err) {
      setError('Failed to update role');
    }
  };

  const handleDeactivate = async (userId) => {
    if (window.confirm('Deactivate this user?')) {
      try {
        await userService.deactivate(userId);
        fetchData();
      } catch (err) {
        setError('Failed to deactivate user');
      }
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <h2>Admin Dashboard</h2>
      {error && <div className="error-message">{error}</div>}

      {/* Analytics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card">
          <h3>Total Resources</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#007bff' }}>{analytics.totalResources}</p>
        </div>
        <div className="card">
          <h3>Active Resources</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#28a745' }}>{analytics.activeResources}</p>
        </div>
        <div className="card">
          <h3>Out of Service</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#dc3545' }}>{analytics.outOfServiceResources}</p>
        </div>
        <div className="card">
          <h3>Lecture Halls</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{analytics.lectureHalls}</p>
        </div>
        <div className="card">
          <h3>Labs</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{analytics.labs}</p>
        </div>
        <div className="card">
          <h3>Meeting Rooms</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{analytics.meetingRooms}</p>
        </div>
      </div>

      {/* User Management */}
      <div className="card">
        <h3>User Management</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    className="form-control"
                    style={{ width: '120px' }}
                  >
                    <option value="USER">User</option>
                    <option value="TECHNICIAN">Technician</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </td>
                <td>
                  <span className={`badge badge-${user.active ? 'success' : 'secondary'}`}>
                    {user.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  {user.active && (
                    <button 
                      className="btn btn-danger"
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                      onClick={() => handleDeactivate(user.id)}
                    >
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Quick Links */}
      <div className="card">
        <h3>Quick Links</h3>
        <div style={{ display: 'flex', gap: '10px' }}>
          <a href="/resources/new" className="btn btn-primary">Add Resource</a>
          <a href="/resources" className="btn btn-secondary">Manage Resources</a>
          <a href="/bookings" className="btn btn-secondary">View All Bookings</a>
          <a href="/tickets" className="btn btn-secondary">View All Tickets</a>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
