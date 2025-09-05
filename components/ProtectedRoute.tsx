import React from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  roles?: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles = [] }) => {
  const userInfo = localStorage.getItem('userInfo');
  
  if (!userInfo) {
    return <Navigate to="/auth" replace />;
  }

  try {
    const parsed = JSON.parse(userInfo);
    const user = parsed?.user || parsed;
    
    if (!user) {
      return <Navigate to="/auth" replace />;
    }

    // Check if user has required role
    if (roles.length > 0 && !roles.includes(user.userType)) {
      return <Navigate to="/" replace />;
    }

    return <>{children}</>;
  } catch (error) {
    localStorage.removeItem('userInfo');
    return <Navigate to="/auth" replace />;
  }
};