import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import {
  School,
  Shield,
  Users,
  Calendar,
  Wrench,
  Sparkles,
  ArrowRight,
  Lock,
  CheckCircle2,
  User,
  Briefcase,
  Code
} from 'lucide-react';

/**
 * LoginPage Component
 * Modern professional login with Google Sign-In.
 */
const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, login } = useAuth();
  const error = searchParams.get('error');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleGoogleLogin = () => {
    authService.login();
  };

  // Demo login for development (bypasses OAuth)
  const handleDemoLogin = async (role) => {
    try {
      const data = await authService.devLogin(role);
      login(data.token, {
        id: data.userId,
        name: data.name,
        email: data.email,
        role: data.role,
      });
      navigate('/dashboard', { replace: true });
    } catch (e) {
      console.error('Demo login failed:', e);
      navigate('/login?error=true', { replace: true });
    }
  };

  const features = [
    { icon: Calendar, text: 'Book resources instantly' },
    { icon: Wrench, text: 'Report issues quickly' },
    { icon: Users, text: 'Manage your bookings' },
    { icon: Shield, text: 'Secure access control' }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Decorative Background Elements */}
      <div style={{
        position: 'absolute',
        top: '-20%',
        right: '-10%',
        width: '600px',
        height: '600px',
        background: 'rgba(255,255,255,0.08)',
        borderRadius: '50%',
        filter: 'blur(80px)'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-30%',
        left: '-15%',
        width: '500px',
        height: '500px',
        background: 'rgba(255,255,255,0.06)',
        borderRadius: '50%',
        filter: 'blur(60px)'
      }} />
      <div style={{
        position: 'absolute',
        top: '40%',
        left: '10%',
        width: '200px',
        height: '200px',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '50%',
        filter: 'blur(40px)'
      }} />

      {/* Main Card */}
      <div style={{
        maxWidth: '480px',
        width: '100%',
        background: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        padding: '48px',
        boxShadow: '0 25px 80px rgba(0,0,0,0.25), 0 0 0 1px rgba(255,255,255,0.2)',
        position: 'relative',
        zIndex: 10
      }}>
        {/* Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            boxShadow: '0 10px 30px rgba(102, 126, 234, 0.4)'
          }}>
            <School size={40} color="white" />
          </div>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '12px'
          }}>
            <Sparkles size={18} color="#764ba2" />
            <span style={{
              fontSize: '13px',
              color: '#764ba2',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '1.5px'
            }}>
              Smart Campus
            </span>
          </div>
          
          <h1 style={{
            fontSize: '28px',
            fontWeight: '800',
            color: '#1e293b',
            margin: '0 0 12px 0',
            letterSpacing: '-0.5px'
          }}>
            Operations Hub
          </h1>
          <p style={{
            fontSize: '15px',
            color: '#64748b',
            margin: 0,
            lineHeight: '1.5'
          }}>
            Manage bookings, resources, and incidents in one place
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
            border: '1px solid #f87171',
            borderRadius: '12px',
            padding: '14px 16px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: '#dc2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ color: 'white', fontSize: '12px', fontWeight: 'bold' }}>!</span>
            </div>
            <span style={{ fontSize: '14px', color: '#dc2626', fontWeight: 500 }}>
              Login failed. Please try again.
            </span>
          </div>
        )}

        {/* Features List */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px',
          marginBottom: '32px'
        }}>
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px',
                background: 'rgba(102, 126, 234, 0.05)',
                borderRadius: '10px',
                border: '1px solid rgba(102, 126, 234, 0.1)'
              }}>
                <CheckCircle2 size={16} color="#667eea" />
                <span style={{
                  fontSize: '13px',
                  color: '#475569',
                  fontWeight: 500
                }}>
                  {feature.text}
                </span>
              </div>
            );
          })}
        </div>

        {/* Google Sign In Button */}
        <button
          onClick={handleGoogleLogin}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            padding: '16px 24px',
            background: 'white',
            border: '2px solid #e2e8f0',
            borderRadius: '14px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
            marginBottom: '24px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#667eea';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.05)';
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span style={{
            fontSize: '15px',
            fontWeight: '600',
            color: '#1e293b'
          }}>
            Continue with Google
          </span>
          <ArrowRight size={18} color="#64748b" />
        </button>

        {/* Security Note */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          marginBottom: '20px'
        }}>
          <Lock size={14} color="#22c55e" />
          <span style={{
            fontSize: '13px',
            color: '#22c55e',
            fontWeight: 500
          }}>
            Secure SSO Authentication
          </span>
        </div>

        {/* Demo Login Section */}
        <div style={{
          marginTop: '28px',
          paddingTop: '24px',
          borderTop: '1px dashed #e2e8f0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <Code size={14} color="#94a3b8" />
            <span style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              Development Mode
            </span>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px'
          }}>
            <button
              onClick={() => handleDemoLogin('ADMIN')}
              style={{
                padding: '12px 8px',
                background: 'linear-gradient(135deg, rgba(118, 75, 162, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
                border: '2px solid rgba(118, 75, 162, 0.3)',
                borderRadius: '10px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(118, 75, 162, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)';
                e.currentTarget.style.transform = 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(118, 75, 162, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <Shield size={20} color="#764ba2" style={{ margin: '0 auto 6px' }} />
              <span style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#764ba2',
                display: 'block'
              }}>Login as</span>
              <span style={{
                fontSize: '11px',
                color: '#64748b'
              }}>Admin</span>
            </button>
            
            <button
              onClick={() => handleDemoLogin('USER')}
              style={{
                padding: '12px 8px',
                background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(22, 163, 74, 0.1) 100%)',
                border: '2px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '10px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(22, 163, 74, 0.2) 100%)';
                e.currentTarget.style.transform = 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(22, 163, 74, 0.1) 100%)';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <User size={20} color="#22c55e" style={{ margin: '0 auto 6px' }} />
              <span style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#22c55e',
                display: 'block'
              }}>Login as</span>
              <span style={{
                fontSize: '11px',
                color: '#64748b'
              }}>User</span>
            </button>
            
            <button
              onClick={() => handleDemoLogin('TECHNICIAN')}
              style={{
                padding: '12px 8px',
                background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(8, 145, 178, 0.1) 100%)',
                border: '2px solid rgba(6, 182, 212, 0.3)',
                borderRadius: '10px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(6, 182, 212, 0.2) 0%, rgba(8, 145, 178, 0.2) 100%)';
                e.currentTarget.style.transform = 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(8, 145, 178, 0.1) 100%)';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <Briefcase size={20} color="#06b6d4" style={{ margin: '0 auto 6px' }} />
              <span style={{
                fontSize: '12px',
                fontWeight: '600',
                color: '#06b6d4',
                display: 'block'
              }}>Login as</span>
              <span style={{
                fontSize: '11px',
                color: '#64748b'
              }}>Technician</span>
            </button>
          </div>
        </div>

        {/* Terms */}
        <p style={{
          fontSize: '12px',
          color: '#94a3b8',
          textAlign: 'center',
          margin: '24px 0 0 0',
          lineHeight: '1.6'
        }}>
          By signing in, you agree to our{' '}
          <a href="#" style={{ color: '#667eea', textDecoration: 'none', fontWeight: 500 }}>Terms of Service</a>
          {' '}and{' '}
          <a href="#" style={{ color: '#667eea', textDecoration: 'none', fontWeight: 500 }}>Privacy Policy</a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
