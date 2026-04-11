import React from 'react';

const BASE = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '3px 8px',
  borderRadius: '8px',
  fontSize: '10px',
  fontWeight: 700,
  letterSpacing: '0.03em',
};

const SCHEMES = {
  ELECTRICAL: { background: '#fefce8', color: '#a16207', border: '1px solid #fde047' },
  PLUMBING: { background: '#ecfeff', color: '#0e7490', border: '1px solid #67e8f9' },
  IT_EQUIPMENT: { background: '#f3e8ff', color: '#7e22ce', border: '1px solid #d8b4fe' },
  FURNITURE: { background: '#fffbeb', color: '#b45309', border: '1px solid #fcd34d' },
  CLEANLINESS: { background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac' },
  OTHER: { background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0' },
};

const LABELS = {
  ELECTRICAL: 'Electrical',
  PLUMBING: 'Plumbing',
  IT_EQUIPMENT: 'IT equipment',
  FURNITURE: 'Furniture',
  CLEANLINESS: 'Cleanliness',
  OTHER: 'Other',
};

const CategoryBadge = ({ category }) => {
  const scheme = SCHEMES[category] || {
    background: '#f8fafc',
    color: '#475569',
    border: '1px solid #e2e8f0',
  };
  const label = LABELS[category] || category?.replace(/_/g, ' ') || '—';

  return <span style={{ ...BASE, ...scheme }}>{label}</span>;
};

export default CategoryBadge;
