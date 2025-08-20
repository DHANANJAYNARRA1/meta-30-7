import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Settings, LogOut, Users, TrendingUp, PieChart, Star, Package, Home } from 'lucide-react';
import { DashboardSettingsView } from './DashboardSettingsView';
import ProductDisplay from '../../ProductDisplay';

interface UserData {
  name?: string;
  email?: string;
  profileImage?: string;
  [key: string]: any;
}

interface StartupData {
  id: string;
  name: string;
  industry: string;
  stage: string;
  matchScore: number;
  logo?: string;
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
    { id: 'startups', name: 'Startups', icon: <Star size={18} /> },
    { id: 'portfolio', name: 'Portfolio', icon: <PieChart size={18} /> },
    { id: 'network', name: 'Network', icon: <Users size={18} /> },
    { id: 'market', name: 'Market Trends', icon: <TrendingUp size={18} /> },
    { id: 'products', name: 'Browse Products', icon: <Package size={18} /> },
  ];
  
  return (
    <div className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
      <div className="p-5 text-center border-b border-gray-700">
        <div className="w-16 h-16 rounded-full bg-blue-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg overflow-hidden">
          {userInfo.profileImage ? (
            <img src={`/${userInfo.profileImage}`} alt={userInfo.name} className="w-full h-full object-cover" />
          ) : (
            userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'I'
          )}
        </div>
        <h2 className="text-lg font-semibold text-white truncate">{userInfo.name || 'Investor'}</h2>
        <p className="text-xs text-gray-400">Investor #{userInfo.uniqueId || 'IV-001'}</p>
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
  const [startups, setStartups] = useState<StartupData[]>([
    {
      id: '1',
      name: 'EcoTech Solutions',
      industry: 'CleanTech',
      stage: 'Seed',
      matchScore: 92
    },
    {
      id: '2',
      name: 'MediHealth AI',
      industry: 'HealthTech',
      stage: 'Series A',
      matchScore: 87
    },
    {
      id: '3',
      name: 'FinEdge',
      industry: 'FinTech',
      stage: 'Pre-seed',
      matchScore: 78
    },
    {
      id: '4',
      name: 'RetailVerse',
      industry: 'E-commerce',
      stage: 'Seed',
      matchScore: 65
    }
  ]);
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api('/api/users/profile');
      setUserData(data);

      // Fetch startups data from API
      const startupsData = await api('/api/startups/matches');
      setStartups(startupsData.startups);

      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [api]);
  
  useEffect(() => {
    fetchData();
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
        <h1 className="text-2xl font-bold text-gray-800" id="investor-welcome-greeting">
          Welcome back, {userData?.name || 'Investor'}! <span className="text-blue-600">#{userData?.uniqueId || 'IV-001'}</span>
        </h1>
        <p className="text-gray-600">Your investor dashboard is ready for you.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">Portfolio Overview</h3>
          <p className="text-2xl font-bold text-blue-600">5</p>
          <p className="text-sm text-gray-500">Active investments</p>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-green-800 mb-2">Available for Investment</h3>
          <p className="text-2xl font-bold text-green-600">$250K</p>
          <p className="text-sm text-gray-500">Current allocation</p>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-purple-800 mb-2">Startup Matches</h3>
          <p className="text-2xl font-bold text-purple-600">{startups.length}</p>
          <p className="text-sm text-gray-500">New potential matches</p>
        </div>
      </div>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Startup Matches</h2>
        <div className="border rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Startup</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Industry</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stage</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Match Score</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {startups.map(startup => (
                <tr key={startup.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                        {startup.logo ? (
                          <img src={`/${startup.logo}`} alt={startup.name} className="h-10 w-10 rounded-full" />
                        ) : (
                          <span className="text-gray-500 font-medium">{startup.name.charAt(0)}</span>
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{startup.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{startup.industry}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{startup.stage}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2 max-w-[100px]">
                        <div 
                          className={`h-2.5 rounded-full ${startup.matchScore > 85 ? 'bg-green-500' : startup.matchScore > 70 ? 'bg-yellow-500' : 'bg-orange-500'}`} 
                          style={{ width: `${startup.matchScore}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{startup.matchScore}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">View</button>
                    <button className="text-green-600 hover:text-green-900">Connect</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Events</h3>
          <ul className="space-y-3">
            <li className="border-l-4 border-blue-500 pl-3 py-2">
              <p className="font-medium">Startup Pitch Night</p>
              <p className="text-sm text-gray-500">June 15, 2023 • Virtual</p>
            </li>
            <li className="border-l-4 border-green-500 pl-3 py-2">
              <p className="font-medium">Investor Roundtable</p>
              <p className="text-sm text-gray-500">June 22, 2023 • New York</p>
            </li>
            <li className="border-l-4 border-purple-500 pl-3 py-2">
              <p className="font-medium">Tech Founders Meetup</p>
              <p className="text-sm text-gray-500">July 5, 2023 • San Francisco</p>
            </li>
          </ul>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Investment Insights</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-800">AI & Machine Learning</h4>
              <p className="text-sm text-gray-600 mt-1">Sector growth up 32% YoY with increasing early-stage opportunities.</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-800">Sustainable Energy</h4>
              <p className="text-sm text-gray-600 mt-1">New policy incentives creating favorable investment climate.</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-800">Digital Health</h4>
              <p className="text-sm text-gray-600 mt-1">Post-pandemic adoption rates stabilizing with focus on integration.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const InvestorDashboard: React.FC = () => {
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
    <div className="flex h-screen bg-gray-100 overflow-hidden w-full">
      <div className="sticky top-0 h-screen flex-shrink-0">
        <Sidebar activeView={activeView} setActiveView={setActiveView} />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm z-10 flex-shrink-0">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {activeView === 'dashboard' && 'Dashboard'}
              {activeView === 'startups' && 'Startups'}
              {activeView === 'portfolio' && 'Portfolio'}
              {activeView === 'network' && 'Network'}
              {activeView === 'market' && 'Market Trends'}
              {activeView === 'products' && 'Browse Products'}
              {activeView === 'settings' && 'Settings'}
            </h1>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-gray-50 overflow-x-hidden">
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