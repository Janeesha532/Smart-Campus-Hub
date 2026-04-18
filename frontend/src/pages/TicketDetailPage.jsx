import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useTicket from '../hooks/useTicket';
import { useAuth } from '../context/AuthContext';
import ticketService from '../services/ticketService';
import TicketStatusBadge from '../components/tickets/StatusBadge';
import PriorityBadge from '../components/tickets/PriorityBadge';
import CategoryBadge from '../components/tickets/CategoryBadge';
import CommentThread from '../components/tickets/CommentThread';
import StatusUpdatePanel from '../components/tickets/StatusUpdatePanel';
import AssignModal from '../components/tickets/AssignModal';
import TicketEditForm from '../components/tickets/TicketEditForm';
import TicketAuditLog from '../components/tickets/TicketAuditLog';

/**
 * TicketDetailPage Component - Detailed ticket view with comments and admin actions.
 * Route: /tickets/:id
 */
const TicketDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { ticket, comments, loading, error, refreshTicket, refreshComments } = useTicket(id, { pollMs: 20000 });
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isDeletingAttachment, setIsDeletingAttachment] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [isEditingTicket, setIsEditingTicket] = useState(false);
  const [showAuditLog, setShowAuditLog] = useState(false);

  const isAdmin = user?.role === 'ADMIN';
  const isTechnician = user?.role === 'TECHNICIAN';
  const isOwner = ticket?.reportedById === user?.id;
  const isAssignedTechnician = isTechnician && ticket?.assignedToId === user?.id;
  const canManageStatus = isAdmin || isAssignedTechnician;

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleStatusUpdated = () => {
    refreshTicket();
    refreshComments();
  };

  const handleAssigned = () => {
    refreshTicket();
    setIsAssignModalOpen(false);
  };

  const handleEditTicketSaved = () => {
    setIsEditingTicket(false);
    refreshTicket();
  };

  const handleDownloadAttachment = async (storedFileName, fileName) => {
    try {
      const blob = await ticketService.downloadAttachment(storedFileName);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download attachment');
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm('Are you sure you want to delete this attachment?')) {
      return;
    }

    setIsDeletingAttachment(attachmentId);
    try {
      await ticketService.deleteAttachment(attachmentId);
      refreshTicket();
    } catch (err) {
      alert(err.message);
    } finally {
      setIsDeletingAttachment(null);
    }
  };

  const handleDeleteTicket = async () => {
    if (!window.confirm('Are you sure you want to delete this ticket? This action cannot be undone.')) {
      return;
    }

    try {
      await ticketService.deleteTicket(id);
      navigate('/tickets/my');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCommentAdded = (comment) => {
    refreshComments();
  };

  const handleCommentUpdated = (updatedComment) => {
    refreshComments();
  };

  const handleCommentDeleted = (commentId) => {
    refreshComments();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700">{error}</p>
            <button
              onClick={() => navigate('/tickets/my')}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Back to My Tickets
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-gray-100 rounded-lg p-6 text-center">
            <p className="text-gray-600">Ticket not found</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center text-gray-600 hover:text-gray-900"
        >
          <svg className="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Edit Form or Ticket Header */}
            {isEditingTicket ? (
              <TicketEditForm
                ticket={ticket}
                onSave={handleEditTicketSaved}
                onCancel={() => setIsEditingTicket(false)}
              />
            ) : (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <h1 className="text-2xl font-bold text-gray-900">{ticket.title}</h1>
                  <div className="flex gap-2">
                    <TicketStatusBadge status={ticket.status} />
                    <PriorityBadge priority={ticket.priority} />
                    <CategoryBadge category={ticket.category} />
                  </div>
                </div>

                {/* Description */}
                <div className="mb-6">
                  <h2 className="text-sm font-medium text-gray-700 mb-2">Description</h2>
                  <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
                </div>

                {/* Location & Resource */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Location: </span>
                    <span className="text-gray-600">{ticket.location}</span>
                  </div>
                  {ticket.resourceName && (
                    <div>
                      <span className="font-medium text-gray-700">Related Resource: </span>
                      <span className="text-gray-600">{ticket.resourceName}</span>
                    </div>
                  )}
                </div>

                {/* Edit Button */}
                {isOwner && (
                  <div className="mt-6 pt-4 border-t">
                    <button
                      onClick={() => setIsEditingTicket(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                    >
                      Edit Ticket
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Attachments */}
            {ticket.attachments && ticket.attachments.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Attachments</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {ticket.attachments.map((attachment) => (
                    <div key={attachment.id} className="group relative">
                      <div
                        className="aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200 cursor-pointer"
                        onClick={() => setLightboxImage(attachment)}
                      >
                        <img
                          src={`${process.env.REACT_APP_API_URL}${attachment.downloadUrl}`}
                          alt={attachment.fileName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="mt-2 flex justify-between items-center">
                        <span className="text-xs text-gray-600 truncate flex-1 mr-2">
                          {attachment.fileName}
                        </span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleDownloadAttachment(attachment.downloadUrl.split('/').pop(), attachment.fileName)}
                            className="text-xs text-blue-600 hover:text-blue-800"
                            title="Download"
                          >
                            ↓
                          </button>
                          {(isAdmin || attachment.uploadedByName === user?.name) && (
                            <button
                              onClick={() => handleDeleteAttachment(attachment.id)}
                              disabled={isDeletingAttachment === attachment.id}
                              className="text-xs text-red-600 hover:text-red-800"
                              title="Delete"
                            >
                              {isDeletingAttachment === attachment.id ? '...' : '×'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Comments */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Comments</h2>
              <CommentThread
                ticketId={ticket.id}
                comments={comments}
                onCommentAdded={handleCommentAdded}
                onCommentUpdated={handleCommentUpdated}
                onCommentDeleted={handleCommentDeleted}
              />
            </div>

            {/* Change History - Audit Log */}
            <div>
              <button
                onClick={() => setShowAuditLog(!showAuditLog)}
                className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium mb-4"
              >
                <svg className={`h-5 w-5 mr-2 transition-transform ${showAuditLog ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                {showAuditLog ? 'Hide' : 'Show'} Change History
              </button>
              {showAuditLog && <TicketAuditLog ticketId={ticket.id} />}
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Ticket Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-sm font-medium text-gray-900 mb-4">Ticket Information</h3>
              
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-500">Ticket ID:</span>
                  <p className="font-medium text-gray-900">#{ticket.id}</p>
                </div>
                
                <div>
                  <span className="text-gray-500">Reported by:</span>
                  <p className="font-medium text-gray-900">{ticket.reportedByName}</p>
                  <p className="text-gray-600">{formatDate(ticket.createdAt)}</p>
                </div>

                <div>
                  <span className="text-gray-500">Assigned to:</span>
                  <p className="font-medium text-gray-900">
                    {ticket.assignedToName || (
                      <span className="text-gray-400 italic">Unassigned</span>
                    )}
                  </p>
                </div>

                {ticket.preferredContactEmail && (
                  <div>
                    <span className="text-gray-500">Contact Email:</span>
                    <p className="font-medium text-gray-900">{ticket.preferredContactEmail}</p>
                  </div>
                )}

                {ticket.preferredContactPhone && (
                  <div>
                    <span className="text-gray-500">Contact Phone:</span>
                    <p className="font-medium text-gray-900">{ticket.preferredContactPhone}</p>
                  </div>
                )}

                {ticket.rejectionReason && (
                  <div className="p-3 bg-red-50 rounded">
                    <span className="text-gray-500 block mb-1">Rejection Reason:</span>
                    <p className="text-red-700 text-sm">{ticket.rejectionReason}</p>
                  </div>
                )}

                {ticket.resolutionNotes && (
                  <div className="p-3 bg-green-50 rounded">
                    <span className="text-gray-500 block mb-1">Resolution Notes:</span>
                    <p className="text-green-700 text-sm">{ticket.resolutionNotes}</p>
                  </div>
                )}

                <div>
                  <span className="text-gray-500">Last Updated:</span>
                  <p className="font-medium text-gray-900">{formatDate(ticket.updatedAt)}</p>
                </div>
              </div>
            </div>

            {/* Admin/Technician Actions */}
            {(isAdmin || isAssignedTechnician) && canManageStatus && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-gray-900 mb-4">Actions</h3>
                
                <StatusUpdatePanel
                  ticket={ticket}
                  onStatusUpdated={handleStatusUpdated}
                  userRole={user?.role}
                />

                {isAdmin && (
                  <button
                    onClick={() => setIsAssignModalOpen(true)}
                    className="mt-4 w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm"
                  >
                    {ticket.assignedToId ? 'Reassign Technician' : 'Assign Technician'}
                  </button>
                )}
              </div>
            )}

            {/* Owner Delete Action */}
            {isOwner && ticket.status === 'OPEN' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-gray-900 mb-4">Actions</h3>
                <button
                  onClick={handleDeleteTicket}
                  className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                >
                  Delete Ticket
                </button>
                <p className="mt-2 text-xs text-gray-500">
                  You can only delete tickets that are still OPEN
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Assign Modal */}
      <AssignModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        ticket={ticket}
        onAssigned={handleAssigned}
      />

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="max-w-4xl max-h-full">
            <img
              src={`${process.env.REACT_APP_API_URL}${lightboxImage.downloadUrl}`}
              alt={lightboxImage.fileName}
              className="max-w-full max-h-[90vh] object-contain"
            />
            <p className="text-white text-center mt-4">{lightboxImage.fileName}</p>
          </div>
          <button
            className="absolute top-4 right-4 text-white text-4xl"
            onClick={() => setLightboxImage(null)}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
};

export default TicketDetailPage;
