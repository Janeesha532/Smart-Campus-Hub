import React from 'react';
import authService from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = () => {
    authService.login();
  };

  const handleDevLogin = async (role) => {
    try {
      const data = await authService.devLogin(role);
      login(data.token, {
        id: data.userId,
        name: data.name,
        email: data.email,
        role: data.role
      });
      navigate('/');
    } catch (error) {
      console.error('Dev login failed', error);
      alert('Dev login failed. Check backend logs.');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      backgroundColor: '#f5f5f5'
    }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%', textAlign: 'center' }}>
        <h1 style={{ marginBottom: '10px' }}>Smart Campus Hub</h1>
        <p style={{ color: '#666', marginBottom: '30px' }}>
          Sign in to access facility booking and incident management
        </p>
        
        <button 
          onClick={handleLogin}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            padding: '12px 20px',
            backgroundColor: '#fff',
            border: '1px solid #ddd',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}
        >
          <img 
            src="https://www.google.com/favicon.ico" 
            alt="Google" 
            style={{ width: '20px', height: '20px', marginRight: '10px' }}
          />
          Sign in with Google
        </button>

        <div style={{ marginTop: '16px', display: 'grid', gap: '8px' }}>
          <button onClick={() => handleDevLogin('USER')}>Dev Login as USER</button>
          <button onClick={() => handleDevLogin('TECHNICIAN')}>Dev Login as TECHNICIAN</button>
          <button onClick={() => handleDevLogin('ADMIN')}>Dev Login as ADMIN</button>
        </div>
        
        <p style={{ fontSize: '12px', color: '#999', marginTop: '20px' }}>
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
};

export default Login;
