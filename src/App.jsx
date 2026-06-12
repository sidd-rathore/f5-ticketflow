import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Note: You will need to create these page files in your /pages folder next!
import LoginPage from './pages/Login';
import ClientDashboard from './pages/ClientDashboard';
import EngineerDashboard from './pages/EngineerDashboard';
import TicketDetail from './pages/TicketDetail';

// A helper component to redirect users to the correct dashboard upon login
function RouteDispatcher() {
  const { currentUser } = useAuth();
  
  if (!currentUser) return <Navigate to="/login" replace />;
  
  if (currentUser.role === 'Client') return <Navigate to="/client-portal" replace />;
  return <Navigate to="/support-dashboard" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Root Redirector */}
          <Route path="/" element={<RouteDispatcher />} />

          {/* Protected Client Routes */}
          <Route 
            path="/client-portal" 
            element={
              <ProtectedRoute allowedRoles={['Client']}>
                <ClientDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Protected Engineer/Admin Routes */}
          <Route 
            path="/support-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['Junior', 'Senior','Admin', 'admin']}>
                <EngineerDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Ticket Detail Route (Accessible by all logged-in users) */}
          <Route 
            path="/ticket/:id" 
            element={
              <ProtectedRoute allowedRoles={['Client', 'Junior', 'Senior', 'Admin', 'admin']}>
                <TicketDetail />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}