import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // FIXED: Render a static error message instead of bouncing them to "/"
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 text-center">
        <h2 className="text-3xl font-bold text-red-600 mb-2">Access Denied</h2>
        <p className="text-slate-600 mb-4">
          Your current role (<strong>{currentUser.role}</strong>) does not have permission to view this dashboard.
        </p>
      </div>
    );
  }

  return children;
}