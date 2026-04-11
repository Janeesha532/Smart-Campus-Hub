import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Users, FileText } from 'lucide-react';
import BookingStatusBadge from './BookingStatusBadge';
import bookingService from '../../services/bookingService';

const ACCENT = {
  PENDING: '#eab308',
  APPROVED: '#22c55e',
  REJECTED: '#ef4444',
  CANCELLED: '#94a3b8',
};

const rowIcon = { color: '#94a3b8', flexShrink: 0 };

const BookingCard = ({ booking, onCancel }) => {
  const [isCancelling, setIsCancelling] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState(null);

  const canCancel = booking.status === 'PENDING' || booking.status === 'APPROVED';
  const accent = ACCENT[booking.status] || '#6366f1';

  const handleCancelClick = () => {
    setShowConfirm(true);
    setError(null);
  };

  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    setError(null);
    try {
      await bookingService.cancelBooking(booking.id);
      setShowConfirm(false);
      onCancel?.();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not cancel');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleCancelDialog = () => {
    setShowConfirm(false);
    setError(null);
  };

  const cardStyle = {
    position: 'relative',
    background: '#ffffff',
    borderRadius: '16px',
    border: '1px solid rgba(226, 232, 240, 0.95)',
    boxShadow: '0 4px 24px rgba(15, 23, 42, 0.06)',
    overflow: 'hidden',
    transition: 'box-shadow 0.2s ease, transform 0.2s ease',
  };

  return (
    <div
      style={cardStyle}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 12px 40px rgba(15, 23, 42, 0.1)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 4px 24px rgba(15, 23, 42, 0.06)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '4px',
          background: accent,
          borderRadius: '16px 0 0 16px',
        }}
      />
      <div style={{ padding: '22px 22px 22px 26px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
            marginBottom: '14px',
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '1.125rem',
              fontWeight: 700,
              color: '#0f172a',
              letterSpacing: '-0.02em',
              lineHeight: 1.3,
            }}
          >
            {booking.resourceName || 'Resource'}
          </h3>
          <BookingStatusBadge status={booking.status} />
        </div>

        {booking.resourceLocation && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
              marginBottom: '16px',
              fontSize: '0.875rem',
              color: '#64748b',
            }}
          >
            <MapPin size={16} style={{ ...rowIcon, marginTop: '2px' }} />
            <span>{booking.resourceLocation}</span>
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: '16px',
            padding: '14px',
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={16} style={rowIcon} />
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Date
              </div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#334155' }}>{booking.date}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={16} style={rowIcon} />
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Time
              </div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#334155' }}>
                {booking.startTime} – {booking.endTime}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
          <FileText size={16} style={{ ...rowIcon, marginTop: '2px' }} />
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#475569', lineHeight: 1.55 }}>
            <span style={{ fontWeight: 600, color: '#334155' }}>Purpose · </span>
            {booking.purpose}
          </p>
        </div>

        {booking.expectedAttendees != null && booking.expectedAttendees !== '' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Users size={16} style={rowIcon} />
            <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
              <span style={{ fontWeight: 600, color: '#475569' }}>Attendees · </span>
              {booking.expectedAttendees}
            </span>
          </div>
        )}

        {booking.adminMessage && (
          <div
            style={{
              marginTop: '12px',
              padding: '12px 14px',
              background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
              border: '1px solid #c7d2fe',
              borderRadius: '10px',
              fontSize: '0.8125rem',
              color: '#3730a3',
              lineHeight: 1.5,
            }}
          >
            <span style={{ fontWeight: 700 }}>Message from admin · </span>
            {booking.adminMessage}
          </div>
        )}

        {booking.status === 'REJECTED' && booking.rejectionReason && (
          <div
            style={{
              marginTop: '12px',
              padding: '12px 14px',
              background: 'linear-gradient(135deg, #fef2f2 0%, #fff1f2 100%)',
              border: '1px solid #fecaca',
              borderRadius: '10px',
              fontSize: '0.8125rem',
              color: '#991b1b',
              lineHeight: 1.5,
            }}
          >
            <span style={{ fontWeight: 700 }}>Reason · </span>
            {booking.rejectionReason}
          </div>
        )}

        {error && (
          <div
            style={{
              marginTop: '12px',
              padding: '10px 12px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              color: '#b91c1c',
            }}
          >
            {error}
          </div>
        )}

        {canCancel && (
          <div style={{ marginTop: '18px' }}>
            {!showConfirm ? (
              <button
                type="button"
                onClick={handleCancelClick}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#dc2626',
                  background: '#fff',
                  border: '1px solid #fecaca',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#fef2f2';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#fff';
                }}
              >
                Cancel booking
              </button>
            ) : (
              <div
                style={{
                  padding: '14px',
                  background: '#fafafa',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <p style={{ margin: '0 0 12px', fontSize: '0.875rem', color: '#64748b' }}>
                  Cancel this booking? This cannot be undone.
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={handleCancelDialog}
                    disabled={isCancelling}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: '#475569',
                      background: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      cursor: isCancelling ? 'not-allowed' : 'pointer',
                      opacity: isCancelling ? 0.6 : 1,
                    }}
                  >
                    Keep
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmCancel}
                    disabled={isCancelling}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      color: '#fff',
                      background: isCancelling ? '#f87171' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: isCancelling ? 'not-allowed' : 'pointer',
                      boxShadow: isCancelling ? 'none' : '0 4px 14px rgba(220, 38, 38, 0.35)',
                    }}
                  >
                    {isCancelling ? 'Cancelling…' : 'Confirm cancel'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingCard;
