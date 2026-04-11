import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import resourceService from '../services/resourceService';
import bookingService from '../services/bookingService';
import ticketService from '../services/ticketService';
import BookingStatusBadge from '../components/bookings/BookingStatusBadge';
import RejectModal from '../components/bookings/RejectModal';
import AdminBookingReplyModal from '../components/bookings/AdminBookingReplyModal';
import TicketStatusBadge from '../components/tickets/StatusBadge';
import PriorityBadge from '../components/tickets/PriorityBadge';

const POLL_MS = 22000;

function TicketRejectReasonModal({ ticket, isOpen, onClose, onRejected }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setReason('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen || !ticket) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Reason is required');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await ticketService.updateTicketStatus(ticket.id, { status: 'REJECTED', reason: reason.trim() });
      onRejected?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to reject');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-1">Reject ticket</h3>
          <p className="text-sm text-gray-500 mb-4">#{ticket.id} · {ticket.title}</p>
          <form onSubmit={submit}>
            <textarea
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              placeholder="Reason shown to the user"
            />
            {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
            <div className="flex justify-end gap-2 mt-4">
              <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md text-sm">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-red-600 text-white rounded-md text-sm disabled:opacity-50"
              >
                {submitting ? 'Rejecting…' : 'Reject ticket'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function TicketStaffReplyModal({ ticket, isOpen, onClose, onSent }) {
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setContent('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen || !ticket) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Enter a message');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await ticketService.addComment(ticket.id, content.trim());
      onSent?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to send');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-1">Reply on ticket</h3>
          <p className="text-sm text-gray-500 mb-4">#{ticket.id} · {ticket.reportedByName}</p>
          <p className="text-xs text-gray-400 mb-3">The reporter gets a notification (and assignee if set).</p>
          <form onSubmit={submit}>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              placeholder="Your reply…"
            />
            {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
            <div className="flex justify-end gap-2 mt-4">
              <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md text-sm">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm disabled:opacity-50"
              >
                {submitting ? 'Sending…' : 'Send reply'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/**
 * Admin dashboard: pending bookings & recent tickets with actions, plus analytics charts.
 */
const AdminDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [pendingBookingTotal, setPendingBookingTotal] = useState(0);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [opsLoading, setOpsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [processingBookingId, setProcessingBookingId] = useState(null);
  const [rejectingBooking, setRejectingBooking] = useState(null);
  const [replyBooking, setReplyBooking] = useState(null);
  const [actionError, setActionError] = useState(null);

  const [ticketReject, setTicketReject] = useState(null);
  const [ticketReply, setTicketReply] = useState(null);
  const [ticketBusyId, setTicketBusyId] = useState(null);

  const sortTicketsForDashboard = (list) => {
    const rank = (s) => (s === 'OPEN' ? 0 : s === 'IN_PROGRESS' ? 1 : 2);
    return [...list].sort((a, b) => {
      const d = rank(a.status) - rank(b.status);
      if (d !== 0) return d;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  };

  const loadOperations = useCallback(async (silent) => {
    if (!silent) setOpsLoading(true);
    setActionError(null);
    try {
      const [pendingPage, ticketPage] = await Promise.all([
        bookingService.getAllBookings({ status: 'PENDING' }, 0, 8),
        ticketService.getAllTickets({}, 0, 12),
      ]);
      setPendingBookings(pendingPage.content || []);
      setPendingBookingTotal(
        typeof pendingPage.totalElements === 'number' ? pendingPage.totalElements : (pendingPage.content || []).length
      );
      setTickets(sortTicketsForDashboard(ticketPage.content || []));
    } catch (e) {
      if (!silent) setError(e.message || 'Failed to load operations');
    } finally {
      if (!silent) setOpsLoading(false);
    }
  }, []);

  const loadAnalytics = useCallback(async () => {
    try {
      const data = await resourceService.getAnalytics();
      setAnalytics(data);
    } catch (e) {
      setError((prev) => prev || e.message || 'Failed to load analytics');
    }
  }, []);

  const refreshAll = useCallback(
    async (silentOps) => {
      if (!silentOps) setLoading(true);
      setError(null);
      await Promise.all([loadAnalytics(), loadOperations(silentOps)]);
      if (!silentOps) setLoading(false);
    },
    [loadAnalytics, loadOperations]
  );

  useEffect(() => {
    refreshAll(false);
  }, [refreshAll]);

  useEffect(() => {
    const t = setInterval(() => {
      loadOperations(true);
      loadAnalytics();
    }, POLL_MS);
    return () => clearInterval(t);
  }, [loadOperations, loadAnalytics]);

  const handleApproveBooking = async (bookingId) => {
    setProcessingBookingId(bookingId);
    setActionError(null);
    try {
      await bookingService.approveBooking(bookingId);
      await loadOperations(true);
    } catch (e) {
      setActionError(e.message);
    } finally {
      setProcessingBookingId(null);
    }
  };

  const handleAcceptTicket = async (ticket) => {
    if (ticket.status !== 'OPEN') return;
    setTicketBusyId(ticket.id);
    setActionError(null);
    try {
      await ticketService.updateTicketStatus(ticket.id, { status: 'IN_PROGRESS' });
      await loadOperations(true);
    } catch (e) {
      setActionError(e.message);
    } finally {
      setTicketBusyId(null);
    }
  };

  const formatTime = (start, end) => `${start} – ${end}`;

  if (loading && !analytics && pendingBookings.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin dashboard</h1>
            <p className="mt-2 text-gray-600">
              Pending resource bookings, tickets, and campus analytics. Lists refresh automatically every ~22s.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/admin/bookings"
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              All bookings
            </Link>
            <Link
              to="/admin/tickets"
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              All tickets
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
            {error}
            <button type="button" onClick={() => refreshAll(false)} className="ml-3 underline">
              Retry
            </button>
          </div>
        )}

        {actionError && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-900 text-sm flex justify-between items-center">
            <span>{actionError}</span>
            <button type="button" onClick={() => setActionError(null)} className="text-amber-700 underline text-xs">
              Dismiss
            </button>
          </div>
        )}

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-amber-500">
            <p className="text-sm font-medium text-gray-500">Pending booking requests</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{pendingBookingTotal}</p>
            <p className="text-xs text-gray-400 mt-2">Approve, reject, or message the requester</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-indigo-500">
            <p className="text-sm font-medium text-gray-500">Resources (catalogue)</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{analytics?.totalResources ?? '—'}</p>
            <p className="text-xs text-gray-400 mt-2">{analytics?.activeResources ?? 0} active</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
            <p className="text-sm font-medium text-gray-500">Tickets on this page</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{tickets.length}</p>
            <p className="text-xs text-gray-400 mt-2">Accept (start), reject, or reply — users are notified</p>
          </div>
        </div>

        {/* Pending bookings */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Resource bookings (pending)</h2>
            {opsLoading && <span className="text-xs text-gray-400">Updating…</span>}
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resource</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">When</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {pendingBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-500 text-sm">
                      No pending bookings.{' '}
                      <Link to="/admin/bookings" className="text-indigo-600 hover:underline">
                        View all statuses
                      </Link>
                    </td>
                  </tr>
                ) : (
                  pendingBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">#{b.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{b.userName}</td>
                      <td className="px-4 py-3 text-sm">
                        <div className="text-gray-900">{b.resourceName}</div>
                        <div className="text-xs text-gray-500">{b.resourceLocation}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {b.date}
                        <div className="text-xs text-gray-500">{formatTime(b.startTime, b.endTime)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <BookingStatusBadge status={b.status} />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleApproveBooking(b.id)}
                          disabled={processingBookingId === b.id}
                          className="mr-2 px-2 py-1 text-xs font-medium rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          {processingBookingId === b.id ? '…' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectingBooking(b)}
                          className="mr-2 px-2 py-1 text-xs font-medium rounded bg-red-600 text-white hover:bg-red-700"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => setReplyBooking(b)}
                          className="px-2 py-1 text-xs font-medium rounded bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                          Reply
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tickets */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Support tickets (recent)</h2>
            {opsLoading && <span className="text-xs text-gray-400">Updating…</span>}
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reporter</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-500 text-sm">
                      No tickets found.
                    </td>
                  </tr>
                ) : (
                  tickets.map((t) => (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm">
                        <Link to={`/tickets/${t.id}`} className="text-indigo-600 hover:underline font-medium">
                          #{t.id}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">{t.title}</td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={t.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <TicketStatusBadge status={t.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{t.reportedByName}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {t.status === 'OPEN' && (
                          <button
                            type="button"
                            onClick={() => handleAcceptTicket(t)}
                            disabled={ticketBusyId === t.id}
                            className="mr-2 px-2 py-1 text-xs font-medium rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            {ticketBusyId === t.id ? '…' : 'Accept'}
                          </button>
                        )}
                        {t.status === 'OPEN' && (
                          <button
                            type="button"
                            onClick={() => setTicketReject(t)}
                            className="mr-2 px-2 py-1 text-xs font-medium rounded bg-red-600 text-white hover:bg-red-700"
                          >
                            Reject
                          </button>
                        )}
                        {(t.status === 'OPEN' || t.status === 'IN_PROGRESS') && (
                          <button
                            type="button"
                            onClick={() => setTicketReply(t)}
                            className="mr-2 px-2 py-1 text-xs font-medium rounded bg-indigo-600 text-white hover:bg-indigo-700"
                          >
                            Reply
                          </button>
                        )}
                        <Link
                          to={`/tickets/${t.id}`}
                          className="text-xs text-gray-600 hover:text-gray-900 underline"
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Analytics charts (existing) */}
        {analytics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Top booked resources</h2>
              {analytics?.topBookedResources?.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.topBookedResources}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-35} textAnchor="end" height={70} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="bookingCount" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 text-center py-12 text-sm">No booking analytics yet</p>
              )}
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Bookings by hour</h2>
              {analytics?.peakBookingHours?.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.peakBookingHours}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#10B981" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-500 text-center py-12 text-sm">No hourly data yet</p>
              )}
            </div>
          </div>
        )}
      </div>

      {rejectingBooking && (
        <RejectModal
          booking={rejectingBooking}
          isOpen
          onClose={() => setRejectingBooking(null)}
          onRejected={() => loadOperations(true)}
        />
      )}
      {replyBooking && (
        <AdminBookingReplyModal
          booking={replyBooking}
          isOpen
          onClose={() => setReplyBooking(null)}
          onSent={() => loadOperations(true)}
        />
      )}
      <TicketRejectReasonModal
        ticket={ticketReject}
        isOpen={!!ticketReject}
        onClose={() => setTicketReject(null)}
        onRejected={() => loadOperations(true)}
      />
      <TicketStaffReplyModal
        ticket={ticketReply}
        isOpen={!!ticketReply}
        onClose={() => setTicketReply(null)}
        onSent={() => loadOperations(true)}
      />
    </div>
  );
};

export default AdminDashboardPage;
