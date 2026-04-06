import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ticketService } from '../services/api';

const Tickets = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState({ status: '', priority: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      let response;
      
      if (user?.role === 'TECHNICIAN' || user?.role === 'ADMIN') {
        const params = {};
        if (filter.status) params.status = filter.status;
        if (filter.priority) params.priority = filter.priority;
        response = await ticketService.getAll(params);
      } else {
        response = await ticketService.getMyTickets();
      }
      
      if (response.data.success) {
        setTickets(response.data.data);
      }
    } catch (err) {
      setError('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        await ticketService.delete(id);
        fetchTickets();
      } catch (err) {
        setError('Failed to delete ticket');
      }
    }
  };

  const getStatusBadgeClass = (status) => {
    const map = {
      'OPEN': 'badge-open',
      'IN_PROGRESS': 'badge-in-progress',
      'RESOLVED': 'badge-resolved',
      'CLOSED': 'badge-closed',
      'REJECTED': 'badge-rejected'
    };
    return `badge ${map[status] || 'badge-secondary'}`;
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Incident Tickets</h2>
          <a href="/tickets/new" className="btn btn-primary">New Ticket</a>
        </div>

        {error && <div className="error-message">{error}</div>}

        {(user?.role === 'TECHNICIAN' || user?.role === 'ADMIN') && (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <select 
              className="form-control" 
              style={{ width: '150px' }}
              value={filter.status}
              onChange={(e) => {
                setFilter({...filter, status: e.target.value});
                setTimeout(fetchTickets, 100);
              }}
            >
              <option value="">All Status</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
              <option value="REJECTED">Rejected</option>
            </select>
            
            <select 
              className="form-control" 
              style={{ width: '150px' }}
              value={filter.priority}
              onChange={(e) => {
                setFilter({...filter, priority: e.target.value});
                setTimeout(fetchTickets, 100);
              }}
            >
              <option value="">All Priority</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
        )}

        <table className="table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Description</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Assigned To</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(ticket => (
              <tr key={ticket.id}>
                <td>{ticket.category}</td>
                <td>{ticket.description?.substring(0, 50)}...</td>
                <td>{ticket.priority}</td>
                <td>
                  <span className={getStatusBadgeClass(ticket.status)}>
                    {ticket.status}
                  </span>
                </td>
                <td>{ticket.assignedToName || 'Unassigned'}</td>
                <td>
                  <a 
                    href={`/tickets/${ticket.id}`}
                    className="btn btn-primary" 
                    style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                  >
                    View
                  </a>
                  {(user?.role === 'ADMIN' || ticket.userId === user?.id) && (
                    <button 
                      className="btn btn-danger"
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                      onClick={() => handleDelete(ticket.id)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {tickets.length === 0 && (
          <p style={{ textAlign: 'center', color: '#666' }}>No tickets found</p>
        )}
      </div>
    </div>
  );
};

export default Tickets;
