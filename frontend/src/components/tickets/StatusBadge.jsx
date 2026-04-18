import React from 'react';

const BASE = {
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
  OPEN: { background: '#dbeafe', color: '#1e40af', border: '1px solid #93c5fd' },
  IN_PROGRESS: { background: '#fef9c3', color: '#854d0e', border: '1px solid #fde047' },
  WAITING_FOR_END_USER_RESPONSE: { background: '#ffedd5', color: '#9a3412', border: '1px solid #fdba74' },
  RESOLVED: { background: '#dcfce7', color: '#166534', border: '1px solid #86efac' },
  CLOSED: { background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' },
  REJECTED: { background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5' },
};

const LABELS = {
  OPEN: 'Open',
  IN_PROGRESS: 'In progress',
  WAITING_FOR_END_USER_RESPONSE: 'Waiting for end user response',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
  REJECTED: 'Rejected',
};

const TicketStatusBadge = ({ status }) => {
  const scheme = SCHEMES[status] || {
    background: '#f1f5f9',
    color: '#475569',
    border: '1px solid #e2e8f0',
  };
  const label = LABELS[status] || status?.replace(/_/g, ' ') || '—';

  return <span style={{ ...BASE, ...scheme }}>{label}</span>;
};

export default TicketStatusBadge;
