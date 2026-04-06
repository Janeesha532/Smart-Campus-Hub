import React, { useState, useEffect } from 'react';
import { notificationService } from '../services/api';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationService.getAll();
      if (response.data.success) {
        setNotifications(response.data.data);
      }
    } catch (err) {
      setError('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch (err) {
      setError('Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } catch (err) {
      setError('Failed to mark all as read');
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.delete(id);
      fetchNotifications();
    } catch (err) {
      setError('Failed to delete notification');
    }
  };

  const getNotificationLink = (notification) => {
    if (notification.relatedEntityType === 'BOOKING') {
      return `/bookings`;
    } else if (notification.relatedEntityType === 'TICKET') {
      return `/tickets/${notification.relatedEntityId}`;
    }
    return '#';
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Notifications</h2>
          {notifications.some(n => !n.isRead) && (
            <button className="btn btn-primary" onClick={handleMarkAllAsRead}>
              Mark All as Read
            </button>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}

        {notifications.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666' }}>No notifications</p>
        ) : (
          notifications.map(notification => (
            <div 
              key={notification.id}
              style={{
                padding: '15px',
                borderBottom: '1px solid #eee',
                backgroundColor: notification.isRead ? 'white' : '#f0f8ff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start'
              }}
            >
              <div style={{ flex: 1 }}>
                <a 
                  href={getNotificationLink(notification)}
                  style={{ 
                    textDecoration: 'none', 
                    color: 'inherit',
                    fontWeight: notification.isRead ? 'normal' : 'bold'
                  }}
                >
                  <p>{notification.message}</p>
                  <small style={{ color: '#666' }}>
                    {new Date(notification.createdAt).toLocaleString()}
                  </small>
                </a>
              </div>
              
              <div style={{ display: 'flex', gap: '5px' }}>
                {!notification.isRead && (
                  <button 
                    className="btn btn-secondary"
                    style={{ padding: '5px 10px', fontSize: '12px' }}
                    onClick={() => handleMarkAsRead(notification.id)}
                  >
                    Mark Read
                  </button>
                )}
                <button 
                  className="btn btn-danger"
                  style={{ padding: '5px 10px', fontSize: '12px' }}
                  onClick={() => handleDelete(notification.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
