import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Navbar from './components/layout/Navbar';

// Public pages
import LoginPage from './pages/LoginPage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import UnauthorizedPage from './pages/UnauthorizedPage';

// Protected pages (any authenticated user)
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';

// Admin pages
import AdminUsersPage from './pages/AdminUsersPage';

// Placeholder components for routes from other modules
const DashboardPage = () => (
  <div className="min-h-screen bg-gray-50 p-8">
    <h1 className="text-2xl font-bold">Dashboard</h1>
    <p>Welcome to Smart Campus Operations Hub</p>
  </div>
);

const ResourceCataloguePage = () => (
  <div className="min-h-screen bg-gray-50 p-8">
    <h1 className="text-2xl font-bold">Resource Catalogue</h1>
  </div>
);

const AdminResourcesPage = () => (
  <div className="min-h-screen bg-gray-50 p-8">
    <h1 className="text-2xl font-bold">Manage Resources</h1>
  </div>
);

const AdminDashboardPage = () => (
  <div className="min-h-screen bg-gray-50 p-8">
    <h1 className="text-2xl font-bold">Admin Dashboard</h1>
  </div>
);

// Placeholders for other team members' modules
const BookingRequestPage = () => <div className="p-8"><h1>Booking Request</h1></div>;
const MyBookingsPage = () => <div className="p-8"><h1>My Bookings</h1></div>;
const AdminBookingsPage = () => <div className="p-8"><h1>Admin Bookings</h1></div>;
const TicketFormPage = () => <div className="p-8"><h1>Ticket Form</h1></div>;
const MyTicketsPage = () => <div className="p-8"><h1>My Tickets</h1></div>;
const TicketDetailPage = () => <div className="p-8"><h1>Ticket Detail</h1></div>;
const AdminTicketsPage = () => <div className="p-8"><h1>Admin Tickets</h1></div>;
const AssignedTicketsPage = () => <div className="p-8"><h1>Assigned Tickets</h1></div>;

/**
 * App Component
 * Main router configuration for the application.
 */
const App = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Protected routes - any authenticated user */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/resources"
              element={
                <ProtectedRoute>
                  <ResourceCataloguePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/new"
              element={
                <ProtectedRoute>
                  <BookingRequestPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bookings/my"
              element={
                <ProtectedRoute>
                  <MyBookingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tickets/new"
              element={
                <ProtectedRoute>
                  <TicketFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tickets/my"
              element={
                <ProtectedRoute>
                  <MyTicketsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tickets/:id"
              element={
                <ProtectedRoute>
                  <TicketDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin only routes */}
            <Route
              path="/admin/resources"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminResourcesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/bookings"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminBookingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tickets"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminTicketsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Technician routes */}
            <Route
              path="/tickets/assigned"
              element={
                <ProtectedRoute roles={['ADMIN', 'TECHNICIAN']}>
                  <AssignedTicketsPage />
                </ProtectedRoute>
              }
            />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
