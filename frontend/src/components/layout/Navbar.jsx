import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from '../notifications/NotificationBell';

/**
 * Navbar Component
 * Top navigation bar shown on all authenticated pages.
 */
const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  const isAdmin = user?.role === 'ADMIN';
  const isTechnician = user?.role === 'TECHNICIAN';

  // Don't show navbar on login page or when not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <nav style={{
      background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.9))',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(0,0,0,0.1)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
    }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left side - Logo and Navigation */}
          <div className="flex items-center">
            <Link to="/dashboard" className="flex-shrink-0 flex items-center" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 16px',
              borderRadius: '12px',
              transition: 'all 0.3s ease',
              textDecoration: 'none'
            }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(102,126,234,0.3)'
              }}>
                <span style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: 'white'
                }}>
                  SC
                </span>
              </div>
              <span style={{
                fontSize: '20px',
                fontWeight: '700',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Smart Campus Hub
              </span>
            </Link>

            <div className="hidden md:ml-8 md:flex md:space-x-2">
              <Link
                to="/dashboard"
                style={{
                  color: '#64748b',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                  e.target.style.color = 'white';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(102,126,234,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'transparent';
                  e.target.style.color = '#64748b';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                Dashboard
              </Link>
              <Link
                to="/resources"
                style={{
                  color: '#64748b',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                  e.target.style.color = 'white';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(102,126,234,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'transparent';
                  e.target.style.color = '#64748b';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                Resources
              </Link>
              <Link
                to="/bookings/my"
                style={{
                  color: '#64748b',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                  e.target.style.color = 'white';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(102,126,234,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'transparent';
                  e.target.style.color = '#64748b';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                Bookings
              </Link>
              <Link
                to="/tickets/my"
                style={{
                  color: '#64748b',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.3s ease',
                  textDecoration: 'none'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                  e.target.style.color = 'white';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(102,126,234,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'transparent';
                  e.target.style.color = '#64748b';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                Tickets
              </Link>

              {isTechnician && (
                <Link
                  to="/tickets/assigned"
                  style={{
                    color: '#64748b',
                    padding: '8px 16px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: '500',
                    transition: 'all 0.3s ease',
                    textDecoration: 'none'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                    e.target.style.color = 'white';
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 4px 12px rgba(102,126,234,0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'transparent';
                    e.target.style.color = '#64748b';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  Assigned Tickets
                </Link>
              )}

              {isAdmin && (
                <div className="relative">
                  <button
                    onClick={() => setIsAdminMenuOpen(!isAdminMenuOpen)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#64748b',
                      padding: '8px 16px',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: '500',
                      transition: 'all 0.3s ease',
                      background: 'linear-gradient(135deg, rgba(251,146,60,0.1), rgba(251,146,60,0.05))',
                      border: '1px solid rgba(251,146,60,0.2)',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, #fb923c, #f97316)';
                      e.target.style.color = 'white';
                      e.target.style.transform = 'translateY(-1px)';
                      e.target.style.boxShadow = '0 4px 12px rgba(251,146,60,0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'linear-gradient(135deg, rgba(251,146,60,0.1), rgba(251,146,60,0.05))';
                      e.target.style.color = '#64748b';
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    <span>Admin</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>

                  {isAdminMenuOpen && (
                    <div style={{
                      position: 'absolute',
                      left: '0',
                      top: '100%',
                      marginTop: '8px',
                      width: '200px',
                      background: 'rgba(255,255,255,0.95)',
                      backdropFilter: 'blur(20px)',
                      borderRadius: '12px',
                      boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                      border: '1px solid rgba(255,255,255,0.3)',
                      zIndex: 50,
                      overflow: 'hidden'
                    }}>
                      <Link
                        to="/admin/resources"
                        style={{
                          display: 'block',
                          padding: '10px 16px',
                          fontSize: '13px',
                          color: '#374151',
                          textDecoration: 'none',
                          transition: 'all 0.2s ease',
                          borderBottom: '1px solid rgba(0,0,0,0.05)'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(251,146,60,0.1)';
                          e.target.style.color = '#fb923c';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                          e.target.style.color = '#374151';
                        }}
                        onClick={() => setIsAdminMenuOpen(false)}
                      >
                        Manage Resources
                      </Link>
                      <Link
                        to="/admin/bookings"
                        style={{
                          display: 'block',
                          padding: '10px 16px',
                          fontSize: '13px',
                          color: '#374151',
                          textDecoration: 'none',
                          transition: 'all 0.2s ease',
                          borderBottom: '1px solid rgba(0,0,0,0.05)'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(251,146,60,0.1)';
                          e.target.style.color = '#fb923c';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                          e.target.style.color = '#374151';
                        }}
                        onClick={() => setIsAdminMenuOpen(false)}
                      >
                        Manage Bookings
                      </Link>
                      <Link
                        to="/admin/tickets"
                        style={{
                          display: 'block',
                          padding: '10px 16px',
                          fontSize: '13px',
                          color: '#374151',
                          textDecoration: 'none',
                          transition: 'all 0.2s ease',
                          borderBottom: '1px solid rgba(0,0,0,0.05)'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(251,146,60,0.1)';
                          e.target.style.color = '#fb923c';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                          e.target.style.color = '#374151';
                        }}
                        onClick={() => setIsAdminMenuOpen(false)}
                      >
                        Manage Tickets
                      </Link>
                      <Link
                        to="/admin/users"
                        style={{
                          display: 'block',
                          padding: '10px 16px',
                          fontSize: '13px',
                          color: '#374151',
                          textDecoration: 'none',
                          transition: 'all 0.2s ease',
                          borderBottom: '1px solid rgba(0,0,0,0.05)'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(251,146,60,0.1)';
                          e.target.style.color = '#fb923c';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                          e.target.style.color = '#374151';
                        }}
                        onClick={() => setIsAdminMenuOpen(false)}
                      >
                        Manage Users
                      </Link>
                      <Link
                        to="/admin/dashboard"
                        style={{
                          display: 'block',
                          padding: '10px 16px',
                          fontSize: '13px',
                          color: '#374151',
                          textDecoration: 'none',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'rgba(251,146,60,0.1)';
                          e.target.style.color = '#fb923c';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'transparent';
                          e.target.style.color = '#374151';
                        }}
                        onClick={() => setIsAdminMenuOpen(false)}
                      >
                        Analytics
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right side - Notifications and User */}
          <div className="flex items-center space-x-4">
            <NotificationBell />

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(255,255,255,0.7))',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 16px rgba(0,0,0,0.1)';
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(102,126,234,0.3)'
                }}>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: 'white'
                  }}>
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: '2px'
                }}>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#1e293b'
                  }}>
                    {user?.name || 'User'}
                  </span>
                  <span style={{
                    fontSize: '11px',
                    color: '#64748b',
                    fontWeight: '500'
                  }}>
                    {user?.role || 'USER'}
                  </span>
                </div>
              </button>

              {isUserMenuOpen && (
                <div style={{
                  position: 'absolute',
                  right: '0',
                  top: '100%',
                  marginTop: '12px',
                  width: '280px',
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.9))',
                  backdropFilter: 'blur(25px)',
                  borderRadius: '20px',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.5), inset 0 0 30px rgba(255,255,255,0.3)',
                  border: '1px solid rgba(255,255,255,0.4)',
                  zIndex: 50,
                  overflow: 'hidden',
                  animation: 'slideDown 0.3s ease-out'
                }}>
                  {/* User Profile Header */}
                  <div style={{
                    padding: '24px',
                    background: 'linear-gradient(135deg, rgba(102,126,234,0.1), rgba(118,75,162,0.1))',
                    borderBottom: '1px solid rgba(0,0,0,0.08)'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px'
                    }}>
                      <div style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '3px solid rgba(255,255,255,0.6)',
                        boxShadow: '0 8px 32px rgba(102,126,234,0.4), 0 0 0 4px rgba(255,255,255,0.15), inset 0 0 20px rgba(255,255,255,0.2)',
                        position: 'relative'
                      }}>
                        <span style={{
                          fontSize: '24px',
                          fontWeight: '800',
                          color: 'white',
                          textShadow: '0 3px 12px rgba(0,0,0,0.4)'
                        }}>
                          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                        <div style={{
                          position: 'absolute',
                          bottom: '2px',
                          right: '2px',
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                          border: '3px solid white',
                          boxShadow: '0 0 0 2px rgba(34,197,94,0.3), 0 4px 12px rgba(34,197,94,0.4)'
                        }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{
                          fontSize: '18px',
                          fontWeight: '700',
                          color: '#1e293b',
                          margin: '0 0 4px 0',
                          lineHeight: '1.2',
                          letterSpacing: '-0.3px'
                        }}>
                          {user?.name}
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#64748b',
                          margin: 0,
                          lineHeight: '1.3'
                        }}>
                          {user?.email}
                        </p>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          marginTop: '8px',
                          padding: '4px 10px',
                          background: 'linear-gradient(135deg, rgba(102,126,234,0.15), rgba(118,75,162,0.15))',
                          borderRadius: '15px',
                          border: '1px solid rgba(102,126,234,0.2)'
                        }}>
                          <div style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: '#667eea',
                            boxShadow: '0 0 8px rgba(102,126,234,0.5)'
                          }} />
                          <span style={{
                            fontSize: '11px',
                            color: '#667eea',
                            fontWeight: '600',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            {user?.role || 'USER'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div style={{ padding: '8px' }}>
                    <Link
                      to="/profile"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '14px 18px',
                        fontSize: '14px',
                        color: '#374151',
                        textDecoration: 'none',
                        transition: 'all 0.3s ease',
                        fontWeight: '500',
                        borderRadius: '12px',
                        marginBottom: '4px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = 'linear-gradient(135deg, rgba(102,126,234,0.1), rgba(118,75,162,0.1))';
                        e.target.style.color = '#667eea';
                        e.target.style.transform = 'translateX(4px)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'transparent';
                        e.target.style.color = '#374151';
                        e.target.style.transform = 'translateX(0)';
                      }}
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, rgba(102,126,234,0.1), rgba(118,75,162,0.1))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#667eea" strokeWidth="2">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                          <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                      </div>
                      <span style={{ fontSize: '15px', fontWeight: '600' }}>View Profile</span>
                    </Link>

                    {/* Prominent Logout Button */}
                    <button
                      onClick={async () => {
                        await handleLogout();
                        setIsUserMenuOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        width: '100%',
                        padding: '16px',
                        fontSize: '15px',
                        fontWeight: '600',
                        color: 'white',
                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 16px rgba(239,68,68,0.3), inset 0 0 20px rgba(255,255,255,0.1)',
                        marginTop: '12px'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)';
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 8px 24px rgba(239,68,68,0.4), inset 0 0 20px rgba(255,255,255,0.2)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 4px 16px rgba(239,68,68,0.3), inset 0 0 20px rgba(255,255,255,0.1)';
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
