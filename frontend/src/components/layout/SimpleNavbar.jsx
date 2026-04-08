import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Simple, user-friendly top navigation bar.
 * Keeps only the essential links + a compact user menu.
 */
const SimpleNavbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN';
  const isTechnician = user?.role === 'TECHNICIAN';

  const links = useMemo(() => {
    const base = [
      { to: '/dashboard', label: 'Dashboard' },
      { to: '/resources', label: 'Resources' },
      { to: '/bookings/my', label: 'Bookings' },
      { to: '/tickets/my', label: 'Tickets' },
      { to: '/notifications', label: 'Notifications' },
    ];

    if (isTechnician) base.splice(4, 0, { to: '/tickets/assigned', label: 'Assigned' });
    if (isAdmin) base.push({ to: '/admin/dashboard', label: 'Admin' });

    return base;
  }, [isAdmin, isTechnician]);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate('/login');
  };

  if (!isAuthenticated) return null;

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(255,255,255,0.78)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(15, 23, 42, 0.08)',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <Link
          to="/dashboard"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            textDecoration: 'none',
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(102,126,234,0.25)',
              color: 'white',
              fontWeight: 800,
            }}
          >
            SC
          </div>
          <div style={{ fontWeight: 800, color: '#0f172a' }}>Smart Campus Hub</div>
        </Link>

        <div style={{ flex: 1 }} />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
          }}
        >
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              style={{
                textDecoration: 'none',
                color: '#334155',
                fontSize: 13,
                fontWeight: 650,
                padding: '8px 12px',
                borderRadius: 12,
                border: '1px solid rgba(15, 23, 42, 0.06)',
                background: 'rgba(255,255,255,0.6)',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(2, 6, 23, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              borderRadius: 14,
              border: '1px solid rgba(15, 23, 42, 0.08)',
              background: 'rgba(255,255,255,0.65)',
              padding: '8px 10px',
              cursor: 'pointer',
            }}
            aria-haspopup="menu"
            aria-expanded={open}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 800,
                fontSize: 12,
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              <div style={{ fontSize: 12, color: '#0f172a', fontWeight: 800, lineHeight: 1.1 }}>
                {user?.name || 'User'}
              </div>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 650, lineHeight: 1.1 }}>
                {user?.role || 'USER'}
              </div>
            </div>
          </button>

          {open && (
            <div
              role="menu"
              style={{
                position: 'absolute',
                right: 0,
                top: 'calc(100% + 10px)',
                width: 240,
                background: 'rgba(255,255,255,0.92)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(15, 23, 42, 0.08)',
                borderRadius: 16,
                boxShadow: '0 20px 60px rgba(2, 6, 23, 0.18)',
                overflow: 'hidden',
              }}
            >
              <Link
                to="/profile"
                onClick={() => setOpen(false)}
                style={{
                  display: 'block',
                  padding: '12px 14px',
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#0f172a',
                  textDecoration: 'none',
                  borderBottom: '1px solid rgba(15, 23, 42, 0.06)',
                }}
              >
                Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  display: 'block',
                  width: '100%',
                  padding: '12px 14px',
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: 'pointer',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  color: 'white',
                  border: 'none',
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default SimpleNavbar;

