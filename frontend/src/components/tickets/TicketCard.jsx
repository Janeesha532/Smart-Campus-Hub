import React from 'react';
import { useNavigate } from 'react-router-dom';
import TicketStatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import CategoryBadge from './CategoryBadge';

/**
 * TicketCard Component - Displays a single ticket summary.
 * Used in MyTicketsPage and AdminTicketsPage.
 */
const TicketCard = ({ ticket }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/tickets/${ticket.id}`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer border border-gray-200 overflow-hidden"
    >
      <div className="p-5">
        {/* Header with title and status */}
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{ticket.title}</h3>
          <TicketStatusBadge status={ticket.status} />
        </div>

        {/* Badges row */}
        <div className="flex gap-2 mb-3">
          <CategoryBadge category={ticket.category} />
          <PriorityBadge priority={ticket.priority} />
        </div>

        {/* Description preview */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{ticket.description}</p>

        {/* Location */}
        <div className="flex items-center text-sm text-gray-500 mb-3">
          <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="truncate">{ticket.location}</span>
        </div>

        {/* Footer with metadata */}
        <div className="flex justify-between items-center text-xs text-gray-500 pt-3 border-t border-gray-100">
          <div className="flex items-center">
            <span>Reported by: {ticket.reportedByName}</span>
          </div>
          <div className="flex items-center">
            <span>{formatDate(ticket.createdAt)}</span>
          </div>
        </div>

        {/* Assigned to (if assigned) */}
        {ticket.assignedToName && (
          <div className="mt-2 text-xs text-blue-600">
            Assigned to: {ticket.assignedToName}
          </div>
        )}

        {/* Rejection reason preview for rejected tickets */}
        {ticket.status === 'REJECTED' && ticket.rejectionReason && (
          <div className="mt-3 p-2 bg-red-50 rounded text-xs text-red-700">
            <span className="font-medium">Rejection:</span> {ticket.rejectionReason.substring(0, 60)}
            {ticket.rejectionReason.length > 60 ? '...' : ''}
          </div>
        )}
      </div>
    </div>
  );
};

export default TicketCard;
