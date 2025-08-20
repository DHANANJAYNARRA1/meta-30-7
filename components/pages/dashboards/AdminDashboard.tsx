import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Settings, LogOut, Users, Activity, Server, AlertTriangle, CheckCircle, Package, Home, MessageCircle } from 'lucide-react';
import { DashboardSettingsView } from './DashboardSettingsView';
import ProductDisplay from '../../ProductDisplay';
import ProductQueries from '../../ProductQueries';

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
    { id: 'system', name: 'System Status', icon: <Server size={18} /> },
    { id: 'products', name: 'Browse Products', icon: <Package size={18} /> },
    { id: 'productQueries', name: 'Product Queries', icon: <MessageCircle size={18} /> },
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
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch user profile data
      const data = await api('/api/users/profile');
      setUserData(data);
      
      // Fetch system stats from API
      const statsData = await api('/api/admin/stats');
      setSystemStats(statsData);
      
      // Fetch activity logs from API
      const logsData = await api('/api/admin/logs');
      setActivityLogs(logsData);
      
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
  
  if (loading) {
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
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{log.user}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.action}</td>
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
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">System Status</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">API Server</span>
                <span className="text-sm font-medium text-green-600">Operational</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-green-500 h-2.5 rounded-full" style={{ width: '98%' }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">98% performance</p>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Database</span>
                <span className="text-sm font-medium text-green-600">Operational</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-green-500 h-2.5 rounded-full" style={{ width: '95%' }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">95% performance</p>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Storage</span>
                <span className="text-sm font-medium text-yellow-600">Warning</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-yellow-500 h-2.5 rounded-full" style={{ width: '82%' }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">82% capacity used</p>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">CDN</span>
                <span className="text-sm font-medium text-green-600">Operational</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-green-500 h-2.5 rounded-full" style={{ width: '99%' }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">99% performance</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">User Distribution</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Founders</span>
                <span className="text-sm font-medium">45%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Investors</span>
                <span className="text-sm font-medium">30%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-green-500 h-2.5 rounded-full" style={{ width: '30%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Mentors</span>
                <span className="text-sm font-medium">15%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-purple-500 h-2.5 rounded-full" style={{ width: '15%' }}></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm font-medium">Others</span>
                <span className="text-sm font-medium">10%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-gray-500 h-2.5 rounded-full" style={{ width: '10%' }}></div>
              </div>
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
      <div className="sticky top-0 h-screen flex-shrink-0">
        <Sidebar activeView={activeView} setActiveView={setActiveView} />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm z-10 flex-shrink-0">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {activeView === 'dashboard' && 'Dashboard'}
              {activeView === 'users' && 'User Management'}
              {activeView === 'activity' && 'Activity Logs'}
              {activeView === 'system' && 'System Status'}
              {activeView === 'products' && 'Browse Products'}
              {activeView === 'productQueries' && 'Product Queries'}
              {activeView === 'settings' && 'Settings'}
            </h1>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-gray-50">
          {activeView === 'settings' ? (
            <DashboardSettingsView />
          ) : activeView === 'dashboard' ? (
            <MainDashboardView />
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
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center p-6 max-w-sm mx-auto">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{activeView.charAt(0).toUpperCase() + activeView.slice(1)} View</h3>
                <p className="text-gray-600">This feature is coming soon. We're working hard to bring you the best experience.</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};