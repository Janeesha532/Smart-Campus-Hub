import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronRight, MapPin, User } from 'lucide-react';
import TicketStatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import CategoryBadge from './CategoryBadge';

const ACCENT = {
  OPEN: '#3b82f6',
  IN_PROGRESS: '#eab308',
  WAITING_FOR_END_USER_RESPONSE: '#f97316',
  RESOLVED: '#22c55e',
  CLOSED: '#64748b',
  REJECTED: '#ef4444',
};

const TicketCard = ({ ticket }) => {
  const navigate = useNavigate();
  const accent = ACCENT[ticket.status] || '#6366f1';

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleActivate = () => {
    navigate(`/tickets/${ticket.id}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleActivate();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleActivate}
      onKeyDown={handleKeyDown}
      style={{
        position: 'relative',
        background: '#ffffff',
        borderRadius: '16px',
        border: '1px solid rgba(226, 232, 240, 0.95)',
        boxShadow: '0 4px 24px rgba(15, 23, 42, 0.06)',
        overflow: 'hidden',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'box-shadow 0.2s ease, transform 0.2s ease',
      }}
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
            marginBottom: '12px',
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '1.0625rem',
              fontWeight: 700,
              color: '#0f172a',
              letterSpacing: '-0.02em',
              lineHeight: 1.35,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              flex: 1,
            }}
          >
            {ticket.title}
          </h3>
          <TicketStatusBadge status={ticket.status} />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
          <CategoryBadge category={ticket.category} />
          <PriorityBadge priority={ticket.priority} />
        </div>

        <p
          style={{
            margin: '0 0 14px',
            fontSize: '0.875rem',
            lineHeight: 1.55,
            color: '#64748b',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {ticket.description}
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            marginBottom: '14px',
            fontSize: '0.875rem',
            color: '#64748b',
          }}
        >
          <MapPin size={16} color="#94a3b8" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{ticket.location}</span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            paddingTop: '14px',
            borderTop: '1px solid #f1f5f9',
            fontSize: '0.75rem',
            color: '#94a3b8',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <User size={14} color="#94a3b8" />
            <span>{ticket.reportedByName || 'You'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={14} color="#94a3b8" />
            <span>{formatDate(ticket.createdAt)}</span>
          </div>
        </div>

        {ticket.assignedToName && (
          <div
            style={{
              marginTop: '12px',
              padding: '8px 12px',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#4f46e5',
              background: '#eef2ff',
              borderRadius: '10px',
              border: '1px solid #e0e7ff',
            }}
          >
            Assigned · {ticket.assignedToName}
          </div>
        )}

        {ticket.status === 'REJECTED' && ticket.rejectionReason && (
          <div
            style={{
              marginTop: '12px',
              padding: '10px 12px',
              fontSize: '0.75rem',
              lineHeight: 1.45,
              color: '#991b1b',
              background: 'linear-gradient(135deg, #fef2f2 0%, #fff1f2 100%)',
              border: '1px solid #fecaca',
              borderRadius: '10px',
            }}
          >
            <span style={{ fontWeight: 700 }}>Reason · </span>
            {ticket.rejectionReason.length > 80
              ? `${ticket.rejectionReason.substring(0, 80)}…`
              : ticket.rejectionReason}
          </div>
        )}

        <div
          style={{
            marginTop: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '4px',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: '#6366f1',
          }}
        >
          View details
          <ChevronRight size={16} />
        </div>
      </div>
    </div>
  );
};

export default TicketCard;
