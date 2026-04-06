import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookingService } from '../services/api';

const Bookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      let response;
      
      if (user?.role === 'ADMIN') {
        const params = filter ? { status: filter } : {};
        response = await bookingService.getAll(params);
      } else {
        response = await bookingService.getMyBookings();
      }
      
      if (response.data.success) {
        setBookings(response.data.data);
      }
    } catch (err) {
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await bookingService.cancel(id);
        fetchBookings();
      } catch (err) {
        setError('Failed to cancel booking');
      }
    }
  };

  const handleApprove = async (id) => {
    try {
      await bookingService.approve(id);
      fetchBookings();
    } catch (err) {
      setError('Failed to approve booking');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Enter rejection reason:');
    if (reason !== null) {
      try {
        await bookingService.reject(id, reason);
        fetchBookings();
      } catch (err) {
        setError('Failed to reject booking');
      }
    }
  };

  const getStatusBadgeClass = (status) => {
    return `badge badge-${status.toLowerCase()}`;
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>{user?.role === 'ADMIN' ? 'All Bookings' : 'My Bookings'}</h2>
          <a href="/bookings/new" className="btn btn-primary">New Booking</a>
        </div>

        {error && <div className="error-message">{error}</div>}

        {user?.role === 'ADMIN' && (
          <div style={{ marginBottom: '20px' }}>
            <select 
              className="form-control" 
              style={{ width: '200px', display: 'inline-block' }}
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                fetchBookings();
              }}
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        )}

        <table className="table">
          <thead>
            <tr>
              <th>Resource</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Purpose</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(booking => (
              <tr key={booking.id}>
                <td>{booking.resourceName}</td>
                <td>{new Date(booking.startTime).toLocaleString()}</td>
                <td>{new Date(booking.endTime).toLocaleString()}</td>
                <td>{booking.purpose}</td>
                <td>
                  <span className={getStatusBadgeClass(booking.status)}>
                    {booking.status}
                  </span>
                </td>
                <td>
                  {user?.role === 'ADMIN' && booking.status === 'PENDING' && (
                    <>
                      <button 
                        className="btn btn-success" 
                        style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                        onClick={() => handleApprove(booking.id)}
                      >
                        Approve
                      </button>
                      <button 
                        className="btn btn-danger" 
                        style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                        onClick={() => handleReject(booking.id)}
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {(booking.status === 'PENDING' || booking.status === 'APPROVED') && (
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                      onClick={() => handleCancel(booking.id)}
                    >
                      Cancel
                    </button>
                  )}
                  {booking.rejectionReason && (
                    <div style={{ fontSize: '12px', color: '#dc3545', marginTop: '5px' }}>
                      Reason: {booking.rejectionReason}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {bookings.length === 0 && (
          <p style={{ textAlign: 'center', color: '#666' }}>No bookings found</p>
        )}
      </div>
    </div>
  );
};

export default Bookings;
