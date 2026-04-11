import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

const ConflictAlert = ({ message, onDismiss }) => {
  return (
    <div
      style={{
        marginBottom: '24px',
        padding: '18px 20px',
        background: 'linear-gradient(135deg, #fef2f2 0%, #fff1f2 100%)',
        border: '1px solid #fecaca',
        borderRadius: '14px',
        borderLeft: '4px solid #ef4444',
        boxShadow: '0 4px 20px rgba(239, 68, 68, 0.08)',
      }}
    >
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        <div
          style={{
            flexShrink: 0,
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'rgba(239, 68, 68, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AlertTriangle size={22} color="#dc2626" strokeWidth={2.25} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: '0.9375rem', fontWeight: 700, color: '#991b1b' }}>
            Booking conflict
          </h3>
          <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.55, color: '#b91c1c' }}>
            {message || 'This resource is already booked for that time. Try another slot or resource.'}
          </p>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              style={{
                marginTop: '14px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: '#991b1b',
                background: '#ffffff',
                border: '1px solid #fecaca',
                borderRadius: '10px',
                cursor: 'pointer',
              }}
            >
              <X size={14} />
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConflictAlert;
