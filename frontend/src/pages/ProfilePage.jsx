import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import {
  User,
  Mail,
  Calendar,
  Clock,
  Edit2,
  Check,
  X,
  Shield,
  Sparkles,
  Camera
} from 'lucide-react';

/**
 * ProfilePage Component
 * Logged-in user's own profile page - Elegant Design
 */
const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || name === user?.name) {
      setIsEditing(false);
      return;
    }

    setSaving(true);
    try {
      const updatedUser = await userService.updateOwnProfile({ name: name.trim() });
      updateUser(updatedUser);
      setIsEditing(false);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setName(user?.name || '');
    setIsEditing(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const roleConfig = {
    USER: { 
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      bg: 'rgba(102, 126, 234, 0.1)',
      text: '#667eea',
      icon: User
    },
    ADMIN: { 
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      bg: 'rgba(245, 87, 108, 0.1)',
      text: '#f5576c',
      icon: Shield
    },
    TECHNICIAN: { 
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      bg: 'rgba(79, 172, 254, 0.1)',
      text: '#4facfe',
      icon: Camera
    },
  };

  if (!user) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: '3px solid rgba(255,255,255,0.3)',
          borderTop: '3px solid white',
          animation: 'spin 1s linear infinite'
        }} />
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  const role = roleConfig[user.role] || roleConfig.USER;
  const RoleIcon = role.icon;

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 24px'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '32px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: 'rgba(255,255,255,0.2)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(255,255,255,0.3)'
          }}>
            <User size={24} color="white" />
          </div>
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '4px'
            }}>
              <Sparkles size={16} color="rgba(255,255,255,0.8)" />
              <span style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.8)',
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '2px'
              }}>
                Profile
              </span>
            </div>
            <h1 style={{
              fontSize: '28px',
              fontWeight: 700,
              color: 'white',
              margin: 0
            }}>
              My Account
            </h1>
          </div>
        </div>

        {/* Profile Card */}
        <div style={{
          background: 'white',
          borderRadius: '24px',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
          overflow: 'hidden'
        }}>
          {/* Profile Header with Gradient */}
          <div style={{
            background: role.gradient,
            padding: '40px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Decorative circles */}
            <div style={{
              position: 'absolute',
              top: '-50%',
              right: '-10%',
              width: '300px',
              height: '300px',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '50%',
              filter: 'blur(60px)'
            }} />

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
              position: 'relative',
              zIndex: 1
            }}>
              {/* Elegant Avatar */}
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.25)',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '4px solid rgba(255,255,255,0.5)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                position: 'relative'
              }}>
                <span style={{
                  fontSize: '40px',
                  fontWeight: 700,
                  color: 'white',
                  textShadow: '0 2px 8px rgba(0,0,0,0.3)'
                }}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                {/* Online indicator */}
                <div style={{
                  position: 'absolute',
                  bottom: '4px',
                  right: '4px',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: '#22c55e',
                  border: '3px solid white',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                }} />
              </div>

              <div>
                <h2 style={{
                  fontSize: '32px',
                  fontWeight: 700,
                  color: 'white',
                  margin: 0,
                  textShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  marginBottom: '8px'
                }}>
                  {user.name}
                </h2>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 16px',
                  background: 'rgba(255,255,255,0.2)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '20px',
                  border: '1px solid rgba(255,255,255,0.3)'
                }}>
                  <RoleIcon size={16} color="white" />
                  <span style={{
                    fontSize: '14px',
                    color: 'white',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    {user.role}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div style={{ padding: '40px' }}>
            <div style={{
              display: 'grid',
              gap: '24px'
            }}>

              {/* Name Field */}
            <div style={{
              background: '#f8fafc',
              borderRadius: '16px',
              padding: '24px',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px'
              }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: role.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <User size={18} color={role.text} />
                </div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#64748b',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Full Name
                </label>
              </div>
              
              {isEditing ? (
                <div style={{
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'center'
                }}>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      border: '2px solid #e2e8f0',
                      borderRadius: '12px',
                      fontSize: '16px',
                      fontWeight: 500,
                      color: '#1e293b',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = role.text}
                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                  />
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    style={{
                      padding: '12px 20px',
                      background: role.gradient,
                      color: 'white',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: saving ? 'not-allowed' : 'pointer',
                      opacity: saving ? 0.7 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <Check size={18} />
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={handleCancel}
                    style={{
                      padding: '12px 20px',
                      background: '#f1f5f9',
                      color: '#64748b',
                      border: 'none',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </div>
              ) : (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <span style={{
                    fontSize: '18px',
                    fontWeight: 600,
                    color: '#1e293b'
                  }}>
                    {user.name}
                  </span>
                  <button
                    onClick={() => setIsEditing(true)}
                    style={{
                      padding: '10px 16px',
                      background: role.bg,
                      color: role.text,
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = role.text;
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = role.bg;
                      e.currentTarget.style.color = role.text;
                    }}
                  >
                    <Edit2 size={16} />
                    Edit
                  </button>
                </div>
              )}
            </div>

            {/* Email Field */}
            <div style={{
              background: '#f8fafc',
              borderRadius: '16px',
              padding: '24px',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px'
              }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(102, 126, 234, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Mail size={18} color="#667eea" />
                </div>
                <label style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#64748b',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Email Address
                </label>
              </div>
              <span style={{
                fontSize: '18px',
                fontWeight: 600,
                color: '#1e293b'
              }}>
                {user.email}
              </span>
              <p style={{
                fontSize: '13px',
                color: '#94a3b8',
                margin: '8px 0 0 0'
              }}>
                Email cannot be changed
              </p>
            </div>

            {/* Info Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px'
            }}>
              {/* Member Since */}
              <div style={{
                background: '#f8fafc',
                borderRadius: '16px',
                padding: '20px',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '8px'
                }}>
                  <Calendar size={18} color="#94a3b8" />
                  <span style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Member Since
                  </span>
                </div>
                <span style={{
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#1e293b'
                }}>
                  {formatDate(user.createdAt)}
                </span>
              </div>

              {/* Last Login */}
              <div style={{
                background: '#f8fafc',
                borderRadius: '16px',
                padding: '20px',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '8px'
                }}>
                  <Clock size={18} color="#94a3b8" />
                  <span style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#94a3b8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Last Login
                  </span>
                </div>
                <span style={{
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#1e293b'
                }}>
                  {formatDate(user.lastLoginAt)}
                </span>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
