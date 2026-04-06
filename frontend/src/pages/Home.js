import React from 'react';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="card">
        <h1>Welcome to Smart Campus Operations Hub</h1>
        <p>Hello, {user?.name || 'User'}!</p>
        <p>Your role: {user?.role}</p>
        
        <div style={{ marginTop: '30px' }}>
          <h2>Quick Links</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
            <a href="/resources" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h3>📚 Browse Resources</h3>
              <p>View and search for lecture halls, labs, and equipment</p>
            </a>
            
            <a href="/bookings/new" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h3>📅 Make a Booking</h3>
              <p>Book rooms and equipment for your events</p>
            </a>
            
            <a href="/tickets/new" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h3>🎫 Report an Issue</h3>
              <p>Submit maintenance or incident tickets</p>
            </a>
            
            <a href="/bookings" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h3>📋 My Bookings</h3>
              <p>View and manage your bookings</p>
            </a>
            
            <a href="/tickets" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h3>🔧 My Tickets</h3>
              <p>Track your incident tickets</p>
            </a>
            
            <a href="/notifications" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h3>🔔 Notifications</h3>
              <p>View your notifications</p>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
