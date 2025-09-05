import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Settings, LogOut, FileText, Users, Calendar, CheckSquare, ExternalLink, Package, Home, Plus, MessageSquare, PieChart, MessageCircle, TrendingUp, Video } from 'lucide-react';

import QuickMeetingButton from '../../QuickMeetingButton';
import MeetingScheduler from '../../MeetingScheduler';
import { DashboardSettingsView } from './DashboardSettingsView';
import ProductDisplay from '../../ProductDisplay';
import ProductManagement from '../../ProductManagement';
import BrowseProducts from '../../BrowseProducts';
import ProductDetailModal from '../../ProductDetailModal';
import QueryForm from '../../QueryForm';

import MeetingInvitePanel from '../../MeetingInvitePanel';
import webSocketClient from '../../../websocketClient';

import { X } from 'lucide-react';

interface UserData {
  name?: string;
  email?: string;
  profileImage?: string;
  [key: string]: any;
}

interface NotificationCounts {
  queries: number;
  meetings: number;
  tasks: number;
  products: number;
}

interface NavItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  count?: number;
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

  const [notificationCounts, setNotificationCounts] = useState<NotificationCounts>({
    queries: 0,
    meetings: 0,
    tasks: 0,
    products: 0
  });
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  
  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    localStorage.removeItem('openSettings');
    navigate('/auth');
  };
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

  // Fetch real-time notification counts and set up WebSocket
  useEffect(() => {
    const fetchNotificationCounts = async () => {
      try {
        const stored = localStorage.getItem('userInfo');
        if (!stored) return;
        const { token } = JSON.parse(stored);
        
        // Initialize WebSocket connection
        if (!webSocketClient.isConnected()) {
          try {
            await webSocketClient.connect(token);
            console.log('WebSocket connected for Founder dashboard');
          } catch (wsError) {
            console.error('WebSocket connection failed:', wsError);
          }
        }
        
        // Fetch query count
        try {
          const queryRes = await fetch('/api/queries/founder', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (queryRes.ok) {
            const queryData = await queryRes.json();
            const newQueries = Array.isArray(queryData) ? queryData.filter(q => q.status === 'new').length : 0;
            setNotificationCounts(prev => ({ ...prev, queries: newQueries }));
          }
        } catch {}
        
        // Fetch received queries (queries sent to founders)
        try {
          const receivedRes = await fetch('/api/queries/received/founder', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (receivedRes.ok) {
            const receivedData = await receivedRes.json();
            const newReceived = Array.isArray(receivedData) ? receivedData.filter(q => q.status === 'new').length : 0;
            setNotificationCounts(prev => ({ ...prev, queries: prev.queries + newReceived }));
          }
        } catch {}
        
        // Skip meetings count for now (API not implemented)
        setNotificationCounts(prev => ({ ...prev, meetings: 0 }));
        
        // Fetch product interest count
        try {
          const interestRes = await fetch('/api/product-interest/my-interests', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (interestRes.ok) {
            const interestData = await interestRes.json();
            const interests = Array.isArray(interestData.interests) ? interestData.interests.length : 0;
            setNotificationCounts(prev => ({ ...prev, products: interests }));
          }
        } catch {}
        
      } catch {}
    };
    
    fetchNotificationCounts();
    
    // Set up WebSocket listeners for real-time updates
    const unsubscribeQuery = webSocketClient.on('query:received', (data: any) => {
      if (data.targetUserType === 'Founder') {
        setNotificationCounts(prev => ({ ...prev, queries: prev.queries + 1 }));
        // Show notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('New Query Received', {
            body: data.message || 'You have received a new query',
            icon: '/favicon.ico'
          });
        }
      }
    });
    
    const unsubscribeResponse = webSocketClient.on('query:response', (data: any) => {
      // Refresh notification counts when response received
      fetchNotificationCounts();
    });
    
    const interval = setInterval(fetchNotificationCounts, 60000); // Reduced frequency since we have real-time updates
    
    return () => {
      clearInterval(interval);
      unsubscribeQuery();
      unsubscribeResponse();
    };
  }, []);

  const navItems: NavItem[] = [
    { id: 'overview', name: 'Overview', icon: <LayoutDashboard size={18} /> },
    { id: 'portfolio', name: 'Product', icon: <PieChart size={18} />, count: notificationCounts.queries },
    { id: 'zoom', name: 'Zoom Calls', icon: <Video size={18} /> },
    { id: 'investors', name: 'Investors', icon: <Users size={18} /> },

    { id: 'products', name: 'Browse Products', icon: <Package size={18} />, count: notificationCounts.products },
    { id: 'add-product', name: 'Add Product', icon: <Plus size={18} /> },
  ];

  const [pitchCount, setPitchCount] = useState<number | null>(null);
  useEffect(() => {
    let canceled = false;
    const fetchCount = async () => {
      try {
        const stored = localStorage.getItem('userInfo');
        if (!stored) return;
        const { token } = JSON.parse(stored);
        const res = await fetch('/api/media?tags=pitch-deck', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!canceled) setPitchCount(Array.isArray(data.media) ? data.media.length : 0);
      } catch {}
    };
    fetchCount();
    const id = setInterval(fetchCount, 300000);
    return () => { canceled = true; clearInterval(id); };
  }, []);
  
  return (
    <div className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
      <div className="p-5 text-center border-b border-gray-700">
        <div className="w-16 h-16 rounded-full bg-blue-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg overflow-hidden">
          {userInfo.profileImage ? (
            <img src={`/${userInfo.profileImage}`} alt={userInfo.name} className="w-full h-full object-cover" />
          ) : (
            userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'F'
          )}
        </div>
        <h2 className="text-lg font-semibold text-white truncate">{userInfo.name || 'Founder'}</h2>
        <div className="flex items-center justify-center gap-2 mt-1">
          <p className="text-xs text-gray-400">Founder</p>
          <div className="relative">
            <MessageCircle size={14} />
            {(notificationCounts.queries + notificationCounts.meetings + notificationCounts.products) > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                {(notificationCounts.queries + notificationCounts.meetings + notificationCounts.products) > 9 ? '9+' : (notificationCounts.queries + notificationCounts.meetings + notificationCounts.products)}
              </span>
            )}
          </div>
        </div>
      </div>

      <nav className="flex-grow p-3 space-y-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === item.id ? 'bg-blue-600 text-white shadow-inner' : 'hover:bg-gray-700'}`}
          >
            <span className="mr-3">{item.icon}</span> {item.name}

            {item.count !== undefined && item.count > 0 && (
              <span className="ml-auto inline-flex items-center justify-center text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500 text-white">
                {item.count > 9 ? '9+' : item.count}
              </span>
            )}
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

// Overview panel explaining dashboard usage
const OverviewPanel: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [myProductsCount, setMyProductsCount] = useState(0);
  const [myLikesCount, setMyLikesCount] = useState(0);
  const [pitchDeckCount, setPitchDeckCount] = useState(0);
  const [totalViews, setTotalViews] = useState(0);
  const [totalLikes, setTotalLikes] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const stored = localStorage.getItem('userInfo');
        const parsed = stored ? JSON.parse(stored) : {};
        const token = parsed.token || '';
        const myId = parsed._id;
        const myName = parsed.name;

        // Pitch decks
        try {
          const res = await fetch('/api/media?tags=pitch-deck', { headers: { Authorization: `Bearer ${token}` } });
          if (res.ok) {
            const data = await res.json();
            setPitchDeckCount(Array.isArray(data.media) ? data.media.length : 0);
          }
        } catch {}

        // My interests/likes
        try {
          const res = await fetch('/api/product-interest/my-interests', { headers: { Authorization: `Bearer ${token}` } });
          if (res.ok) {
            const data = await res.json();
            const interests = Array.isArray(data.interests) ? data.interests : [];
            setMyLikesCount(interests.length);
          }
        } catch {}

        // My products and analytics
        let myProducts: any[] = [];
        try {
          const resMine = await fetch('/api/products/mine', { headers: { Authorization: `Bearer ${token}` } });
          if (resMine.ok) {
            const data = await resMine.json();
            myProducts = data.products || data || [];
          } else {
            // Fallback: fetch all and filter by addedBy
            const resAll = await fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } });
            if (resAll.ok) {
              const data = await resAll.json();
              const products: any[] = data.products || [];
              myProducts = products.filter((p: any) => {
                return p.addedBy === myId || p.addedBy === myName || p.owner === myId || p.ownerName === myName;
              });
            }
          }
        } catch {}

        setMyProductsCount(myProducts.length);
        const views = myProducts.reduce((sum: number, p: any) => sum + (p.viewCount || 0), 0);
        const likes = myProducts.reduce((sum: number, p: any) => sum + (p.interestCount || 0), 0);
        setTotalViews(views);
        setTotalLikes(likes);
      } catch (e: any) {
        setError(e.message || 'Failed to load overview');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="p-6 space-y-6">
      {loading && (
        <div className="flex justify-center items-center h-24">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500" />
        </div>
      )}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">Error: {error}</div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg shadow">
          <h3 className="text-sm font-semibold text-blue-800 mb-1">My Products</h3>
          <p className="text-2xl font-bold text-blue-600">{myProductsCount}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg shadow">
          <h3 className="text-sm font-semibold text-green-800 mb-1">My Likes</h3>
          <p className="text-2xl font-bold text-green-600">{myLikesCount}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg shadow">
          <h3 className="text-sm font-semibold text-purple-800 mb-1">Pitch Decks</h3>
          <p className="text-2xl font-bold text-purple-600">{pitchDeckCount}</p>
        </div>
        <div className="bg-amber-50 p-4 rounded-lg shadow">
          <h3 className="text-sm font-semibold text-amber-800 mb-1">Total Investments</h3>
          <p className="text-2xl font-bold text-amber-600">${totalLikes * 1000}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-5">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">All Products</h3>
        <ProductDisplay title="Browse Products" showLikes={true} showActions={true} />
      </div>
    </div>
  );
};

// Investors panel with enhanced profile display
const InvestorsPanel: React.FC = () => {
  const [investors, setInvestors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvestor, setSelectedInvestor] = useState<any>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showQueryForm, setShowQueryForm] = useState(false);

  useEffect(() => {
    const fetchInvestors = async () => {
      try {
        const userInfo = localStorage.getItem('userInfo');
        if (!userInfo) return;

        const { token } = JSON.parse(userInfo);
        const response = await fetch('/api/users?userType=Investor', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setInvestors(Array.isArray(data.users) ? data.users : []);
        }
      } catch (error) {
        console.error('Error fetching investors:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInvestors();
  }, []);

  const handleViewProfile = (investor: any) => {
    setSelectedInvestor(investor);
    setShowProfile(true);
  };

  const handleSubmitQuery = (investor: any) => {
    setSelectedInvestor(investor);
    setShowProfile(false);
    setShowQueryForm(true);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Connected Investors</h3>
        
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : investors.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users size={48} className="mx-auto mb-4 opacity-50" />
            <p>No investors connected yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {investors.map((investor) => (
              <div key={investor._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold overflow-hidden">
                    {investor.profileImage ? (
                      <img src={investor.profileImage} alt={investor.name} className="w-full h-full object-cover" />
                    ) : (
                      investor.name ? investor.name.charAt(0).toUpperCase() : 'I'
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{String(investor.name || '')}</h4>
                    <p className="text-sm text-gray-500">{String(investor.email || '')}</p>
                    <p className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full inline-block mt-1">
                      {String(investor.userType || 'Investor')}
                    </p>
                  </div>
                </div>
                
                {/* Investor Details */}
                <div className="space-y-2 mb-4">
                  {investor.categories && investor.categories.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-700">Categories:</p>
                      <div className="flex flex-wrap gap-1">
                        {investor.categories.slice(0, 2).map((cat: string, idx: number) => (
                          <span key={idx} className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            {String(cat)}
                          </span>
                        ))}
                        {investor.categories.length > 2 && (
                          <span className="text-xs text-gray-500">+{investor.categories.length - 2} more</span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {investor.interests && investor.interests.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-700">Interests:</p>
                      <div className="flex flex-wrap gap-1">
                        {investor.interests.slice(0, 2).map((interest: string, idx: number) => (
                          <span key={idx} className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                            {String(interest)}
                          </span>
                        ))}
                        {investor.interests.length > 2 && (
                          <span className="text-xs text-gray-500">+{investor.interests.length - 2} more</span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {investor.uniqueId && (
                    <p className="text-xs text-gray-500">ID: {String(investor.uniqueId)}</p>
                  )}
                </div>
                
                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleViewProfile(investor)}
                    className="flex-1 px-3 py-2 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    View Profile
                  </button>
                  <button
                    onClick={() => handleSubmitQuery(investor)}
                    className="flex-1 px-3 py-2 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                  >
                    Submit Query
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Investor Profile Modal */}
      {showProfile && selectedInvestor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Investor Profile</h2>
                <button
                  onClick={() => setShowProfile(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              
              {/* Enhanced Investor Profile Display */}
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-start space-x-4">
                  <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-2xl overflow-hidden">
                    {selectedInvestor.profileImage ? (
                      <img src={selectedInvestor.profileImage} alt={selectedInvestor.name} className="w-full h-full object-cover" />
                    ) : (
                      selectedInvestor.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-800">{String(selectedInvestor.name || 'Unknown')}</h3>
                    <p className="text-blue-600 font-medium">{String(selectedInvestor.userType || 'Investor')}</p>
                    <p className="text-gray-600">{String(selectedInvestor.email || 'No email')}</p>
                    {selectedInvestor.uniqueId && (
                      <p className="text-sm text-gray-500">ID: {String(selectedInvestor.uniqueId)}</p>
                    )}
                  </div>
                </div>
                
                {/* Categories */}
                {selectedInvestor.categories && selectedInvestor.categories.length > 0 && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-3">Investment Categories</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedInvestor.categories.map((category: string, index: number) => (
                        <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                          {String(category)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Interests */}
                {selectedInvestor.interests && selectedInvestor.interests.length > 0 && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-800 mb-3">Areas of Interest</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedInvestor.interests.map((interest: string, index: number) => (
                        <span key={index} className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                          {String(interest)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Additional Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedInvestor.contact && (
                    <div>
                      <h5 className="font-medium text-gray-700">Contact</h5>
                      <p className="text-gray-600">{String(selectedInvestor.contact)}</p>
                    </div>
                  )}
                  {selectedInvestor.status && (
                    <div>
                      <h5 className="font-medium text-gray-700">Status</h5>
                      <p className="text-gray-600">{String(selectedInvestor.status)}</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                <button
                  onClick={() => setShowProfile(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => handleSubmitQuery(selectedInvestor)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  Submit Query to This Investor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Query Form Modal */}
      {showQueryForm && selectedInvestor && (
        <QueryForm
          productId={undefined}
          productName={`Query to ${selectedInvestor.name}`}
          productDomain="Investment Inquiry"
          onSubmit={() => Promise.resolve()}
          onCancel={() => setShowQueryForm(false)}
        />
      )}
    </div>
  );
};



// Tasks panel with real-time data
const TasksPanel: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const userInfo = localStorage.getItem('userInfo');
        if (!userInfo) return;

        const { token } = JSON.parse(userInfo);
        const response = await fetch('/api/tasks', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setTasks(Array.isArray(data.tasks) ? data.tasks : Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error fetching tasks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
    const interval = setInterval(fetchTasks, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-300';
      case 'in-progress': return 'bg-blue-500/20 text-blue-300';
      case 'completed': return 'bg-green-500/20 text-green-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-400';
      case 'Medium': return 'text-yellow-400';
      case 'Low': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Task Management</h3>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Add Task
          </button>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <CheckSquare size={48} className="mx-auto mb-4 opacity-50" />
            <p>No tasks assigned</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{task.title}</h4>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                    <span className={`text-xs font-medium ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                <div className="text-xs text-gray-500">
                  Due: {task.dueDate}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Product panel with Query Form and History
const ProductPanel: React.FC<{ setShowQueryForm: (show: boolean) => void }> = ({ setShowQueryForm }) => {
  const [queryHistory, setQueryHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    const fetchQueryHistory = async () => {
      try {
        setLoadingHistory(true);
        const userInfo = localStorage.getItem('userInfo');
        if (!userInfo) return;

        const { token } = JSON.parse(userInfo);
        const response = await fetch('/api/queries/founder', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setQueryHistory(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error fetching query history:', error);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchQueryHistory();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-500/20 text-blue-300';
      case 'in-progress': return 'bg-yellow-500/20 text-yellow-300';
      case 'responded': return 'bg-green-500/20 text-green-300';
      case 'approved': return 'bg-green-500/20 text-green-300';
      case 'closed': return 'bg-gray-500/20 text-gray-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-400';
      case 'Medium': return 'text-yellow-400';
      case 'Low': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-5">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Product Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="text-sm font-semibold text-blue-800 mb-2">My Products</h4>
                <p className="text-2xl font-bold text-blue-600">3</p>
                <p className="text-sm text-gray-600">Active products</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="text-sm font-semibold text-green-800 mb-2">Total Views</h4>
                <p className="text-2xl font-bold text-green-600">1,250</p>
                <p className="text-sm text-gray-600">Product engagement</p>
              </div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Quick Actions</h3>
            <button
              onClick={() => setShowQueryForm(true)}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Submit Query
            </button>
          </div>
        </div>
      </div>

      {/* Query History Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Query History</h3>

        {loadingHistory ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : queryHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
            <p>No queries submitted yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {queryHistory.map((query) => (
              <div
                key={query._id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{query.subject}</h4>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(query.status)}`}>
                      {query.status}
                    </span>
                    <span className={`text-xs font-medium ${getPriorityColor(query.priority)}`}>
                      {query.priority}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-2 whitespace-pre-wrap">{query.message}</p>

                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>{query.category}</span>
                  <span>{new Date(query.createdAt).toLocaleDateString()}</span>
                </div>

                {query.responses && query.responses.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <h5 className="text-sm font-medium text-gray-800 mb-2">Admin Response:</h5>
                    <div className="bg-blue-50 p-3 rounded text-sm text-gray-700">
                      {query.responses[query.responses.length - 1].response}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Responded: {new Date(query.responses[query.responses.length - 1].respondedAt).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const FounderDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState(() => {
    return localStorage.getItem('openSettings') === 'true' ? 'settings' : 'overview';
  });
  
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showProductDetail, setShowProductDetail] = useState(false);
  const [showQueryForm, setShowQueryForm] = useState(false);

  
  useEffect(() => {
    if (activeView === 'settings') {
      localStorage.setItem('openSettings', 'true');
    } else {
      localStorage.removeItem('openSettings');
    }
  }, [activeView]);

  const handleViewDetail = (product: any) => {
    setSelectedProduct(product);
    setShowProductDetail(true);
  };

  const handleSubmitQuery = (productId: string) => {
    setShowProductDetail(false);
    setShowQueryForm(true);
  };



  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden w-full">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm z-10 flex-shrink-0">
          <div className="px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {activeView === 'overview' && 'Overview'}
              {activeView === 'portfolio' && 'Product'}
              {activeView === 'zoom' && 'Zoom Calls'}
              {activeView === 'investors' && 'Investors'}
              {activeView === 'products' && 'Browse Products'}
              {activeView === 'add-product' && 'Add Product'}
              {activeView === 'settings' && 'Settings'}
            </h1>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-gray-50 overflow-x-hidden">
          {activeView === 'settings' ? (
            <DashboardSettingsView />
          ) : activeView === 'overview' ? (
            <OverviewPanel />
          ) : activeView === 'portfolio' ? (
            <ProductPanel setShowQueryForm={setShowQueryForm} />
          ) : activeView === 'zoom' ? (
            <div className="p-6">
              <MeetingScheduler userType="Founder" />
            </div>
          ) : activeView === 'products' ? (
            <div className="p-6">
              <BrowseProducts
                userType="Founder"
                onViewDetail={handleViewDetail}
              />
            </div>
          ) : activeView === 'add-product' ? (
            <div className="p-6">
              <ProductManagement />
            </div>
          ) : activeView === 'investors' ? (
            <InvestorsPanel />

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

      {/* Product Detail Modal */}
      {showProductDetail && selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          isOpen={showProductDetail}
          onClose={() => setShowProductDetail(false)}
          onSubmitQuery={handleSubmitQuery}
        />
      )}

      {/* Query Form Modal */}
      {showQueryForm && (
        <QueryForm
          productId={selectedProduct?._id}
          productName={selectedProduct?.pitchDeck?.startupName || selectedProduct?.name || 'Investment Opportunity'}
          productDomain={selectedProduct?.category || 'Business'}
          onSubmit={() => Promise.resolve()}
          onCancel={() => setShowQueryForm(false)}
        />
      )}


    </div>
  );
};