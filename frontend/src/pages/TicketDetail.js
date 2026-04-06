import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ticketService, commentService, userService } from '../services/api';

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingComment, setEditingComment] = useState(null);

  useEffect(() => {
    fetchTicket();
    fetchTechnicians();
  }, [id]);

  const fetchTicket = async () => {
    try {
      setLoading(true);
      const response = await ticketService.getById(id);
      if (response.data.success) {
        setTicket(response.data.data);
        setComments(response.data.data.comments || []);
      }
    } catch (err) {
      setError('Failed to load ticket');
    } finally {
      setLoading(false);
    }
  };

  const fetchTechnicians = async () => {
    if (user?.role === 'ADMIN') {
      try {
        const response = await userService.getAll();
        if (response.data.success) {
          const techs = response.data.data.filter(u => 
            u.role === 'TECHNICIAN' || u.role === 'ADMIN'
          );
          setTechnicians(techs);
        }
      } catch (err) {
        console.error('Failed to load technicians');
      }
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await ticketService.updateStatus(id, { 
        status: newStatus,
        resolutionNotes: ticket.resolutionNotes 
      });
      fetchTicket();
    } catch (err) {
      setError('Failed to update status');
    }
  };

  const handleAssign = async (technicianId) => {
    try {
      await ticketService.assign(id, technicianId);
      fetchTicket();
    } catch (err) {
      setError('Failed to assign technician');
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    
    try {
      await ticketService.addComment(id, newComment);
      setNewComment('');
      fetchTicket();
    } catch (err) {
      setError('Failed to add comment');
    }
  };

  const handleEditComment = async (commentId) => {
    try {
      await commentService.update(commentId, editingComment.content);
      setEditingComment(null);
      fetchTicket();
    } catch (err) {
      setError('Failed to update comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await commentService.delete(commentId);
        fetchTicket();
      } catch (err) {
        setError('Failed to delete comment');
      }
    }
  };

  if (loading) return <div className="container">Loading...</div>;
  if (!ticket) return <div className="container">Ticket not found</div>;

  return (
    <div className="container">
      <div className="card">
        <h2>Ticket #{ticket.id}</h2>
        {error && <div className="error-message">{error}</div>}
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
          <div>
            <p><strong>Category:</strong> {ticket.category}</p>
            <p><strong>Priority:</strong> {ticket.priority}</p>
            <p><strong>Status:</strong> {ticket.status}</p>
            <p><strong>Created By:</strong> {ticket.userName}</p>
            <p><strong>Created:</strong> {new Date(ticket.createdAt).toLocaleString()}</p>
            {ticket.resourceName && <p><strong>Resource:</strong> {ticket.resourceName}</p>}
            {ticket.location && <p><strong>Location:</strong> {ticket.location}</p>}
            {ticket.assignedToName && <p><strong>Assigned To:</strong> {ticket.assignedToName}</p>}
          </div>
          
          <div>
            {(user?.role === 'ADMIN' || user?.role === 'TECHNICIAN') && (
              <>
                <div style={{ marginBottom: '15px' }}>
                  <label><strong>Update Status:</strong></label>
                  <select 
                    className="form-control"
                    value={ticket.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
                
                {user?.role === 'ADMIN' && (
                  <div style={{ marginBottom: '15px' }}>
                    <label><strong>Assign Technician:</strong></label>
                    <select 
                      className="form-control"
                      onChange={(e) => handleAssign(e.target.value)}
                      value={ticket.assignedToId || ''}
                    >
                      <option value="">Unassigned</option>
                      {technicians.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div style={{ marginTop: '20px' }}>
          <h4>Description</h4>
          <p>{ticket.description}</p>
        </div>

        {ticket.resolutionNotes && (
          <div style={{ marginTop: '20px' }}>
            <h4>Resolution Notes</h4>
            <p>{ticket.resolutionNotes}</p>
          </div>
        )}

        {ticket.attachments?.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h4>Attachments</h4>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {ticket.attachments.map((attachment, index) => (
                <a 
                  key={index}
                  href={attachment}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ fontSize: '12px' }}
                >
                  View Image {index + 1}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Comments Section */}
      <div className="card">
        <h3>Comments</h3>
        
        {comments.map(comment => (
          <div key={comment.id} style={{ 
            padding: '15px', 
            borderBottom: '1px solid #eee',
            backgroundColor: comment.userId === user?.id ? '#f8f9fa' : 'white'
          }}>
            {editingComment?.id === comment.id ? (
              <div>
                <textarea
                  className="form-control"
                  value={editingComment.content}
                  onChange={(e) => setEditingComment({...editingComment, content: e.target.value})}
                  rows="2"
                />
                <div style={{ marginTop: '10px' }}>
                  <button 
                    className="btn btn-primary" 
                    style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                    onClick={() => handleEditComment(comment.id)}
                  >
                    Save
                  </button>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '5px 10px', fontSize: '12px' }}
                    onClick={() => setEditingComment(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{comment.userName}</strong>
                  <small style={{ color: '#666' }}>
                    {new Date(comment.createdAt).toLocaleString()}
                  </small>
                </div>
                <p style={{ marginTop: '5px' }}>{comment.content}</p>
                
                {(comment.canEdit || comment.canDelete) && (
                  <div style={{ marginTop: '5px' }}>
                    {comment.canEdit && (
                      <button 
                        className="btn btn-secondary" 
                        style={{ marginRight: '5px', padding: '3px 8px', fontSize: '11px' }}
                        onClick={() => setEditingComment(comment)}
                      >
                        Edit
                      </button>
                    )}
                    {comment.canDelete && (
                      <button 
                        className="btn btn-danger" 
                        style={{ padding: '3px 8px', fontSize: '11px' }}
                        onClick={() => handleDeleteComment(comment.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ))}

        <div style={{ marginTop: '20px' }}>
          <textarea
            className="form-control"
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows="3"
          />
          <button 
            className="btn btn-primary" 
            style={{ marginTop: '10px' }}
            onClick={handleAddComment}
            disabled={!newComment.trim()}
          >
            Add Comment
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
