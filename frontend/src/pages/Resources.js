import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { resourceService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/Toast';

// Status Icons
const StatusIcon = ({ status }) => {
  if (status === 'ACTIVE') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="15" y1="9" x2="9" y2="15"></line>
      <line x1="9" y1="9" x2="15" y2="15"></line>
    </svg>
  );
};

// Type Icons
const TypeIcon = ({ type }) => {
  const icons = {
    LECTURE_HALL: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
    ),
    LAB: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2v7.31"></path>
        <path d="M14 2v7.31"></path>
        <path d="M10 21.31V14"></path>
        <path d="M14 21.31V14"></path>
        <circle cx="12" cy="12" r="2"></circle>
      </svg>
    ),
    MEETING_ROOM: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="16" y1="2" x2="16" y2="6"></line>
        <line x1="8" y1="2" x2="8" y2="6"></line>
        <line x1="3" y1="10" x2="21" y2="10"></line>
      </svg>
    ),
    EQUIPMENT: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
        <rect x="9" y="9" width="6" height="6"></rect>
        <line x1="9" y1="1" x2="9" y2="4"></line>
        <line x1="15" y1="1" x2="15" y2="4"></line>
        <line x1="9" y1="20" x2="9" y2="23"></line>
        <line x1="15" y1="20" x2="15" y2="23"></line>
        <line x1="20" y1="9" x2="23" y2="9"></line>
        <line x1="20" y1="14" x2="23" y2="14"></line>
        <line x1="1" y1="9" x2="4" y2="9"></line>
        <line x1="1" y1="14" x2="4" y2="14"></line>
      </svg>
    ),
  };
  return icons[type] || icons.LECTURE_HALL;
};

// Location Icon
const LocationIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

// Capacity Icon
const CapacityIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

const Resources = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { success, error: showError } = useToast();
  const [resources, setResources] = useState([]);
  const [filters, setFilters] = useState({
    type: '',
    location: '',
    minCapacity: '',
    status: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getStatusStyle = (status) => {
    if (status === 'ACTIVE') {
      return {
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        color: 'white'
      };
    }
    return {
      background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      color: 'white'
    };
  };

  const getTypeStyle = (type) => {
    const colors = {
      LECTURE_HALL: { bg: '#dbeafe', color: '#1e40af', border: '#3b82f6' },
      LAB: { bg: '#fce7f3', color: '#9d174d', border: '#ec4899' },
      MEETING_ROOM: { bg: '#dcfce7', color: '#166534', border: '#22c55e' },
      EQUIPMENT: { bg: '#fef3c7', color: '#92400e', border: '#f59e0b' }
    };
    return colors[type] || colors.LECTURE_HALL;
  };

  const typeLabels = {
    LECTURE_HALL: 'Lecture Hall',
    LAB: 'Laboratory',
    MEETING_ROOM: 'Meeting Room',
    EQUIPMENT: 'Equipment'
  };

  useEffect(() => {
    // Check if using demo token
    const token = localStorage.getItem('token');
    if (token && token.startsWith('demo-token-')) {
      // Use mock data for demo mode
      setMockResources();
    } else {
      fetchResources();
    }
  }, []);

  const setMockResources = () => {
    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
      const mockResources = [
        {
          id: 1,
          name: 'Main Lecture Hall A',
          type: 'LECTURE_HALL',
          location: 'Building A, Floor 1',
          capacity: 200,
          status: 'ACTIVE',
          description: 'Large lecture hall with projector and audio system'
        },
        {
          id: 2,
          name: 'Computer Lab 1',
          type: 'LAB',
          location: 'Building B, Floor 2',
          capacity: 40,
          status: 'ACTIVE',
          description: 'Computer lab with 40 workstations'
        },
        {
          id: 3,
          name: 'Meeting Room 101',
          type: 'MEETING_ROOM',
          location: 'Building A, Floor 3',
          capacity: 20,
          status: 'ACTIVE',
          description: 'Conference room with video conferencing'
        },
        {
          id: 4,
          name: 'Physics Lab',
          type: 'LAB',
          location: 'Building C, Floor 1',
          capacity: 30,
          status: 'UNAVAILABLE',
          description: 'Specialized physics equipment lab'
        },
        {
          id: 5,
          name: 'Projector Equipment',
          type: 'EQUIPMENT',
          location: 'Storage Room',
          capacity: 1,
          status: 'ACTIVE',
          description: 'Portable 4K projector'
        },
        {
          id: 6,
          name: 'Lecture Hall B',
          type: 'LECTURE_HALL',
          location: 'Building A, Floor 2',
          capacity: 150,
          status: 'ACTIVE',
          description: 'Medium-sized lecture hall'
        }
      ];
      setResources(mockResources);
      setLoading(false);
    }, 500);
  };

  const fetchResources = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.type) params.type = filters.type;
      if (filters.location) params.location = filters.location;
      if (filters.minCapacity) params.minCapacity = filters.minCapacity;
      // Only show ACTIVE resources by default (inactive: UNAVAILABLE / MAINTENANCE)
      params.status = filters.status || 'ACTIVE';
      
      const response = await resourceService.getAll(params);
      // Spring Page response has content array
      if (response.data && response.data.content) {
        setResources(response.data.content);
      } else if (Array.isArray(response.data)) {
        setResources(response.data);
      }
    } catch (err) {
      setError('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const applyFilters = () => {
    fetchResources();
  };

  const handleDelete = async (id) => {
    const resource = resources.find(r => r.id === id);
    if (window.confirm(`Are you sure you want to delete "${resource?.name || 'this resource'}"?`)) {
      try {
        await resourceService.delete(id);
        success(`Resource "${resource?.name}" deleted successfully!`);
        fetchResources();
      } catch (err) {
        const errorMsg = err.response?.data?.message || 'Failed to delete resource';
        showError(errorMsg);
        setError(errorMsg);
      }
    }
  };

  const handleStatusToggle = async (id, currentStatus) => {
    const resource = resources.find(r => r.id === id);
    const newStatus = currentStatus === 'ACTIVE' ? 'UNAVAILABLE' : 'ACTIVE';
    const statusText = newStatus === 'ACTIVE' ? 'activated' : 'deactivated';
    try {
      await resourceService.updateStatus(id, newStatus);
      success(`Resource "${resource?.name}" ${statusText} successfully!`);
      fetchResources();
    } catch (err) {
      const errorMsg = 'Failed to update status';
      showError(errorMsg);
      setError(errorMsg);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}>
        <div style={{ width: '50px', height: '50px', border: '4px solid #e2e8f0', borderTop: '4px solid #667eea', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ marginTop: '20px', color: '#64748b' }}>Loading resources...</p>
      </div>
    );
  }

  const pageStyles = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  const heroStyles = {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '60px 20px 80px',
    textAlign: 'center',
    position: 'relative'
  };

  const containerStyles = {
    maxWidth: '1400px',
    margin: '-40px auto 0',
    padding: '0 20px 60px',
    position: 'relative',
    zIndex: 10
  };

  const controlBarStyles = {
    background: 'white',
    borderRadius: '16px',
    padding: '24px 28px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
    marginBottom: '30px',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    justifyContent: 'space-between',
    alignItems: 'flex-end'
  };

  const filterInputStyles = {
    padding: '10px 14px',
    borderRadius: '10px',
    border: '2px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
    minWidth: '140px'
  };

  const buttonStyles = {
    padding: '12px 20px',
    borderRadius: '10px',
    border: 'none',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  const gridStyles = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
    gap: '24px'
  };

  const cardStyles = {
    background: 'white',
    borderRadius: '20px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
    overflow: 'hidden',
    border: '1px solid rgba(226, 232, 240, 0.8)',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.2s, box-shadow 0.2s'
  };

  return (
    <div style={pageStyles}>
      {/* Hero Section */}
      <div style={heroStyles}>
        <h1 style={{ fontSize: '42px', fontWeight: '800', color: 'white', margin: '0 0 16px', textShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          Resources Catalogue
        </h1>
        <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          Discover and manage campus facilities & equipment
        </p>
      </div>

      <div style={containerStyles}>
        {/* Control Bar */}
        <div style={controlBarStyles}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', flex: 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Type</label>
              <select name="type" style={filterInputStyles} value={filters.type} onChange={handleFilterChange}>
                <option value="">All Types</option>
                <option value="LECTURE_HALL">Lecture Hall</option>
                <option value="LAB">Lab</option>
                <option value="MEETING_ROOM">Meeting Room</option>
                <option value="EQUIPMENT">Equipment</option>
              </select>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Location</label>
              <input type="text" name="location" style={filterInputStyles} placeholder="Search..." value={filters.location} onChange={handleFilterChange} />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Capacity</label>
              <input type="number" name="minCapacity" style={filterInputStyles} placeholder="Min..." value={filters.minCapacity} onChange={handleFilterChange} />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '600', color: '#64748b', textTransform: 'uppercase' }}>Status</label>
              <select name="status" style={filterInputStyles} value={filters.status} onChange={handleFilterChange}>
                <option value="">Active Only</option>
                <option value="ACTIVE">Active</option>
                <option value="UNAVAILABLE">Unavailable</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="ALL">All Status</option>
              </select>
            </div>
            
            <button 
              style={{...buttonStyles, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', boxShadow: '0 4px 15px rgba(102, 126, 234, 0.35)', height: 'fit-content', marginTop: 'auto'}}
              onClick={applyFilters}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
              </svg>
              Apply
            </button>
          </div>

          {user?.role === 'ADMIN' && (
            <button 
              style={{...buttonStyles, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.35)', height: 'fit-content'}}
              onClick={() => navigate('/resources/new')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Add Resource
            </button>
          )}
        </div>

        {/* Error */}
        {error && (
          <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', background: '#fee2e2', color: '#dc2626', borderRadius: '12px', marginBottom: '20px', fontSize: '14px', fontWeight: '500' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '10px' }}>
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
            <button style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#dc2626', fontSize: '20px', cursor: 'pointer' }} onClick={() => setError('')}>×</button>
          </div>
        )}

        {/* Results */}
        <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '15px', color: '#64748b' }}>
            Showing <strong style={{ color: '#1e293b' }}>{resources.length}</strong> resource{resources.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Grid */}
        {resources.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', background: 'white', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
            <div style={{ color: '#cbd5e1', marginBottom: '24px' }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <line x1="9" y1="9" x2="15" y2="15"/>
                <line x1="15" y1="9" x2="9" y2="15"/>
              </svg>
            </div>
            <h3 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', margin: '0 0 8px' }}>No resources found</h3>
            <p style={{ fontSize: '15px', color: '#64748b', margin: 0 }}>Try adjusting your filters or add a new resource</p>
          </div>
        ) : (
          <div style={gridStyles}>
            {resources.map(resource => {
              const statusStyle = getStatusStyle(resource.status);
              const typeStyle = getTypeStyle(resource.type);
              
              return (
                <div 
                  key={resource.id} 
                  style={cardStyles}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.12)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)';
                  }}
                >
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 20px 0' }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px', 
                      padding: '8px 14px', 
                      borderRadius: '20px', 
                      backgroundColor: typeStyle.bg, 
                      color: typeStyle.color, 
                      border: `2px solid ${typeStyle.border}`,
                      fontWeight: '600',
                      fontSize: '12px'
                    }}>
                      <TypeIcon type={resource.type} />
                      <span>{typeLabels[resource.type]}</span>
                    </div>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '6px', 
                      padding: '6px 12px', 
                      borderRadius: '20px',
                      background: statusStyle.background,
                      color: statusStyle.color,
                      fontWeight: '600',
                      fontSize: '11px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      <StatusIcon status={resource.status} />
                      <span>{resource.status.replace('_', ' ')}</span>
                    </div>
                  </div>

                  {/* Body */}
                  <div style={{ padding: '20px' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b', margin: '0 0 16px' }}>
                      {resource.name}
                    </h3>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '14px' }}>
                        <LocationIcon />
                        <span style={{ color: '#475569', fontWeight: '500' }}>{resource.location}</span>
                      </div>
                      {resource.capacity && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '14px' }}>
                          <CapacityIcon />
                          <span style={{ color: '#475569', fontWeight: '500' }}>Capacity: {resource.capacity}</span>
                        </div>
                      )}
                      {resource.building && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '14px' }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                            <polyline points="9 22 9 12 15 12 15 22"/>
                          </svg>
                          <span style={{ color: '#475569', fontWeight: '500' }}>
                            Building {resource.building}{resource.floor ? `, Floor ${resource.floor}` : ''}
                          </span>
                        </div>
                      )}
                      {resource.roomNumber && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '14px' }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2"/>
                            <line x1="16" y1="2" x2="16" y2="6"/>
                            <line x1="8" y1="2" x2="8" y2="6"/>
                            <line x1="3" y1="10" x2="21" y2="10"/>
                          </svg>
                          <span style={{ color: '#475569', fontWeight: '500' }}>Room {resource.roomNumber}</span>
                        </div>
                      )}
                      {resource.quantity && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '14px' }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 3v18"/>
                            <path d="M3 12h18"/>
                          </svg>
                          <span style={{ color: '#475569', fontWeight: '500' }}>Qty: {resource.quantity}</span>
                        </div>
                      )}
                    </div>

                    {/* Features */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                      {resource.hasProjector && (
                        <span style={{ padding: '6px 12px', backgroundColor: '#f1f5f9', borderRadius: '8px', fontSize: '12px', fontWeight: '500', color: '#475569' }}>
                          Projector
                        </span>
                      )}
                      {resource.hasAC && (
                        <span style={{ padding: '6px 12px', backgroundColor: '#f1f5f9', borderRadius: '8px', fontSize: '12px', fontWeight: '500', color: '#475569' }}>
                          AC
                        </span>
                      )}
                      {resource.brand && (
                        <span style={{ padding: '6px 12px', backgroundColor: '#f1f5f9', borderRadius: '8px', fontSize: '12px', fontWeight: '500', color: '#475569' }}>
                          {resource.brand}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Footer - Admin Actions */}
                  {user?.role === 'ADMIN' && (
                    <div style={{ display: 'flex', gap: '8px', padding: '16px 20px 20px', borderTop: '1px solid #f1f5f9' }}>
                      <button 
                        style={{ 
                          display: 'flex', alignItems: 'center', justifyContent: 'center', 
                          width: '44px', height: '44px', borderRadius: '12px', 
                          border: '2px solid #e2e8f0', backgroundColor: 'white', 
                          color: '#64748b', cursor: 'pointer', transition: 'all 0.2s'
                        }}
                        onClick={() => handleStatusToggle(resource.id, resource.status)}
                        title="Toggle Status"
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.color = '#3b82f6'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#64748b'; }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      <button 
                        style={{ 
                          display: 'flex', alignItems: 'center', justifyContent: 'center', 
                          width: '44px', height: '44px', borderRadius: '12px', 
                          border: '2px solid #3b82f6', backgroundColor: 'white', 
                          color: '#3b82f6', cursor: 'pointer', transition: 'all 0.2s'
                        }}
                        onClick={() => navigate(`/resources/${resource.id}/edit`)}
                        title="Edit"
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#3b82f6'; e.currentTarget.style.color = 'white'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'white'; e.currentTarget.style.color = '#3b82f6'; }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      <button 
                        style={{ 
                          display: 'flex', alignItems: 'center', justifyContent: 'center', 
                          width: '44px', height: '44px', borderRadius: '12px', 
                          border: '2px solid #ef4444', backgroundColor: 'white', 
                          color: '#ef4444', cursor: 'pointer', transition: 'all 0.2s'
                        }}
                        onClick={() => handleDelete(resource.id)}
                        title="Delete"
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#ef4444'; e.currentTarget.style.color = 'white'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'white'; e.currentTarget.style.color = '#ef4444'; }}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;

// Add CSS animation for spinner
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);
