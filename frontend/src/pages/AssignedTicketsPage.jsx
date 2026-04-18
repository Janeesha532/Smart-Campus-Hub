import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2, RefreshCw, Wrench } from 'lucide-react';
import useTickets from '../hooks/useTickets';
import TicketCard from '../components/tickets/TicketCard';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'WAITING_FOR_END_USER_RESPONSE', label: 'Waiting for End User Response' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' },
  { value: 'REJECTED', label: 'Rejected' },
];

const AssignedTicketsPage = () => {
  const navigate = useNavigate();
  const {
    tickets,
    loading,
    error,
    page,
    totalPages,
    totalElements,
    setPage,
    refresh,
  } = useTickets('assigned', {}, 0, 10, 15000);
  const [statusFilter, setStatusFilter] = React.useState('ALL');

  const filteredTickets = React.useMemo(() => {
    if (statusFilter === 'ALL') {
      return tickets;
    }
    return tickets.filter((ticket) => ticket.status === statusFilter);
  }, [tickets, statusFilter]);

  const activeCount = filteredTickets.filter((t) => t.status === 'IN_PROGRESS').length;
  const resolvedCount = filteredTickets.filter((t) => t.status === 'RESOLVED').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl shadow-xl p-6 md:p-8 text-white mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide mb-3">
                <Wrench size={14} />
                Technician queue
              </div>
              <h1 className="text-2xl md:text-3xl font-bold">Assigned Tickets</h1>
              <p className="text-indigo-100 mt-2">
                Work on tickets assigned to you and update them to resolved or closed.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg bg-white text-slate-800 px-3 py-2 text-sm font-medium border border-white/40 focus:outline-none focus:ring-2 focus:ring-white/60"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={refresh}
                className="inline-flex items-center gap-2 rounded-lg bg-white text-indigo-700 px-4 py-2 font-medium hover:bg-indigo-50"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
              <button
                type="button"
                onClick={() => navigate('/tickets/my')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-white/10 px-4 py-2 font-medium hover:bg-white/20"
              >
                My Tickets
              </button>
            </div>
          </div>

          {!loading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
              <div className="rounded-lg bg-white/15 border border-white/20 p-3">
                <div className="text-xs uppercase tracking-wide text-indigo-100">Total assigned</div>
                <div className="text-2xl font-bold">{filteredTickets.length}</div>
              </div>
              <div className="rounded-lg bg-white/15 border border-white/20 p-3">
                <div className="text-xs uppercase tracking-wide text-indigo-100">In progress</div>
                <div className="text-2xl font-bold">{activeCount}</div>
              </div>
              <div className="rounded-lg bg-white/15 border border-white/20 p-3">
                <div className="text-xs uppercase tracking-wide text-indigo-100">Resolved</div>
                <div className="text-2xl font-bold">{resolvedCount}</div>
              </div>
            </div>
          )}
        </div>

        {loading && (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-indigo-600" />
            <p className="mt-3 text-slate-600">Loading assigned tickets...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-white rounded-xl border border-red-200 p-8 text-center">
            <p className="text-red-700">{error}</p>
            <button
              type="button"
              onClick={refresh}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 text-white px-4 py-2 hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredTickets.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">No matching tickets</h2>
            <p className="mt-2 text-slate-600">
              There are no assigned tickets for the selected status filter.
            </p>
          </div>
        )}

        {!loading && !error && filteredTickets.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 0}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-50"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>
                <span className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages - 1}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-50"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AssignedTicketsPage;
