import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export const ProtectedRoute = ({ children, roles }) => {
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
    // Redirect to appropriate dashboard based on user type
    let dashboardPath = '/';
    switch (userInfo.userType) {
      case 'Founder':
        dashboardPath = '/founder-dashboard';
        break;
      case 'Investor':
      case 'Knowledge Investor':
      case 'Finance Investor':
        dashboardPath = '/investor-dashboard';
        break;
      case 'Admin':
        dashboardPath = '/admin-dashboard';
        break;
      case 'SuperAdmin':
        dashboardPath = '/superadmin-dashboard';
        break;
      case 'Mentor':
        dashboardPath = '/mentor-dashboard';
        break;
      case 'Organization':
        dashboardPath = '/organization-dashboard';
        break;
      default:
        dashboardPath = '/';
    }
    return <Navigate to={dashboardPath} state={{ from: location }} replace />;
  }

  return children;
};