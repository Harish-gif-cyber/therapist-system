import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import Loader from '../components/common/Loader';

// Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Dashboard from '../pages/therapist/Dashboard';
import Clients from '../pages/therapist/Clients';
import Schedule from '../pages/therapist/Schedule';
import Notes from '../pages/therapist/Notes';
import Analytics from '../pages/therapist/Analytics';
import BookingPage from '../pages/client/BookingPage';
import ClientPortal from '../pages/client/ClientPortal';
import PaymentPage from '../pages/client/Payment';

// Protected layout for therapist dashboard
const ProtectedTherapistLayout = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen text="Verifying session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {children}
      </main>
    </div>
  );
};

export default function AppRoutes() {
  const { isAuthenticated, loading, user } = useAuth();

  return (
    <Routes>
      {/* Auth */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />}
      />

      {/* Protected Therapist Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedTherapistLayout>
            <Dashboard />
          </ProtectedTherapistLayout>
        }
      />
      <Route
        path="/clients"
        element={
          <ProtectedTherapistLayout>
            <Clients />
          </ProtectedTherapistLayout>
        }
      />
      <Route
        path="/schedule"
        element={
          <ProtectedTherapistLayout>
            <Schedule />
          </ProtectedTherapistLayout>
        }
      />
      <Route
        path="/notes"
        element={
          <ProtectedTherapistLayout>
            <Notes />
          </ProtectedTherapistLayout>
        }
      />
      <Route
        path="/analytics"
        element={
          <ProtectedTherapistLayout>
            <Analytics />
          </ProtectedTherapistLayout>
        }
      />

      {/* Client Portal Routes */}
      <Route path="/portal/:clientId" element={<ClientPortal />} />
      <Route path="/payment/confirmation" element={<PaymentPage />} />

      {/* Root redirect: if authenticated go to dashboard, else login */}
      <Route
        path="/"
        element={
          loading ? (
            <Loader fullScreen />
          ) : isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Public Branded Link Route (e.g. /:slug -> unfazed.in/dr-sharma) */}
      <Route path="/:slug" element={<BookingPage />} />

      {/* Catch-all fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
