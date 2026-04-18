import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useTickets from '../hooks/useTickets';
import ticketService from '../services/ticketService';
import TicketStatusBadge from '../components/tickets/StatusBadge';
import PriorityBadge from '../components/tickets/PriorityBadge';
import CategoryBadge from '../components/tickets/CategoryBadge';
import TicketFilters from '../components/tickets/TicketFilters';

// Icons as SVG components with explicit sizing
const Icons = {
  Ticket: () => (
    <svg width="20" height="20" className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
    </svg>
  ),
  Filter: () => (
    <svg width="20" height="20" className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
    </svg>
  ),
  Check: () => (
    <svg width="20" height="20" className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  X: () => (
    <svg width="20" height="20" className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  Eye: () => (
    <svg width="20" height="20" className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ),
  ChevronLeft: () => (
    <svg width="20" height="20" className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  ),
  ChevronRight: () => (
    <svg width="20" height="20" className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  ),
  Search: () => (
    <svg width="20" height="20" className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
};

/**
 * AdminTicketsPage Component - Full admin view of all tickets with filtering.
 * Route: /admin/tickets
 */
const AdminTicketsPage = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    priority: '',
    location: '',
    userId: '',
    fromDate: '',
    toDate: '',
  });

  const {
    tickets,
    loading,
    error,
    page,
    totalPages,
    totalElements,
    setPage,
    refresh,
  } = useTickets('admin', filters, 0, 10, 25000);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const [updatingTicket, setUpdatingTicket] = useState(null);
  const [quickActionError, setQuickActionError] = useState(null);

  const handleRowClick = (ticketId) => {
    navigate(`/tickets/${ticketId}`);
  };

  const handleQuickApprove = async (ticket, e) => {
    e.stopPropagation();
    setUpdatingTicket(ticket.id);
    setQuickActionError(null);
    try {
      await ticketService.updateTicketStatus(ticket.id, { 
        status: 'IN_PROGRESS',
        resolutionNotes: 'Ticket approved and work started by admin'
      });
      refresh();
    } catch (err) {
      setQuickActionError(err.message);
    } finally {
      setUpdatingTicket(null);
    }
  };

  const handleQuickReject = async (ticket, e) => {
    e.stopPropagation();
    setUpdatingTicket(ticket.id);
    setQuickActionError(null);
    try {
      await ticketService.updateTicketStatus(ticket.id, { 
        status: 'REJECTED',
        reason: 'Rejected by admin after review'
      });
      refresh();
    } catch (err) {
      setQuickActionError(err.message);
    } finally {
      setUpdatingTicket(null);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  return (
    <div className="min-h-screen bg-indigo-50 py-12 px-4 sm:px-6">
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.5s ease-out;
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-lg">
              <Icons.Ticket />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-indigo-900">
                All Tickets
              </h1>
              <p className="mt-1 text-slate-600">
                Manage and monitor all incident reports
                {totalElements > 0 && (
                  <span className="ml-2 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold">
                    {totalElements} total
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="bg-white rounded-3xl shadow-lg border border-indigo-100 overflow-hidden">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-xl bg-indigo-600 text-white">
                  <Icons.Filter />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
              </div>
              <TicketFilters onFilterChange={handleFilterChange} currentFilters={filters} />
            </div>
          </div>
        </div>

        {/* Error States */}
        {(error || quickActionError) && !loading && (
          <div className="mb-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="bg-rose-50 rounded-3xl shadow-lg border border-rose-200 p-8 text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 rounded-full bg-rose-100 text-rose-600">
                  <Icons.X />
                </div>
              </div>
              <p className="text-rose-700 font-medium">{error || quickActionError}</p>
              <button
                onClick={refresh}
                className="mt-4 px-6 py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-all duration-300"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-16 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="relative">
              <div className="w-16 h-16 border-4 border-indigo-200 rounded-full"></div>
              <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-indigo-600 rounded-full animate-spin"></div>
            </div>
          </div>
        )}

        {/* Tickets Table */}
        {!loading && !error && (
          <>
            <div className="bg-white rounded-3xl shadow-lg border border-indigo-100 overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-indigo-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">ID</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">Title</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">Priority</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">Location</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">Reported By</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">Assigned To</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">Created</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-indigo-900 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-50">
                    {tickets.map((ticket, index) => (
                      <tr
                        key={ticket.id}
                        onClick={() => handleRowClick(ticket.id)}
                        className="hover:bg-indigo-50 cursor-pointer transition-all duration-300 group"
                        style={{ animationDelay: `${0.4 + index * 0.05}s` }}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-600 text-white shadow-md">
                            #{ticket.id}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-900 max-w-xs">
                          <p className="truncate font-semibold group-hover:text-indigo-700 transition-colors">{ticket.title}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <CategoryBadge category={ticket.category} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <PriorityBadge priority={ticket.priority} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <TicketStatusBadge status={ticket.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 max-w-xs">
                          <p className="truncate">{ticket.location}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                          {ticket.reportedByName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                          {ticket.assignedToName ? (
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                              {ticket.assignedToName}
                            </span>
                          ) : (
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                              Unassigned
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                          {formatDate(ticket.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRowClick(ticket.id);
                              }}
                              className="p-2 rounded-xl bg-indigo-100 text-indigo-700 hover:bg-indigo-200 transition-all duration-300 hover:scale-110"
                              title="View Details"
                            >
                              <Icons.Eye />
                            </button>
                            {ticket.status === 'OPEN' && (
                              <>
                                <button
                                  onClick={(e) => handleQuickApprove(ticket, e)}
                                  disabled={updatingTicket === ticket.id}
                                  className="p-2 rounded-xl bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                                  title="Approve Ticket"
                                >
                                  {updatingTicket === ticket.id ? (
                                    <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                                  ) : (
                                    <Icons.Check />
                                  )}
                                </button>
                                <button
                                  onClick={(e) => handleQuickReject(ticket, e)}
                                  disabled={updatingTicket === ticket.id}
                                  className="p-2 rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-200 transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:hover:scale-100"
                                  title="Reject Ticket"
                                >
                                  {updatingTicket === ticket.id ? (
                                    <div className="w-5 h-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
                                  ) : (
                                    <Icons.X />
                                  )}
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Empty State */}
              {tickets.length === 0 && (
                <div className="text-center py-16">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-indigo-100 mb-4">
                    <Icons.Search />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-slate-900">No tickets found</h3>
                  <p className="mt-2 text-slate-600">No tickets match your current filters</p>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center mt-8 gap-4 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 0}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    page === 0
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg hover:scale-105'
                  }`}
                >
                  <Icons.ChevronLeft />
                  Previous
                </button>
                <div className="px-4 py-2 rounded-xl bg-white border border-indigo-100 font-semibold text-slate-700">
                  Page {page + 1} of {totalPages}
                </div>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages - 1}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    page >= totalPages - 1
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg hover:scale-105'
                  }`}
                >
                  Next
                  <Icons.ChevronRight />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminTicketsPage;
