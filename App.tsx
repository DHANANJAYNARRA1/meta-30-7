import React from 'react';
import { HashRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import Footer from './components/Footer';
import { HomePage } from './components/pages/HomePage';
import { FoundersPage } from './components/pages/FoundersPage';
import { InvestorsPage } from './components/pages/InvestorsPage';
import AuthPage from './components/pages/AuthPage';
import { SuperAdminLoginPage } from './components/pages/SuperAdminLoginPage';
import { FounderDashboard } from './components/pages/dashboards/FounderDashboard.tsx';
import { InvestorDashboard } from './components/pages/dashboards/InvestorDashboard.tsx';
import { KnowledgeInvestorDashboard } from './components/pages/dashboards/KnowledgeInvestorDashboard.tsx';
import { FinanceInvestorDashboard } from './components/pages/dashboards/FinanceInvestorDashboard.tsx';
import MentorDashboard from './components/pages/dashboards/MentorDashboard.tsx';
import { OrganizationDashboard } from './components/pages/dashboards/OrganizationDashboard.tsx';
import { AdminDashboard } from './components/pages/dashboards/AdminDashboard.tsx';
import { SuperAdminDashboard } from './components/pages/dashboards/SuperAdminDashboard.tsx';
import SettingsPage from './components/pages/SettingsPage';
import MeetingJoinPage from './components/MeetingJoinPage';
import MeetingRoom from './components/MeetingRoom';
import MeetingNotifications from './components/MeetingNotifications';
import EmailInviteChecker from './components/EmailInviteChecker';

import { ProtectedRoute } from './components/ProtectedRoute';

const AppContent = () => {
  const location = useLocation();

  // Only hide header/footer on dashboard pages, show on all other pages including auth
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
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/meeting/:roomId" element={<MeetingJoinPage />} />
          <Route path="/meeting-room/:meetingId" element={<MeetingRoom />} />
          <Route path="/check-invites" element={
            <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12">
              <EmailInviteChecker />
            </div>
          } />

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
              <ProtectedRoute roles={['Investor']}>
                <InvestorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/knowledge-investor-dashboard"
            element={
              <ProtectedRoute roles={['Knowledge Investor']}>
                <KnowledgeInvestorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance-investor-dashboard"
            element={
              <ProtectedRoute roles={['Finance Investor']}>
                <FinanceInvestorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentor-dashboard"
            element={
              <ProtectedRoute roles={['Mentor']}>
                <MentorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organization-dashboard"
            element={
              <ProtectedRoute roles={['Organization']}>
                <OrganizationDashboard />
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
      <MeetingNotifications />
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
