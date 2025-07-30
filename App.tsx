import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/pages/HomePage';
import { FoundersPage } from './components/pages/FoundersPage';
import { InvestorsPage } from './components/pages/InvestorsPage';
import AuthPage from './components/pages/AuthPage';
import { SuperAdminLoginPage } from './components/pages/SuperAdminLoginPage';
import { FounderDashboard } from './components/pages/dashboards/FounderDashboard';
import { InvestorDashboard } from './components/pages/dashboards/InvestorDashboard';
import { AdminDashboard } from './components/pages/dashboards/AdminDashboard';
import { SuperAdminDashboard } from './components/pages/dashboards/SuperAdminDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';

const AppContent = () => {
  const location = useLocation();

  // Hide header/footer on dashboard pages only
  const hideHeaderFooter = location.pathname.includes('dashboard');

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {!hideHeaderFooter && <Header />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/founders" element={<FoundersPage />} />
          <Route path="/investors" element={<InvestorsPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/super-admin-login" element={<SuperAdminLoginPage />} />

          {/* Dashboards */}
          <Route
            path="/founder-dashboard"
            element={
              <ProtectedRoute roles={['Founder']}>
                <FounderDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/investor-dashboard"
            element={
              <ProtectedRoute roles={['Investor', 'Knowledge Investor', 'Finance Investor']}>
                <InvestorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute roles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin-dashboard"
            element={
              <ProtectedRoute roles={['SuperAdmin']}>
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hideHeaderFooter && <Footer />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
