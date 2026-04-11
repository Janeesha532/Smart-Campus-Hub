import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import notificationService from '../services/notificationService';

/**
 * NotificationsPage Component
 * Full paginated list of all notifications for the logged-in user.
 */
const NotificationsPage = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'unread'
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchNotifications = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const data = await notificationService.getNotifications(page, 20);
        setNotifications(data.content || []);
        setTotalPages(data.totalPages || 0);
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [page]
  );

  const handleMarkAsRead = async (id, e) => {
    e.stopPropagation();
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this notification?')) return;
    try {
      await notificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  const handleNotificationClick = (notification) => {
    // Mark as read
    if (!notification.read) {
      notificationService.markAsRead(notification.id);
    }

    // Navigate based on reference type
    if (notification.referenceType === 'BOOKING') {
      navigate('/bookings/my');
    } else if (notification.referenceType === 'TICKET' && notification.referenceId) {
      navigate(`/tickets/${notification.referenceId}`);
    } else if (notification.referenceType === 'RESOURCE') {
      navigate('/resources');
    } else if (notification.referenceType === 'PROFILE') {
      navigate('/profile');
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'BOOKING_APPROVED':
      case 'BOOKING_REJECTED':
      case 'BOOKING_CANCELLED':
      case 'BOOKING_SUBMITTED':
      case 'ADMIN_NEW_BOOKING':
      case 'ADMIN_BOOKING_CANCELLED':
      case 'BOOKING_ADMIN_REPLY':
        return { icon: '📅', color: '#1d4ed8', bgColor: 'rgba(29, 78, 216, 0.10)' };
      case 'TICKET_STATUS_CHANGED':
      case 'TICKET_ASSIGNED':
      case 'TICKET_ASSIGNMENT_UPDATE':
      case 'TICKET_SUBMITTED':
      case 'ADMIN_NEW_TICKET':
      case 'TICKET_DELETED':
        return { icon: '🎫', color: '#c2410c', bgColor: 'rgba(194, 65, 12, 0.10)' };
      case 'NEW_COMMENT':
        return { icon: '💬', color: '#6d28d9', bgColor: 'rgba(109, 40, 217, 0.10)' };
      case 'RESOURCE_CATALOG_CHANGED':
        return { icon: '🏛️', color: '#0d9488', bgColor: 'rgba(13, 148, 136, 0.10)' };
      case 'PROFILE_UPDATED':
      case 'ACCOUNT_UPDATED':
        return { icon: '👤', color: '#7c3aed', bgColor: 'rgba(124, 58, 237, 0.10)' };
      default:
        return { icon: '🔔', color: '#475569', bgColor: 'rgba(71, 85, 105, 0.10)' };
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const filteredNotifications = activeTab === 'unread'
    ? notifications.filter((n) => !n.read)
    : notifications;

  useEffect(() => {
    fetchNotifications(false);
  }, [fetchNotifications]);

  useEffect(() => {
    const id = setInterval(() => fetchNotifications(true), 20000);
    return () => clearInterval(id);
  }, [fetchNotifications]);

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 40 }}>
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, rgba(102,126,234,0.10) 0%, rgba(118,75,162,0.08) 50%, rgba(240,93,253,0.06) 100%)',
          border: '1px solid rgba(102,126,234,0.18)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.2, textTransform: 'uppercase', color: '#667eea', marginBottom: 6 }}>
              Notifications
            </div>
            <h2 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: '#0f172a' }}>Your activity feed</h2>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleMarkAllAsRead}
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              whiteSpace: 'nowrap',
              opacity: notifications.some((n) => !n.read) ? 1 : 0.75,
            }}
            disabled={loading}
            title="Marks all notifications as read"
          >
            Mark all as read
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 18, borderBottom: '1px solid rgba(15,23,42,0.08)' }}>
          {[
            { key: 'all', label: 'All' },
            { key: 'unread', label: 'Unread' },
          ].map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  border: active ? '1px solid rgba(102,126,234,0.45)' : '1px solid rgba(15,23,42,0.10)',
                  background: active ? 'rgba(102,126,234,0.14)' : 'rgba(255,255,255,0.70)',
                  color: active ? '#4f46e5' : '#334155',
                  fontWeight: 900,
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '28px 0' }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                border: '5px solid rgba(102,126,234,0.20)',
                borderTopColor: '#667eea',
                animation: 'spin 0.9s linear infinite',
              }}
            />
          </div>
        )}

        {/* Notifications List */}
        {!loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filteredNotifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 16px', background: 'rgba(255,255,255,0.75)', borderRadius: 16, border: '1px solid rgba(15,23,42,0.08)' }}>
                <div style={{ fontSize: 26, marginBottom: 6 }}>🔔</div>
                <div style={{ fontWeight: 900, color: '#334155', marginBottom: 4 }}>No notifications</div>
                <div style={{ color: '#64748b', fontSize: 14 }}>You're all caught up.</div>
              </div>
            ) : (
              filteredNotifications.map((notification) => {
                const { icon, color, bgColor } = getNotificationIcon(notification.type);
                const unread = !notification.read;

                return (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    style={{
                      padding: 16,
                      background: unread ? 'rgba(29, 78, 216, 0.035)' : 'rgba(255,255,255,0.85)',
                      borderRadius: 16,
                      border: unread ? '1px solid rgba(29, 78, 216, 0.22)' : '1px solid rgba(15,23,42,0.08)',
                      boxShadow: unread ? '0 10px 28px rgba(29, 78, 216, 0.07)' : 'none',
                      cursor: 'pointer',
                      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = unread ? '0 18px 36px rgba(29, 78, 216, 0.10)' : '0 10px 28px rgba(15,23,42,0.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = unread ? '0 10px 28px rgba(29, 78, 216, 0.07)' : 'none';
                    }}
                    role="button"
                  >
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 999,
                          background: bgColor,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          border: `1px solid rgba(255,255,255,0.6)`,
                        }}
                      >
                        <span style={{ fontSize: 20, color }}>{icon}</span>
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                          <div style={{ fontWeight: 950, color: unread ? '#0f172a' : '#334155', fontSize: 14 }}>
                            {notification.title || 'Notification'}
                          </div>
                          <div style={{ color: '#64748b', fontSize: 12, fontWeight: 800, whiteSpace: 'nowrap' }}>
                            {formatTimeAgo(notification.createdAt)}
                          </div>
                        </div>

                        <div style={{ marginTop: 6, color: '#475569', fontSize: 14, lineHeight: 1.4, wordBreak: 'break-word' }}>
                          {notification.message}
                        </div>

                        <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                          {!notification.read && (
                            <button
                              onClick={(e) => handleMarkAsRead(notification.id, e)}
                              className="btn btn-secondary"
                              style={{ padding: '8px 10px', borderRadius: 12, fontSize: 12, borderColor: 'rgba(59, 130, 246, 0.25)' }}
                            >
                              Mark as read
                            </button>
                          )}
                          <button
                            onClick={(e) => handleDelete(notification.id, e)}
                            className="btn btn-danger"
                            style={{ padding: '8px 10px', borderRadius: 12, fontSize: 12 }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 22 }}>
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 0}
              className="btn"
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: page === 0 ? '#e5e7eb' : '#007bff',
                color: page === 0 ? '#6b7280' : 'white',
                cursor: page === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              Previous
            </button>
            <div style={{ fontSize: 14, fontWeight: 900, color: '#334155' }}>
              Page {page + 1} of {totalPages}
            </div>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages - 1}
              className="btn"
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                background: page >= totalPages - 1 ? '#e5e7eb' : '#007bff',
                color: page >= totalPages - 1 ? '#6b7280' : 'white',
                cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
              }}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
