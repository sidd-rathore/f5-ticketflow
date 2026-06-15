import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext'; // Keep useAuth for the RouteDispatcher!
import ProtectedRoute from './components/ProtectedRoute';
import Register from './pages/Register';


import LoginPage from './pages/Login';
import ClientDashboard from './pages/ClientDashboard';
import EngineerDashboard from './pages/EngineerDashboard';
import TicketDetail from './pages/TicketDetail';

function RouteDispatcher() {
  const { currentUser } = useAuth();
  
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === 'Client') return <Navigate to="/client-portal" replace />;
  return <Navigate to="/support-dashboard" replace />;
}

export default function App() {
  return (
    // Removed AuthProvider from here since it is now in main.jsx
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RouteDispatcher />} />
        
        <Route path="/client-portal" element={
          <ProtectedRoute allowedRoles={['Client']}>
            <ClientDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/support-dashboard" element={
          <ProtectedRoute allowedRoles={['Junior', 'Senior', 'Admin', 'admin']}>
            <EngineerDashboard />
          </ProtectedRoute>
        } />

        <Route path="/ticket/:id" element={
          <ProtectedRoute allowedRoles={['Client', 'Junior', 'Senior', 'Admin', 'admin']}>
            <TicketDetail />
          </ProtectedRoute>
        } />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  );
}