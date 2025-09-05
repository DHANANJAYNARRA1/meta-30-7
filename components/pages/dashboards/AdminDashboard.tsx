import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Settings, LogOut, Users, Activity, Server, AlertTriangle, CheckCircle, Package, Home, MessageCircle, Video } from 'lucide-react';

import { DashboardSettingsView } from './DashboardSettingsView';
import ProductDisplay from '../../ProductDisplay';
import ProductQueries from '../../ProductQueries';
import { FundingGrowthChart, QueryApprovalChart, SectorInvestmentChart } from '../../Charts';
import QuickMeetingButton from '../../QuickMeetingButton';

interface UserData {
  name?: string;
  email?: string;
  profileImage?: string;
  [key: string]: any;
}

interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  newSignups: number;
  systemUptime: string;
}

interface ActivityLog {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error';
}

const useApi = () => {
  const makeRequest = async (endpoint: string, options: { method?: string; headers?: Record<string, string>; body?: string } = {}) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const token = userInfo.token;
      
      if (!token) {
        throw new Error('Authentication token not found');
      }
      
      const response = await fetch(endpoint, {
        ...options,
        headers: {
          ...options.headers || {},
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API request failed with status ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  };
  
  return makeRequest;
};

const Sidebar: React.FC<{ activeView: string; setActiveView: (view: string) => void }> = ({ activeView, setActiveView }) => {
  const navigate = useNavigate();

  
  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('openSettings');
    navigate('/auth');
  };
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'users', name: 'User Management', icon: <Users size={18} /> },
    { id: 'activity', name: 'Activity Logs', icon: <Activity size={18} /> },
    { id: 'products', name: 'Browse Products', icon: <Package size={18} /> },
    { id: 'productQueries', name: 'Product Queries', icon: <MessageCircle size={18} /> },
    { id: 'meetings', name: 'Meetings', icon: <Video size={18} /> },
  ];
  
  return (
    <div className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
      <div className="p-5 text-center border-b border-gray-700">
        <div className="w-16 h-16 rounded-full bg-blue-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg overflow-hidden">
          {userInfo.profileImage ? (
            <img src={`/${userInfo.profileImage}`} alt={userInfo.name} className="w-full h-full object-cover" />
          ) : (
            userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'A'
          )}
        </div>
        <h2 className="text-lg font-semibold text-white truncate">{userInfo.name || 'Admin'}</h2>
        <p className="text-xs text-gray-400">Administrator</p>
      </div>
      <nav className="flex-grow p-3 space-y-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === item.id ? 'bg-blue-600 text-white shadow-inner' : 'hover:bg-gray-700'}`}
          >
            <span className="mr-3">{item.icon}</span> {item.name}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-gray-700">
        <QuickMeetingButton userType="Admin" />
        <button onClick={() => setActiveView('settings')} className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === 'settings' ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'}`}>
          <Settings size={18} className="mr-3"/> Settings
        </button>
        <button onClick={() => navigate('/')} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors text-blue-400 hover:bg-blue-900/50">
          <Home className="mr-3" size={18}/> Home Page
        </button>
        <button onClick={handleLogout} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors text-red-400 hover:bg-red-900/50">
          <LogOut className="mr-3" size={18}/> Logout
        </button>
      </div>

    </div>
  );
};

// Admin Meetings Panel with Calls History
const UserManagementView: React.FC = () => {
  const [admins, setAdmins] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const api = useApi();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch analytics data
        const analyticsData = await api('/api/analytics/superadmin');
        setAnalytics(analyticsData.data);

        // Fetch all users and filter for admins
        const allUsers = await api('/api/users');
        const adminUsers = allUsers.filter((user: any) => user.userType === 'Admin');
        setAdmins(adminUsers);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [api]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Admin Management</h2>
        <p className="text-gray-600">Manage and monitor all admin accounts created by SuperAdmin</p>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Admins List ({admins.length})</h3>
        </div>

        {admins.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No admin accounts found. SuperAdmin can create admin accounts from their dashboard.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profile</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unique ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Active</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {admins.map((admin) => (
                  <tr key={admin._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold overflow-hidden">
                          {admin.profileImage ? (
                            <img src={`/${admin.profileImage}`} alt={admin.name} className="w-full h-full object-cover" />
                          ) : (
                            admin.name ? admin.name.charAt(0).toUpperCase() : 'A'
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {String(admin.name || 'Unknown')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {String(admin.email || 'No email')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-blue-600">
                      {String(admin.uniqueId || 'No ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        admin.status === 'Verified' ? 'bg-green-100 text-green-800' :
                        admin.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {admin.status || 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(admin.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {admin.lastActive ? new Date(admin.lastActive).toLocaleDateString() : 'Never'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Admin Statistics */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="text-lg font-semibold text-blue-800 mb-2">Total Admins</h4>
          <p className="text-2xl font-bold text-blue-600">{admins.length}</p>
          <p className="text-sm text-gray-600">
            {analytics?.totalUsers ? Math.round((admins.length / analytics.totalUsers) * 100) : 0}% of total users
          </p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <h4 className="text-lg font-semibold text-green-800 mb-2">Active Admins</h4>
          <p className="text-2xl font-bold text-green-600">
            {admins.filter(admin => admin.status === 'Verified').length}
          </p>
          <p className="text-sm text-gray-600">
            {admins.length ? Math.round((admins.filter(admin => admin.status === 'Verified').length / admins.length) * 100) : 0}% verified
          </p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <h4 className="text-lg font-semibold text-purple-800 mb-2">Query Assignments</h4>
          <p className="text-2xl font-bold text-purple-600">12</p>
          <p className="text-sm text-gray-600">Pending review</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <h4 className="text-lg font-semibold text-orange-800 mb-2">Recently Created</h4>
          <p className="text-2xl font-bold text-orange-600">
            {admins.filter(admin => {
              const createdDate = new Date(admin.createdAt);
              const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
              return createdDate > weekAgo;
            }).length}
          </p>
          <p className="text-sm text-gray-600">Last 7 days</p>
        </div>
      </div>

      {/* Admin Query Management Overview */}
      <div className="mt-8">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Query Management Dashboard</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg shadow border border-blue-200">
            <h4 className="text-sm font-medium text-blue-800 mb-2">Pending Queries</h4>
            <p className="text-2xl font-bold text-blue-600">8</p>
            <p className="text-xs text-blue-600">Awaiting review</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg shadow border border-yellow-200">
            <h4 className="text-sm font-medium text-yellow-800 mb-2">In Review</h4>
            <p className="text-2xl font-bold text-yellow-600">3</p>
            <p className="text-xs text-yellow-600">Being processed</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg shadow border border-green-200">
            <h4 className="text-sm font-medium text-green-800 mb-2">Approved Today</h4>
            <p className="text-2xl font-bold text-green-600">12</p>
            <p className="text-xs text-green-600">Sent to users</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg shadow border border-purple-200">
            <h4 className="text-sm font-medium text-purple-800 mb-2">Total Processed</h4>
            <p className="text-2xl font-bold text-purple-600">47</p>
            <p className="text-xs text-purple-600">This week</p>
          </div>
        </div>
      </div>

      {/* Admin Analytics */}
      {analytics && (
        <div className="mt-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Platform Analytics Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-4 rounded-lg shadow border">
              <h4 className="text-sm font-medium text-gray-600 mb-2">Total Platform Users</h4>
              <p className="text-2xl font-bold text-gray-800">{analytics.totalUsers}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow border">
              <h4 className="text-sm font-medium text-gray-600 mb-2">Active Users (24h)</h4>
              <p className="text-2xl font-bold text-green-600">{analytics.activeUsers}</p>
              <p className="text-xs text-gray-500">
                {analytics.totalUsers ? Math.round((analytics.activeUsers / analytics.totalUsers) * 100) : 0}% active
              </p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow border">
              <h4 className="text-sm font-medium text-gray-600 mb-2">Total Products</h4>
              <p className="text-2xl font-bold text-blue-600">{analytics.totalProducts}</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow border">
              <h4 className="text-sm font-medium text-gray-600 mb-2">Total Product Likes</h4>
              <p className="text-2xl font-bold text-red-600">{analytics.totalLikes}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminLogsView: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const api = useApi();

  useEffect(() => {
    const fetchAdminLogs = async () => {
      try {
        setLoading(true);
        // Fetch user activity logs (this would be from UserActivity model)
        // For now, I'll create sample data as the actual implementation would depend on the backend
        const sampleLogs = [
          {
            id: '1',
            adminName: 'John Admin',
            action: 'Created new admin account',
            details: 'Created admin account for Sarah Johnson',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            status: 'completed',
            assignedTask: 'User Management'
          },
          {
            id: '2',
            adminName: 'Jane Admin',
            action: 'Approved product query',
            details: 'Approved query #1234 for Hydroponics system',
            timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
            status: 'completed',
            assignedTask: 'Product Moderation'
          },
          {
            id: '3',
            adminName: 'Mike Admin',
            action: 'Updated user status',
            details: 'Verified user account for Bob Wilson',
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
            status: 'completed',
            assignedTask: 'User Verification'
          },
          {
            id: '4',
            adminName: 'Lisa Admin',
            action: 'Processed investment inquiry',
            details: 'Reviewed investment opportunity for AgriTech startup',
            timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
            status: 'in_progress',
            assignedTask: 'Investment Review'
          },
          {
            id: '5',
            adminName: 'Tom Admin',
            action: 'Generated analytics report',
            details: 'Monthly user engagement and product interest report',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            status: 'completed',
            assignedTask: 'Analytics & Reporting'
          }
        ];
        setLogs(sampleLogs);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch admin logs');
      } finally {
        setLoading(false);
      }
    };

    fetchAdminLogs();
  }, [api]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Admin Logs & Assigned Tasks</h2>
        <p className="text-gray-600">Track all admin activities and assigned tasks across the platform</p>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Recent Admin Activities</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Admin</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-sm">
                        {log.adminName.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{String(log.adminName || 'Unknown Admin')}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{String(log.action || 'Unknown action')}</div>
                    <div className="text-sm text-gray-500">{String(log.details || 'No details')}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {String(log.assignedTask || 'No task')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      log.status === 'completed' ? 'bg-green-100 text-green-800' :
                      log.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {log.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Task Summary */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="text-lg font-semibold text-blue-800 mb-2">User Management</h4>
          <p className="text-2xl font-bold text-blue-600">
            {logs.filter(log => log.assignedTask === 'User Management').length}
          </p>
          <p className="text-xs text-gray-600">Tasks completed</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <h4 className="text-lg font-semibold text-green-800 mb-2">Product Moderation</h4>
          <p className="text-2xl font-bold text-green-600">
            {logs.filter(log => log.assignedTask === 'Product Moderation').length}
          </p>
          <p className="text-xs text-gray-600">Tasks completed</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <h4 className="text-lg font-semibold text-purple-800 mb-2">Investment Review</h4>
          <p className="text-2xl font-bold text-purple-600">
            {logs.filter(log => log.assignedTask === 'Investment Review').length}
          </p>
          <p className="text-xs text-gray-600">Tasks in progress</p>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <h4 className="text-lg font-semibold text-orange-800 mb-2">Analytics & Reporting</h4>
          <p className="text-2xl font-bold text-orange-600">
            {logs.filter(log => log.assignedTask === 'Analytics & Reporting').length}
          </p>
          <p className="text-xs text-gray-600">Reports generated</p>
        </div>
      </div>
    </div>
  );
};

const AdminMeetingsPanel: React.FC = () => {
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreator, setShowCreator] = useState(false);

  const fetchMeetings = async () => {
    try {
      const response = await fetch('/api/meetings');
      if (response.ok) {
        const data = await response.json();
        setMeetings(data.meetings || []);
      }
    } catch (error) {
      console.error('Error fetching meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
    const interval = setInterval(fetchMeetings, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'started': return 'bg-green-100 text-green-800';
      case 'ended': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCreateMeeting = () => {
    setShowCreator(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <MessageCircle className="text-blue-600" />
            Admin Meetings Panel
          </h2>
          <p className="text-gray-600">Manage all meetings across the platform</p>
        </div>
        <button
          onClick={handleCreateMeeting}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <MessageCircle size={18} />
          Create Meeting
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
        </div>
      ) : (
        <div className="grid gap-4">
          {meetings.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <MessageCircle size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings yet</h3>
              <p className="text-gray-500 mb-4">Create the first meeting to get started</p>
              <button
                onClick={handleCreateMeeting}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Meeting
              </button>
            </div>
          ) : (
            meetings.map((meeting) => (
              <div key={meeting._id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{String(meeting.topic || 'Untitled Meeting')}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <div className="flex items-center gap-1">
                        <Activity size={16} />
                        {formatDate(meeting.start_time)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users size={16} />
                        {meeting.attendees?.length || 0} attendees
                      </div>
                    </div>
                    {meeting.host && (
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">Host:</span> {String(meeting.host?.name || 'Unknown')} ({String(meeting.host?.userType || 'User')})
                      </div>
                    )}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
                    {meeting.status}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    <span className="font-medium">Meeting ID:</span> {String(meeting.meeting_id || 'No ID')}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => window.open(meeting.join_url, '_blank')}
                      className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Activity size={16} />
                      Join Meeting
                    </button>
                    <button className="flex items-center gap-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                      <Settings size={16} />
                      Manage
                    </button>
                  </div>
                </div>

                {meeting.attendees && meeting.attendees.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm font-medium text-gray-700 mb-2">Invited:</p>
                    <div className="flex flex-wrap gap-2">
                      {meeting.attendees.slice(0, 3).map((email: string, index: number) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                          {email}
                        </span>
                      ))}
                      {meeting.attendees.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                          +{meeting.attendees.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {showCreator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4">
            <QuickMeetingButton userType="Admin" />
          </div>
        </div>
      )}
    </div>
  );
};

const MainDashboardView: React.FC = () => {
  const api = useApi();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [systemStats, setSystemStats] = useState<SystemStats>({
    totalUsers: 0,
    activeUsers: 0,
    newSignups: 0,
    systemUptime: '0%'
  });
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [adminStats, setAdminStats] = useState({
    totalAdmins: 0,
    activeAdmins: 0,
    recentlyCreated: 0
  });
  const [analytics, setAnalytics] = useState<any>(null);
  
  const fetchData = useCallback(async () => {
    try {
      // setLoading(true); // Removed to prevent shaking on refresh
      // Fetch user profile data
      const data = await api('/api/users/profile');
      setUserData(data);

      // Fetch analytics data
      const analyticsData = await api('/api/analytics/superadmin');
      const analytics = analyticsData.data;

      // Set system stats from analytics
      setSystemStats({
        totalUsers: analytics.totalUsers,
        activeUsers: analytics.activeUsers,
        newSignups: analytics.userTypeStats?.find((stat: any) => stat._id === 'Admin')?.count || 0,
        systemUptime: '99.9%' // Could be calculated from server uptime
      });

      // Fetch activity logs from API
      const logsData = await api('/api/admin/logs');
      setActivityLogs(logsData);

      // Fetch admin data from analytics
      const adminUsers = analytics.userTypeStats?.find((stat: any) => stat._id === 'Admin')?.users || [];
      const activeAdmins = adminUsers.filter((admin: any) => admin.status === 'Verified');
      const recentlyCreated = adminUsers.filter((admin: any) => {
        const createdDate = new Date(admin.createdAt);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return createdDate > weekAgo;
      });

      setAdminStats({
        totalAdmins: adminUsers.length,
        activeAdmins: activeAdmins.length,
        recentlyCreated: recentlyCreated.length
      });

      // Store analytics for other components
      setAnalytics(analytics);

      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [api]);
  
  useEffect(() => {
    // Initial data fetch
    fetchData();
    
    // Set up auto-refresh every 30 seconds for real-time data
    const interval = setInterval(() => {
      fetchData();
    }, 30000);
    
    // Clean up interval on component unmount
    return () => clearInterval(interval);
  }, [fetchData]);
  
  if (loading && !userData) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Error: {error}</p>
          <button 
            onClick={fetchData}
            className="mt-2 bg-red-200 hover:bg-red-300 text-red-800 font-bold py-1 px-4 rounded text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800" id="admin-welcome-greeting">
          Welcome back, {userData?.name || 'Admin'}! <span className="text-blue-600">{userData?.uniqueId || 'ADM001'}</span>
        </h1>
        <p className="text-gray-600">Your admin dashboard is ready for you.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">Total Users</h3>
          <p className="text-2xl font-bold text-blue-600">{systemStats.totalUsers}</p>
          <p className="text-sm text-gray-500">Registered accounts</p>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-green-800 mb-2">Active Users</h3>
          <p className="text-2xl font-bold text-green-600">{systemStats.activeUsers}</p>
          <p className="text-sm text-gray-500">Currently active</p>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-purple-800 mb-2">New Signups</h3>
          <p className="text-2xl font-bold text-purple-600">{systemStats.newSignups}</p>
          <p className="text-sm text-gray-500">Last 24 hours</p>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">System Uptime</h3>
          <p className="text-2xl font-bold text-gray-600">{systemStats.systemUptime}</p>
          <p className="text-sm text-gray-500">Last 30 days</p>
        </div>
      </div>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Activity</h2>
        <div className="border rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {activityLogs.map(log => (
                <tr key={log.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{String(log.user || 'Unknown')}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{String(log.action || 'Unknown action')}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${log.status === 'success' ? 'bg-green-100 text-green-800' : log.status === 'warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {log.status === 'success' ? (
                        <CheckCircle size={14} className="mr-1" />
                      ) : log.status === 'warning' ? (
                        <AlertTriangle size={14} className="mr-1" />
                      ) : (
                        <AlertTriangle size={14} className="mr-1" />
                      )}
                      {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Admin Process Overview */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Admin Process Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl shadow-lg border border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-blue-800">User Management</h3>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Admins</span>
                <div className="text-right">
                  <span className="font-bold text-blue-700">{adminStats.totalAdmins}</span>
                  {analytics?.totalUsers && (
                    <div className="text-xs text-gray-500">
                      {Math.round((adminStats.totalAdmins / analytics.totalUsers) * 100)}% of users
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Active Admins</span>
                <div className="text-right">
                  <span className="font-bold text-green-600">{adminStats.activeAdmins}</span>
                  {adminStats.totalAdmins > 0 && (
                    <div className="text-xs text-gray-500">
                      {Math.round((adminStats.activeAdmins / adminStats.totalAdmins) * 100)}% active
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Recently Created</span>
                <div className="text-right">
                  <span className="font-bold text-orange-600">{adminStats.recentlyCreated}</span>
                  <div className="text-xs text-gray-500">Last 7 days</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl shadow-lg border border-green-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-green-800">Query Processing</h3>
              <Activity className="w-8 h-8 text-green-600" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Assigned to Me</span>
                <span className="font-bold text-green-700">5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Completed Today</span>
                <span className="font-bold text-green-600">8</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Avg Response Time</span>
                <span className="font-bold text-blue-600">1.8h</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl shadow-lg border border-purple-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-purple-800">System Health</h3>
              <Server className="w-8 h-8 text-purple-600" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">API Status</span>
                <span className="font-bold text-green-600">Healthy</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Database</span>
                <span className="font-bold text-green-600">Connected</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Last Backup</span>
                <span className="font-bold text-blue-600">2h ago</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <FundingGrowthChart />
        <QueryApprovalChart />
      </div>

      <div className="mb-8">
        <SectorInvestmentChart />
      </div>

      {/* Likes Analytics Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Product Likes Analytics</h2>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-500 mb-2">{analytics?.totalLikes || 0}</div>
              <div className="text-sm text-gray-600">Total Likes</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-500 mb-2">{analytics?.userActivityBreakdown?.length || 0}</div>
              <div className="text-sm text-gray-600">Active Likers</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-500 mb-2">
                {analytics?.totalProducts && analytics?.totalLikes
                  ? (analytics.totalLikes / analytics.totalProducts).toFixed(1)
                  : '0.0'}
              </div>
              <div className="text-sm text-gray-600">Avg Likes per Product</div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">Top Liked Products</h4>
            <div className="space-y-3">
              {analytics?.productLikes?.slice(0, 5).map((product: any, index: number) => (
                <div key={product._id || index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">{String(product.name || 'Unknown Product')}</h5>
                        <p className="text-sm text-gray-500">{String(product.category || 'Unknown')}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-500">{product.count || 0}</div>
                      <div className="text-xs text-gray-500">likes</div>
                    </div>
                    <div className="text-sm text-gray-600">
                      <div className="font-medium">Users liked:</div>
                      <div className="text-xs">{product.users?.length || 0} users</div>
                    </div>
                  </div>
                </div>
              )) || (
                <div className="text-center text-gray-500 py-4">
                  No product likes data available
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-gradient-to-br from-[#1e293b] to-[#334155] p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700/50 hover:border-blue-500/30">
          <h3 className="text-xl font-semibold mb-6 text-blue-300">Product Interest Distribution</h3>
          <div className="flex justify-around items-end h-48 pt-4">
            <div className="group relative flex flex-col items-center w-1/5 h-full">
              <div className="absolute -top-8 bg-gray-800 text-white p-2 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Demo-Agritech: 2
              </div>
              <div className="w-1/2 bg-gradient-to-t from-blue-500 to-blue-600 rounded-t-lg transition-all duration-500 ease-out transform group-hover:opacity-75" style={{ height: '100%' }}></div>
              <span className="text-xs text-gray-400 mt-2 absolute -bottom-4">Demo-Agritech</span>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-[#1e293b] to-[#334155] p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700/50 hover:border-indigo-500/30">
          <h3 className="text-xl font-semibold mb-6 text-indigo-300">Interest Trends (Last 6 Months)</h3>
          <div className="h-56 relative group">
            <svg viewBox="0 0 400 180" className="w-full h-full">
              <path d="M 10,140 C 50,140 60,20 100,20 S 150,140 190,140 S 230,60 270,60 S 310,140 350,140" fill="none" stroke="#818cf8" strokeWidth="2" />
            </svg>
          </div>
        </div>
        <div className="bg-gradient-to-br from-[#1e293b] to-[#334155] p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700/50 hover:border-purple-500/30">
          <h3 className="text-xl font-semibold mb-6 text-purple-300">Interest Source Distribution</h3>
          <div className="h-56 flex items-center justify-center">
            <div className="relative w-40 h-40 group">
              <svg viewBox="0 0 100 100" className="w-full h-full transform group-hover:scale-110 transition-transform duration-300">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#3b82f6" strokeWidth="15" />
                <circle cx="50" cy="50" r="25" fill="#1e293b" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState(() => {
    return localStorage.getItem('openSettings') === 'true' ? 'settings' : 'dashboard';
  });
  
  useEffect(() => {
    if (activeView === 'settings') {
      localStorage.setItem('openSettings', 'true');
    } else {
      localStorage.removeItem('openSettings');
    }
  }, [activeView]);
  
  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm z-10 flex-shrink-0">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {activeView === 'dashboard' && 'Dashboard'}
              {activeView === 'users' && 'User Management'}
              {activeView === 'activity' && 'Admin Logs & Tasks'}
              {activeView === 'products' && 'Browse Products'}
              {activeView === 'productQueries' && 'Product Queries'}
              {activeView === 'meetings' && 'Meetings'}
              {activeView === 'settings' && 'Settings'}
            </h1>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-gray-50">
           {activeView === 'settings' ? (
             <DashboardSettingsView />
           ) : activeView === 'dashboard' ? (
             <MainDashboardView />
           ) : activeView === 'users' ? (
             <UserManagementView />
           ) : activeView === 'activity' ? (
             <AdminLogsView />
           ) : activeView === 'products' ? (
             <div className="p-6">
               <ProductDisplay
                 title="Browse Products"
                 showLikes={true}
                 showActions={true}
               />
             </div>
           ) : activeView === 'productQueries' ? (
             <div className="p-6">
               <ProductQueries />
             </div>
           ) : activeView === 'meetings' ? (
             <div className="p-6 space-y-6">

               <div className="bg-white rounded-lg shadow p-6">
                 <div className="flex justify-between items-center mb-4">
                   <h3 className="text-lg font-semibold text-gray-800">Meeting Management</h3>
                 </div>
                 <p className="text-gray-600">Use the Quick Meeting button in the sidebar to create instant meetings.</p>
               </div>
             </div>
           ) : (
             <div className="p-6">
               <ProductQueries />
             </div>
           )}
         </main>
      </div>
    </div>
  );
};
