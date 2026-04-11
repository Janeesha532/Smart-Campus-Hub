import React from 'react';

const BADGE_BASE = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '4px 10px',
  borderRadius: '9999px',
  fontSize: '11px',
  fontWeight: 600,
  letterSpacing: '0.02em',
  textTransform: 'uppercase',
};

const SCHEMES = {
  PENDING: { background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047' },
  APPROVED: { background: '#dcfce7', color: '#166534', border: '1px solid #86efac' },
  REJECTED: { background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5' },
  CANCELLED: { background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' },
};

const LABELS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

const BookingStatusBadge = ({ status }) => {
  const scheme = SCHEMES[status] || {
    background: '#f1f5f9',
    color: '#475569',
    border: '1px solid #e2e8f0',
  };
  const label = LABELS[status] || status;

  return (
    <span style={{ ...BADGE_BASE, ...scheme }}>
      {label}
    </span>
  );
};

export default BookingStatusBadge;
