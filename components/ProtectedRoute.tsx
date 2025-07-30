import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactElement;
  roles: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const location = useLocation();
  let userInfo;

  try {
    const storedUserInfo = localStorage.getItem('userInfo');
    userInfo = storedUserInfo ? JSON.parse(storedUserInfo) : null;
  } catch (error) {
    userInfo = null;
    localStorage.removeItem('userInfo');
  }

  if (!userInfo || !userInfo.token) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(userInfo.userType)) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return children;
};
