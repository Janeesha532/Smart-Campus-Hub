import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resourceService, userService } from '../services/api';
import { 
  Users, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  List, 
  Calendar, 
  Ticket, 
  ChevronDown, 
  Ban,
  LayoutDashboard,
  Loader2,
  TrendingUp,
  Activity,
  UserPlus,
  ArrowUpRight,
  Search,
  Shield,
  Wrench,
  School,
  FlaskConical,
  UsersRound,
  Monitor,
  Clock,
  BarChart3,
  Zap
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState({
    totalResources: 0,
    activeResources: 0,
    outOfServiceResources: 0,
    lectureHalls: 0,
    labs: 0,
    meetingRooms: 0,
    equipmentCount: 0
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingUser, setUpdatingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, usersRes] = await Promise.all([
        resourceService.getAnalytics(),
        userService.getAll()
      ]);
      
      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.data);
      }
      if (usersRes.data.success) {
        setUsers(usersRes.data.data);
      }
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    setUpdatingUser(userId);
    try {
      await userService.updateRole(userId, newRole);
      fetchData();
    } catch (err) {
      setError('Failed to update role');
    } finally {
      setUpdatingUser(null);
    }
  };

  const handleDeactivate = async (userId) => {
    if (window.confirm('Deactivate this user?')) {
      try {
        await userService.deactivate(userId);
        fetchData();
      } catch (err) {
        setError('Failed to deactivate user');
      }
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'ADMIN': return '#8b5cf6';
      case 'TECHNICIAN': return '#06b6d4';
      default: return '#22c55e';
    }
  };

  const getRoleBg = (role) => {
    switch (role) {
      case 'ADMIN': return 'rgba(139, 92, 246, 0.1)';
      case 'TECHNICIAN': return 'rgba(6, 182, 212, 0.1)';
      default: return 'rgba(34, 197, 94, 0.1)';
    }
  };

  const getRoleConfig = (role) => {
    switch (role) {
      case 'ADMIN':
        return {
          color: '#8b5cf6',
          bgColor: 'rgba(139, 92, 246, 0.1)',
          borderColor: 'rgba(139, 92, 246, 0.2)',
          icon: Shield,
          label: 'Administrator'
        };
      case 'TECHNICIAN':
        return {
          color: '#06b6d4',
          bgColor: 'rgba(6, 182, 212, 0.1)',
          borderColor: 'rgba(6, 182, 212, 0.2)',
          icon: Wrench,
          label: 'Technician'
        };
      default:
        return {
          color: '#22c55e',
          bgColor: 'rgba(34, 197, 94, 0.1)',
          borderColor: 'rgba(34, 197, 94, 0.2)',
          icon: Users,
          label: 'User'
        };
    }
  };

  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '70px',
            height: '70px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            animation: 'pulse 2s infinite',
            boxShadow: '0 0 40px rgba(102, 126, 234, 0.4)'
          }}>
            <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: 'white' }} />
          </div>
          <p style={{ color: '#94a3b8', fontSize: '16px', fontWeight: 500 }}>Loading dashboard...</p>
        </div>
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes pulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.05); opacity: 0.8; } }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      {/* Premium Hero Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)', 
        padding: '50px 24px 80px',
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
        
        <div style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(10px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <LayoutDashboard size={24} color="white" />
                </div>
                <div>
                  <h1 style={{ 
                    fontSize: '32px', 
                    fontWeight: '800', 
                    color: 'white', 
                    margin: 0,
                    letterSpacing: '-0.5px'
                  }}>
                    Admin Dashboard
                  </h1>
                  <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', margin: '4px 0 0 0' }}>
                    Manage your campus resources and users
                  </p>
                </div>
              </div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(10px)',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.2)'
            }}>
              <Clock size={14} color="rgba(255,255,255,0.8)" />
              <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)' }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: '1400px', margin: '-30px auto 40px', padding: '0 20px', position: 'relative', zIndex: 10 }}>

        {/* Error Message */}
        {error && (
          <div style={{
            background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
            border: '1px solid #f87171',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: '#dc2626',
            boxShadow: '0 4px 15px rgba(220, 38, 38, 0.1)'
          }}>
            <AlertCircle size={22} />
            <span style={{ fontWeight: 500 }}>{error}</span>
            <button 
              onClick={() => setError('')}
              style={{ 
                marginLeft: 'auto', 
                background: 'rgba(220, 38, 38, 0.1)', 
                border: 'none', 
                borderRadius: '6px',
                padding: '4px 8px',
                cursor: 'pointer',
                color: '#dc2626',
                fontSize: '12px'
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Stats Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '20px',
          marginBottom: '28px'
        }}>
          {/* Total Resources */}
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '24px',
            boxShadow: '0 4px 25px rgba(0,0,0,0.06)',
            border: '1px solid rgba(226, 232, 240, 0.5)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 35px rgba(0,0,0,0.12)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 25px rgba(0,0,0,0.06)';
          }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: '0 8px 20px rgba(102, 126, 234, 0.3)'
              }}>
                <Building2 size={24} />
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 12px',
                background: 'rgba(34, 197, 94, 0.1)',
                borderRadius: '20px',
                color: '#16a34a',
                fontSize: '12px',
                fontWeight: 600
              }}>
                <TrendingUp size={12} />
                <span>+12%</span>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Resources</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '36px', fontWeight: '800', color: '#1e293b', letterSpacing: '-1px' }}>{analytics.totalResources}</p>
          </div>

          {/* Active Resources */}
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '24px',
            boxShadow: '0 4px 25px rgba(0,0,0,0.06)',
            border: '1px solid rgba(226, 232, 240, 0.5)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 35px rgba(0,0,0,0.12)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 25px rgba(0,0,0,0.06)';
          }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: '0 8px 20px rgba(34, 197, 94, 0.3)'
              }}>
                <CheckCircle2 size={24} />
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 12px',
                background: 'rgba(34, 197, 94, 0.1)',
                borderRadius: '20px',
                color: '#16a34a',
                fontSize: '12px',
                fontWeight: 600
              }}>
                <Activity size={12} />
                <span>Active</span>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Active Resources</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '36px', fontWeight: '800', color: '#1e293b', letterSpacing: '-1px' }}>{analytics.activeResources}</p>
          </div>

          {/* Out of Service */}
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '24px',
            boxShadow: '0 4px 25px rgba(0,0,0,0.06)',
            border: '1px solid rgba(226, 232, 240, 0.5)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 35px rgba(0,0,0,0.12)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 25px rgba(0,0,0,0.06)';
          }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: '0 8px 20px rgba(239, 68, 68, 0.3)'
              }}>
                <AlertCircle size={24} />
              </div>
              <div style={{
                padding: '6px 12px',
                background: 'rgba(239, 68, 68, 0.1)',
                borderRadius: '20px',
                color: '#dc2626',
                fontSize: '12px',
                fontWeight: 600
              }}>
                Attention
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Out of Service</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '36px', fontWeight: '800', color: '#1e293b', letterSpacing: '-1px' }}>{analytics.outOfServiceResources}</p>
          </div>

          {/* Total Users */}
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '24px',
            boxShadow: '0 4px 25px rgba(0,0,0,0.06)',
            border: '1px solid rgba(226, 232, 240, 0.5)',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 35px rgba(0,0,0,0.12)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 25px rgba(0,0,0,0.06)';
          }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: '0 8px 20px rgba(245, 158, 11, 0.3)'
              }}>
                <Users size={24} />
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 12px',
                background: 'rgba(245, 158, 11, 0.1)',
                borderRadius: '20px',
                color: '#d97706',
                fontSize: '12px',
                fontWeight: 600
              }}>
                <UserPlus size={12} />
                <span>{users.length}</span>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Users</p>
            <p style={{ margin: '8px 0 0 0', fontSize: '36px', fontWeight: '800', color: '#1e293b', letterSpacing: '-1px' }}>{users.length}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '28px',
          boxShadow: '0 4px 25px rgba(0,0,0,0.06)',
          border: '1px solid rgba(226, 232, 240, 0.5)',
          marginBottom: '28px'
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <ArrowUpRight size={18} color="white" />
            </div>
            Quick Actions
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <button onClick={() => navigate('/resources/new')} style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px',
              borderRadius: '14px', border: 'none',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.35)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.45)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.35)';
            }}
            >
              <Plus size={20} /> Add Resource
            </button>
            <button onClick={() => navigate('/resources')} style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px',
              borderRadius: '14px', border: '2px solid #e2e8f0',
              background: 'white', color: '#475569', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#667eea';
              e.currentTarget.style.color = '#667eea';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.color = '#475569';
            }}
            >
              <List size={20} /> Manage Resources
            </button>
            <button onClick={() => navigate('/bookings/my')} style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px',
              borderRadius: '14px', border: '2px solid #e2e8f0',
              background: 'white', color: '#475569', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#22c55e';
              e.currentTarget.style.color = '#22c55e';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.color = '#475569';
            }}
            >
              <Calendar size={20} /> View Bookings
            </button>
            <button onClick={() => navigate('/admin/tickets')} style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px',
              borderRadius: '14px', border: '2px solid #e2e8f0',
              background: 'white', color: '#475569', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#f59e0b';
              e.currentTarget.style.color = '#f59e0b';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.color = '#475569';
            }}
            >
              <Ticket size={20} /> Manage All Tickets
            </button>
            <button onClick={() => navigate('/profile')} style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px',
              borderRadius: '14px', border: '2px solid #e2e8f0',
              background: 'white', color: '#475569', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#ec4899';
              e.currentTarget.style.color = '#ec4899';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.color = '#475569';
            }}
            >
              <Shield size={20} /> My Account
            </button>
            <button onClick={() => navigate('/admin/accounting')} style={{
              display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px',
              borderRadius: '14px', border: '2px solid #e2e8f0',
              background: 'white', color: '#475569', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#10b981';
              e.currentTarget.style.color = '#10b981';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.color = '#475569';
            }}
            >
              <BarChart3 size={20} /> Asset Accounting
            </button>
          </div>
        </div>

        {/* Resource Type Breakdown */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '28px',
          boxShadow: '0 4px 25px rgba(0,0,0,0.06)',
          border: '1px solid rgba(226, 232, 240, 0.5)',
          marginBottom: '28px'
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: '0 0 24px 0' }}>Resource Breakdown</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div style={{
              padding: '20px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 197, 253, 0.1) 100%)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '14px'
            }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <School size={20} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 500 }}>Lecture Halls</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>{analytics.lectureHalls || 0}</p>
              </div>
            </div>
            <div style={{
              padding: '20px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1) 0%, rgba(251, 207, 232, 0.1) 100%)',
              border: '1px solid rgba(236, 72, 153, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '14px'
            }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <FlaskConical size={20} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 500 }}>Laboratories</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>{analytics.labs || 0}</p>
              </div>
            </div>
            <div style={{
              padding: '20px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(187, 247, 208, 0.1) 100%)',
              border: '1px solid rgba(34, 197, 94, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '14px'
            }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <UsersRound size={20} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 500 }}>Meeting Rooms</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>{analytics.meetingRooms || 0}</p>
              </div>
            </div>
            <div style={{
              padding: '20px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(253, 230, 138, 0.1) 100%)',
              border: '1px solid rgba(245, 158, 11, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '14px'
            }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <Monitor size={20} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: 500 }}>Equipment</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>{analytics.equipmentCount || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* User Management */}
        <div style={{ 
          background: 'white', 
          borderRadius: '20px', 
          padding: '28px', 
          boxShadow: '0 4px 25px rgba(0,0,0,0.06)',
          border: '1px solid rgba(226, 232, 240, 0.5)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <Users size={20} />
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: 0 }}>User Management</h2>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>Manage system users and their roles</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                background: '#f8fafc',
                borderRadius: '10px',
                border: '1px solid #e2e8f0'
              }}>
                <Search size={16} color="#64748b" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '14px',
                    color: '#1e293b',
                    width: '180px'
                  }}
                />
              </div>
              <span style={{ 
                background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)', 
                color: '#475569', 
                padding: '8px 16px', 
                borderRadius: '20px', 
                fontSize: '13px', 
                fontWeight: 600,
                border: '1px solid #e2e8f0'
              }}>
                {filteredUsers.length} users
              </span>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>User</th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Role</th>
                  <th style={{ textAlign: 'left', padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                  <th style={{ textAlign: 'right', padding: '12px 16px', fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const roleConfig = getRoleConfig(user.role);
                  const RoleIcon = roleConfig.icon;
                  return (
                    <tr key={user.id} style={{ 
                      background: '#f8fafc',
                      transition: 'all 0.2s ease',
                      borderRadius: '12px'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#f1f5f9';
                      e.currentTarget.style.transform = 'scale(1.005)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#f8fafc';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                    >
                      <td style={{ padding: '16px', borderRadius: '12px 0 0 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '10px',
                            background: `linear-gradient(135deg, ${roleConfig.color} 0%, ${roleConfig.color}dd 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '16px',
                            fontWeight: 700,
                            boxShadow: `0 4px 12px ${roleConfig.color}40`
                          }}>
                            {user.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p style={{ margin: 0, fontWeight: 600, color: '#1e293b', fontSize: '14px' }}>{user.name}</p>
                            <p style={{ margin: '2px 0 0 0', color: '#64748b', fontSize: '12px' }}>{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                          <select
                            value={user.role}
                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                            disabled={updatingUser === user.id}
                            style={{
                              appearance: 'none',
                              padding: '8px 36px 8px 12px',
                              borderRadius: '8px',
                              border: `2px solid ${roleConfig.borderColor}`,
                              background: roleConfig.bgColor,
                              color: roleConfig.color,
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: updatingUser === user.id ? 'wait' : 'pointer',
                              minWidth: '130px',
                              opacity: updatingUser === user.id ? 0.6 : 1,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                          >
                            <option value="USER">User</option>
                            <option value="TECHNICIAN">Technician</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                          <div style={{ 
                            position: 'absolute', 
                            right: '10px', 
                            top: '50%', 
                            transform: 'translateY(-50%)', 
                            pointerEvents: 'none',
                            color: roleConfig.color
                          }}>
                            <ChevronDown size={14} />
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '16px' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: 600,
                          background: user.active ? 'rgba(34, 197, 94, 0.1)' : 'rgba(100, 116, 139, 0.1)',
                          color: user.active ? '#16a34a' : '#64748b',
                          border: user.active ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid rgba(100, 116, 139, 0.2)'
                        }}>
                          <span style={{ 
                            width: '6px', 
                            height: '6px', 
                            borderRadius: '50%', 
                            background: user.active ? '#22c55e' : '#94a3b8',
                            boxShadow: user.active ? '0 0 8px #22c55e' : 'none'
                          }} />
                          {user.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ padding: '16px', borderRadius: '0 12px 12px 0', textAlign: 'right' }}>
                        {user.active && (
                          <button 
                            onClick={() => handleDeactivate(user.id)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '8px 14px',
                              borderRadius: '8px',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              background: 'rgba(239, 68, 68, 0.1)',
                              color: '#dc2626',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                              e.currentTarget.style.transform = 'scale(1.05)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                              e.currentTarget.style.transform = 'scale(1)';
                            }}
                          >
                            <Ban size={14} /> Deactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
