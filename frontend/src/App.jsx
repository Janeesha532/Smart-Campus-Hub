import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/auth/ProtectedRoute';
import SimpleNavbar from './components/layout/SimpleNavbar';

// Public pages
import LoginPage from './pages/LoginPage';
import AuthCallbackPage from './pages/AuthCallbackPage';
import UnauthorizedPage from './pages/UnauthorizedPage';

// Protected pages (any authenticated user)
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import Resources from './pages/Resources';
import ResourceForm from './pages/ResourceForm';
import Bookings from './pages/Bookings';
import BookingRequestPage from './pages/BookingRequestPage';
import MyBookingsPage from './pages/MyBookingsPage';
import Tickets from './pages/Tickets';
import TicketFormPage from './pages/TicketFormPage';
import MyTicketsPage from './pages/MyTicketsPage';
import TicketDetailPage from './pages/TicketDetailPage';
import Home from './pages/Home';

// Admin pages
import AdminUsersPage from './pages/AdminUsersPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminBookingsPage from './pages/AdminBookingsPage';
import AdminTicketsPage from './pages/AdminTicketsPage';
import AdminResourcesPage from './pages/AdminResourcesPage';
import AssetAccountingDashboard from './pages/AssetAccountingDashboard';
import AssignedTicketsPage from './pages/AssignedTicketsPage';

/**
 * App Component
 * Main router configuration for the application.
 */
const App = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <SimpleNavbar />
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
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/resources"
              element={
                <ProtectedRoute>
                  <Resources />
                </ProtectedRoute>
              }
            />
            <Route
              path="/resources/new"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <ResourceForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/resources/:id/edit"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <ResourceForm />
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
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/accounting"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AssetAccountingDashboard />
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
  );
};

export default App;
