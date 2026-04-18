import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Building2,
  Calendar,
  Ticket,
  ClipboardList,
  Wrench,
  Bell,
  ArrowRight,
  Sparkles,
  Clock,
  Shield,
  Users,
  School,
  Zap,
  TrendingUp,
  Mail,
  LogOut
} from 'lucide-react';

const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const isAdmin = user?.role === 'ADMIN';
  const isTechnician = user?.role === 'TECHNICIAN';

  const quickActions = [
    {
      title: 'Browse Resources',
      description: 'View and search lecture halls, labs, and equipment',
      icon: Building2,
      path: '/resources',
      color: '#667eea',
      bgColor: 'rgba(102, 126, 234, 0.1)',
      borderColor: 'rgba(102, 126, 234, 0.2)'
    },
    {
      title: 'Make a Booking',
      description: 'Book rooms and equipment for your events',
      icon: Calendar,
      path: '/bookings/new',
      color: '#22c55e',
      bgColor: 'rgba(34, 197, 94, 0.1)',
      borderColor: 'rgba(34, 197, 94, 0.2)'
    },
    {
      title: 'Report an Issue',
      description: 'Submit maintenance or incident tickets',
      icon: Ticket,
      path: '/tickets/new',
      color: '#f59e0b',
      bgColor: 'rgba(245, 158, 11, 0.1)',
      borderColor: 'rgba(245, 158, 11, 0.2)'
    },
    {
      title: 'My Bookings',
      description: 'View and manage your bookings',
      icon: ClipboardList,
      path: '/bookings/my',
      color: '#06b6d4',
      bgColor: 'rgba(6, 182, 212, 0.1)',
      borderColor: 'rgba(6, 182, 212, 0.2)'
    },
    {
      title: 'My Tickets',
      description: 'Track your incident tickets',
      icon: Wrench,
      path: '/tickets/my',
      color: '#8b5cf6',
      bgColor: 'rgba(139, 92, 246, 0.1)',
      borderColor: 'rgba(139, 92, 246, 0.2)'
    },
    {
      title: 'Notifications',
      description: 'View your notifications',
      icon: Bell,
      path: '/notifications',
      color: '#ec4899',
      bgColor: 'rgba(236, 72, 153, 0.1)',
      borderColor: 'rgba(236, 72, 153, 0.2)'
    }
  ];

  const adminActions = isAdmin ? [
    {
      title: 'Admin Dashboard',
      description: 'Manage users, resources, and view analytics',
      icon: Shield,
      path: '/admin/dashboard',
      color: '#764ba2',
      bgColor: 'rgba(118, 75, 162, 0.1)',
      borderColor: 'rgba(118, 75, 162, 0.2)'
    }
  ] : [];

  const allActions = [...quickActions, ...adminActions];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      paddingTop: '64px' // Account for navbar height
    }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
        padding: '40px 24px 80px', // Reduced top padding since navbar is above
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative Elements */}
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-10%',
          width: '500px',
          height: '500px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%',
          filter: 'blur(60px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30%',
          left: '-5%',
          width: '400px',
          height: '400px',
          background: 'rgba(255,255,255,0.08)',
          borderRadius: '50%',
          filter: 'blur(50px)'
        }} />

        <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
          {/* Welcome Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            marginBottom: '24px',
            animation: 'slideInLeft 0.6s ease-out 0.3s both'
          }}>
            {/* Elegant User Avatar with Glow Effect */}
            <div className="avatar-glow" style={{
              width: '90px',
              height: '90px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '4px solid rgba(255,255,255,0.6)',
              boxShadow: '0 12px 40px rgba(102,126,234,0.4), 0 0 0 6px rgba(255,255,255,0.15), inset 0 0 20px rgba(255,255,255,0.2)',
              position: 'relative',
              transition: 'transform 0.3s ease',
              cursor: 'pointer'
            }}>
              <span style={{
                fontSize: '40px',
                fontWeight: 800,
                color: 'white',
                textShadow: '0 3px 12px rgba(0,0,0,0.4)',
                letterSpacing: '1px'
              }}>
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
              {/* Animated Online indicator */}
              <div style={{
                position: 'absolute',
                bottom: '3px',
                right: '3px',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                border: '4px solid white',
                boxShadow: '0 0 0 2px rgba(34,197,94,0.3), 0 4px 12px rgba(34,197,94,0.4)',
                animation: 'pulse 2s infinite'
              }} />
              {/* Decorative ring */}
              <div style={{
                position: 'absolute',
                top: '-4px',
                left: '-4px',
                right: '-4px',
                bottom: '-4px',
                borderRadius: '50%',
                border: '2px dashed rgba(255,255,255,0.3)',
                animation: 'rotate 20s linear infinite'
              }} />
            </div>
            <div>
              {/* Welcome Label with Glow */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '8px',
                padding: '6px 16px',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.1))',
                borderRadius: '25px',
                backdropFilter: 'blur(15px)',
                border: '1px solid rgba(255,255,255,0.25)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1), inset 0 0 10px rgba(255,255,255,0.15)'
              }}>
                <Sparkles size={16} color="rgba(255,255,255,0.95)" style={{ animation: 'pulse 2s infinite' }} />
                <span style={{
                  fontSize: '13px',
                  color: 'rgba(255,255,255,0.95)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  textShadow: '0 2px 8px rgba(0,0,0,0.2)'
                }}>
                  Welcome Back
                </span>
              </div>
              
              {/* User Name with Gradient Effect */}
              <h1 style={{
                fontSize: '44px',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #ffffff 0%, #e0e7ff 50%, #c7d2fe 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                margin: 0,
                letterSpacing: '-1px',
                textShadow: '0 4px 20px rgba(0,0,0,0.3), 0 0 30px rgba(255,255,255,0.2)',
                lineHeight: 1.1,
                position: 'relative'
              }}>
                {user?.name || 'User'}
              </h1>
              
              {/* User Email with Icon */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '8px'
              }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Mail size={10} color="rgba(255,255,255,0.9)" />
                </div>
                <p style={{
                  fontSize: '15px',
                  color: 'rgba(255,255,255,0.85)',
                  margin: 0,
                  fontWeight: 500,
                  letterSpacing: '0.5px',
                  textShadow: '0 2px 8px rgba(0,0,0,0.2)'
                }}>
                  {user?.email || ''}
                </p>
              </div>
            </div>
          </div>

          {/* Elegant Role Badge with Icon */}
          <div className="role-badge" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 24px',
            background: 'linear-gradient(135deg, rgba(255,255,255,0.25), rgba(255,255,255,0.15))',
            backdropFilter: 'blur(20px)',
            borderRadius: '35px',
            border: '1px solid rgba(255,255,255,0.3)',
            marginBottom: '24px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.15), inset 0 0 15px rgba(255,255,255,0.2)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease'
          }}>
            {/* Role Icon */}
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: user?.role === 'ADMIN' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 
                         user?.role === 'TECHNICIAN' ? 'linear-gradient(135deg, #3b82f6, #2563eb)' :
                         'linear-gradient(135deg, #10b981, #059669)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2), inset 0 0 8px rgba(255,255,255,0.3)'
            }}>
              {user?.role === 'ADMIN' ? <Shield size={16} color="white" /> :
               user?.role === 'TECHNICIAN' ? <Wrench size={16} color="white" /> :
               <Users size={16} color="white" />}
            </div>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '2px'
            }}>
              <span style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.8)',
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Your Role
              </span>
              <span style={{
                fontSize: '16px',
                color: 'white',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                textShadow: '0 2px 8px rgba(0,0,0,0.3)'
              }}>
                {user?.role || 'USER'}
              </span>
            </div>
            {/* Decorative elements */}
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.6)',
              boxShadow: '0 0 10px rgba(255,255,255,0.5)',
              animation: 'pulse 2s infinite'
            }} />
          </div>

          {/* Logout Button */}
          <div style={{
            marginTop: '24px'
          }}>
            <button
              onClick={handleLogoutClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                padding: '14px 28px',
                fontSize: '15px',
                fontWeight: '600',
                color: 'white',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 16px rgba(239,68,68,0.3), inset 0 0 20px rgba(255,255,255,0.1)',
                textDecoration: 'none'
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
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>

          {/* Stats Bar */}
          <div style={{
            display: 'flex',
            gap: '40px',
            marginTop: '30px',
            flexWrap: 'wrap',
            animation: 'slideInUp 0.4s ease-out 0.6s both'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              animation: 'slideInLeft 0.3s ease-out 0.8s both'
            }}>
              <Clock size={20} color="rgba(255,255,255,0.8)" />
              <span style={{
                fontSize: '14px',
                color: 'rgba(255,255,255,0.9)'
              }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              animation: 'slideInLeft 0.3s ease-out 1s both'
            }}>
              <Users size={20} color="rgba(255,255,255,0.8)" />
              <span style={{
                fontSize: '14px',
                color: 'rgba(255,255,255,0.9)'
              }}>
                Smart Campus Operations Hub
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        maxWidth: '1200px',
        margin: '-50px auto 40px',
        padding: '0 24px',
        position: 'relative',
        zIndex: 10
      }}>
        {/* Quick Actions Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px'
        }}>
          {allActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <div
                key={index}
                onClick={() => navigate(action.path)}
                style={{
                  background: 'white',
                  borderRadius: '20px',
                  padding: '28px',
                  boxShadow: '0 4px 25px rgba(0,0,0,0.06)',
                  border: '1px solid rgba(226, 232, 240, 0.5)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden',
                  animation: `slideInUp 0.5s ease-out ${index * 0.1}s both`
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-6px) scale(1.02)';
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.12)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  e.currentTarget.style.boxShadow = '0 4px 25px rgba(0,0,0,0.06)';
                }}
              >
                {/* Gradient Top Border */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '4px',
                  background: `linear-gradient(135deg, ${action.color} 0%, ${action.color}dd 100%)`,
                  opacity: 0.8
                }} />

                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '18px'
                }}>
                  {/* Icon */}
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '16px',
                    background: action.bgColor,
                    border: `2px solid ${action.borderColor}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <Icon size={26} color={action.color} />
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1 }}>
                    <h3 style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      color: '#1e293b',
                      margin: '0 0 8px 0'
                    }}>
                      {action.title}
                    </h3>
                    <p style={{
                      fontSize: '14px',
                      color: '#64748b',
                      margin: 0,
                      lineHeight: '1.5'
                    }}>
                      {action.description}
                    </p>
                  </div>

                  {/* Arrow */}
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: action.bgColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease',
                    flexShrink: 0
                  }}
                  className="arrow-container"
                  >
                    <ArrowRight size={18} color={action.color} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Cards Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
          marginTop: '32px'
        }}>
          {/* Campus Stats Card */}
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '28px',
            boxShadow: '0 4px 25px rgba(0,0,0,0.06)',
            border: '1px solid rgba(226, 232, 240, 0.5)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '20px'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <TrendingUp size={20} color="white" />
              </div>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '700',
                color: '#1e293b',
                margin: 0
              }}>
                Campus at a Glance
              </h3>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px'
            }}>
              <div style={{
                padding: '16px',
                background: 'rgba(102, 126, 234, 0.05)',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <p style={{
                  fontSize: '24px',
                  fontWeight: '800',
                  color: '#667eea',
                  margin: '0 0 4px 0'
                }}>50+</p>
                <p style={{
                  fontSize: '12px',
                  color: '#64748b',
                  margin: 0,
                  fontWeight: 500
                }}>Resources</p>
              </div>
              <div style={{
                padding: '16px',
                background: 'rgba(34, 197, 94, 0.05)',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <p style={{
                  fontSize: '24px',
                  fontWeight: '800',
                  color: '#22c55e',
                  margin: '0 0 4px 0'
                }}>98%</p>
                <p style={{
                  fontSize: '12px',
                  color: '#64748b',
                  margin: 0,
                  fontWeight: 500
                }}>Uptime</p>
              </div>
            </div>
          </div>

          {/* Quick Tip Card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(251, 191, 36, 0.1) 100%)',
            borderRadius: '20px',
            padding: '28px',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            animation: 'slideInUp 0.7s ease-out 0.9s both'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '16px',
              animation: 'slideInLeft 0.5s ease-out 1.1s both'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animation: 'pulse 2s infinite'
              }}>
                <Zap size={20} color="white" />
              </div>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '700',
                color: '#1e293b',
                margin: 0
              }}>
                Quick Tip
              </h3>
            </div>
            <p style={{
              fontSize: '14px',
              color: '#64748b',
              margin: 0,
              lineHeight: '1.6',
              animation: 'slideInLeft 0.5s ease-out 1.3s both'
            }}>
              Use the booking system to reserve resources in advance. Bookings are confirmed instantly for available slots.
            </p>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.98), rgba(255,255,255,0.95))',
            backdropFilter: 'blur(20px)',
            borderRadius: '20px',
            padding: '32px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.5)',
            border: '1px solid rgba(255,255,255,0.4)',
            maxWidth: '400px',
            width: '90%',
            animation: 'slideUp 0.3s ease-out'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '20px'
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(239,68,68,0.3)'
              }}>
                <LogOut size={24} color="white" />
              </div>
              <div>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#1e293b',
                  margin: '0 0 4px 0'
                }}>
                  Confirm Logout
                </h3>
                <p style={{
                  fontSize: '14px',
                  color: '#64748b',
                  margin: 0,
                  lineHeight: '1.4'
                }}>
                  Are you sure you want to logout from Smart Campus Hub?
                </p>
              </div>
            </div>
            
            <div style={{
              display: 'flex',
              gap: '12px',
              marginTop: '24px'
            }}>
              <button
                onClick={() => setShowLogoutModal(false)}
                style={{
                  flex: 1,
                  padding: '12px 20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#64748b',
                  background: 'rgba(100,116,139,0.1)',
                  border: '1px solid rgba(100,116,139,0.2)',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(100,116,139,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(100,116,139,0.1)';
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleLogout();
                  setShowLogoutModal(false);
                }}
                style={{
                  flex: 1,
                  padding: '12px 20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: 'white',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 16px rgba(239,68,68,0.3)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
