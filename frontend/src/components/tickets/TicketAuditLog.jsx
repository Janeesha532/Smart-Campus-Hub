import React, { useState, useEffect } from 'react';
import ticketService from '../../services/ticketService';

/**
 * TicketAuditLog Component - Displays the change history for a ticket.
 * Shows all changes made to ticket details with timestamps and user info.
 */
const TicketAuditLog = ({ ticketId }) => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 5;

  useEffect(() => {
    fetchAuditLog();
  }, [ticketId, page]);

  const fetchAuditLog = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await ticketService.getTicketAuditLog(ticketId, page, pageSize);
      setAuditLogs(result.content || []);
      setTotalPages(result.totalPages || 1);
    } catch (err) {
      setError('Failed to load audit log');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getFieldLabel = (fieldName) => {
    const labels = {
      'title': 'Title',
      'description': 'Description',
      'category': 'Category',
      'priority': 'Priority',
      'location': 'Location',
      'preferredContactEmail': 'Contact Email',
      'preferredContactPhone': 'Contact Phone',
      'resource': 'Related Resource',
    };
    return labels[fieldName] || fieldName;
  };

  if (loading && auditLogs.length === 0) {
    return (
      <div className="bg-white rounded-lg p-4">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg p-4">
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  if (auditLogs.length === 0) {
    return (
      <div className="bg-white rounded-lg p-4">
        <p className="text-sm text-gray-500 text-center">No changes recorded yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Change History</h3>

      <div className="space-y-4">
        {auditLogs.map((log) => (
          <div key={log.id} className="border-l-4 border-blue-500 pl-4 pb-4">
            <div className="flex justify-between items-start mb-1">
              <h4 className="text-sm font-medium text-gray-900">
                {getFieldLabel(log.fieldName)} changed
              </h4>
              <span className="text-xs text-gray-500">{formatDate(log.changedAt)}</span>
            </div>

            <p className="text-sm text-gray-700 mb-2">
              <strong>By:</strong> {log.changedByName}
            </p>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-red-50 p-3 rounded">
                <p className="text-xs text-gray-600 font-medium mb-1">Previous Value</p>
                <p className="text-gray-900 break-words">
                  {log.oldValue ? `"${log.oldValue}"` : <em className="text-gray-400">empty</em>}
                </p>
              </div>
              <div className="bg-green-50 p-3 rounded">
                <p className="text-xs text-gray-600 font-medium mb-1">New Value</p>
                <p className="text-gray-900 break-words">
                  {log.newValue ? `"${log.newValue}"` : <em className="text-gray-400">empty</em>}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6 pt-4 border-t">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-3 py-1 text-sm text-gray-600">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default TicketAuditLog;
