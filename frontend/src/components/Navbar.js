import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <a href="/" className="navbar-brand">Smart Campus Hub</a>
        
        {isAuthenticated ? (
          <div className="navbar-links">
            <a href="/resources">Resources</a>
            <a href="/bookings/my">Bookings</a>
            <a href="/tickets/my">Tickets</a>
            
            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '18px'
                }}
              >
                🔔
              </button>
            </div>
            
            {user?.role === 'ADMIN' && (
              <a href="/admin/dashboard">Admin</a>
            )}
            
            <a href="/profile">Profile</a>
            
            <button 
              onClick={logout}
              style={{
                background: 'none',
                border: '1px solid white',
                color: 'white',
                padding: '5px 10px',
                cursor: 'pointer',
                borderRadius: '4px'
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="navbar-links">
            <a href="/login">Login</a>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
