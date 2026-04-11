import React from 'react';

const BASE = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '3px 8px',
  borderRadius: '8px',
  fontSize: '10px',
  fontWeight: 700,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
};

const SCHEMES = {
  LOW: { background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' },
  MEDIUM: { background: '#dbeafe', color: '#1d4ed8', border: '1px solid #93c5fd' },
  HIGH: { background: '#ffedd5', color: '#c2410c', border: '1px solid #fdba74' },
  CRITICAL: { background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5' },
};

const LABELS = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', CRITICAL: 'Critical' };

const PriorityBadge = ({ priority }) => {
  const scheme = SCHEMES[priority] || {
    background: '#f1f5f9',
    color: '#475569',
    border: '1px solid #e2e8f0',
  };
  const label = LABELS[priority] || priority;

  return <span style={{ ...BASE, ...scheme }}>{label}</span>;
};

export default PriorityBadge;
