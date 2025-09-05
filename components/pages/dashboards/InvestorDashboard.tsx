import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Settings, LogOut, Users, TrendingUp, PieChart, Package, Home, User, MessageSquare, Calendar, CheckSquare, MessageCircle, Video } from 'lucide-react';

import QuickMeetingButton from '../../QuickMeetingButton';
import MeetingScheduler from '../../MeetingScheduler';
import { DashboardSettingsView } from './DashboardSettingsView';
import ProductDisplay from '../../ProductDisplay';
import BrowseProducts from '../../BrowseProducts';
import ProductDetailModal from '../../ProductDetailModal';
import QueryForm from '../../QueryForm';

import MeetingInvitePanel from '../../MeetingInvitePanel';
import webSocketClient from '../../../websocketClient';

interface NavItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  count?: number;
}

const Sidebar: React.FC<{ activeView: string; setActiveView: (view: string) => void }> = ({ activeView, setActiveView }) => {
  const navigate = useNavigate();

  const [likedCount, setLikedCount] = useState<number>(0);
  const [meetingsCount, setMeetingsCount] = useState<number>(0);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const stored = localStorage.getItem('userInfo');
        if (!stored) return;
        const { token } = JSON.parse(stored);
        
        // Initialize WebSocket connection
        if (!webSocketClient.isConnected()) {
          try {
            await webSocketClient.connect(token);
            console.log('WebSocket connected for Investor dashboard');
          } catch (wsError) {
            console.error('WebSocket connection failed:', wsError);
          }
        }
        
        const interestsRes = await fetch('/api/product-interest/my-interests', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (interestsRes.ok) {
          const data = await interestsRes.json();
          const count = Array.isArray(data.interests) ? data.interests.length : 0;
          setLikedCount(count);
        }
        
        // Fetch received queries for investors
        try {
          const receivedRes = await fetch('/api/queries/received/investor', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (receivedRes.ok) {
            const receivedData = await receivedRes.json();
            const newReceived = Array.isArray(receivedData) ? receivedData.filter(q => q.status === 'new').length : 0;
            setMeetingsCount(newReceived); // Using meetings count to show query notifications
          }
        } catch {}
        
        const meetingsRes = await fetch('/api/meetings', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (meetingsRes.ok) {
          const meetingsData = await meetingsRes.json();
          const upcomingMeetings = Array.isArray(meetingsData.meetings) ? meetingsData.meetings.filter((m: any) => m.status === 'scheduled').length : 0;
          setMeetingsCount(prev => prev + upcomingMeetings);
        }
      } catch {}
    };
    
    fetchCounts();
    
    // Set up WebSocket listeners for real-time updates
    const unsubscribeQuery = webSocketClient.on('query:received', (data: any) => {
      if (data.targetUserType === 'Investor') {
        setMeetingsCount(prev => prev + 1);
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
      // Refresh counts when response received
      fetchCounts();
    });
    
    const interval = setInterval(fetchCounts, 60000); // Reduced frequency since we have real-time updates
    
    return () => {
      clearInterval(interval);
      unsubscribeQuery();
      unsubscribeResponse();
    };
  }, []);

  const navItems: NavItem[] = [
    { id: 'overview', name: 'Overview', icon: <LayoutDashboard size={18} /> },
    { id: 'portfolio', name: 'Product', icon: <PieChart size={18} /> },
    { id: 'zoom', name: 'Zoom Calls', icon: <Video size={18} /> },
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
            {item.id === 'products' && (
              <span className="ml-auto inline-flex items-center justify-center text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500 text-white">
                {likedCount}
              </span>
            )}
            {item.id === 'meetings' && item.count !== undefined && item.count > 0 && (
              <span className="ml-auto inline-flex items-center justify-center text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500 text-white">
                {item.count > 9 ? '9+' : item.count}
              </span>
            )}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t border-gray-700">

        <button onClick={() => setActiveView('settings')} className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === 'settings' ? 'bg-blue-600 text-white' : 'hover:bg-gray-700 text-gray-300'}`}>
          <Settings size={18} className="mr-3"/> Settings
        </button>
        <button onClick={() => navigate('/')} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors text-blue-400 hover:bg-blue-900/50">
          <Home className="mr-3" size={18}/> Home Page
        </button>
        <button onClick={() => { localStorage.removeItem('userInfo'); navigate('/auth'); }} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors text-red-400 hover:bg-red-900/50">
          <LogOut className="mr-3" size={18}/> Logout
        </button>
      </div>

    </div>
  );
};

const OverviewPanel: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [totalInvestments, setTotalInvestments] = useState(0);
  const [portfolioValue, setPortfolioValue] = useState(0);
  const [activeLikes, setActiveLikes] = useState(0);
  const [totalViews, setTotalViews] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const stored = localStorage.getItem('userInfo');
        const parsed = stored ? JSON.parse(stored) : {};
        const token = parsed.token || '';

        const res = await fetch('/api/users/liked-products', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) {
          const data = await res.json();
          const likedCount = Array.isArray(data.likedProducts) ? data.likedProducts.length : 0;
          setActiveLikes(likedCount);
          setTotalInvestments(likedCount * 50000);
          setPortfolioValue(likedCount * 75000);
        }

        const resProducts = await fetch('/api/products', { headers: { Authorization: `Bearer ${token}` } });
        if (resProducts.ok) {
          const data = await resProducts.json();
          const products = Array.isArray(data.products) ? data.products : [];
          const views = products.reduce((sum: number, p: any) => sum + (p.viewCount || 0), 0);
          setTotalViews(views);
        }
      } catch {} finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="p-6">
      {loading && (
        <div className="flex justify-center items-center h-24">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500" />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">Total Investments</h3>
          <p className="text-2xl font-bold text-blue-600">${(totalInvestments / 1000).toFixed(0)}K</p>
          <p className="text-sm text-gray-500">Across {activeLikes} startups</p>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-green-800 mb-2">Portfolio Value</h3>
          <p className="text-2xl font-bold text-green-600">${(portfolioValue / 1000).toFixed(0)}K</p>
          <p className="text-sm text-gray-500">Current valuation</p>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-purple-800 mb-2">Active Likes</h3>
          <p className="text-2xl font-bold text-purple-600">{activeLikes}</p>
          <p className="text-sm text-gray-500">Products liked</p>
        </div>
        
        <div className="bg-amber-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-amber-800 mb-2">Total Views</h3>
          <p className="text-2xl font-bold text-amber-600">{totalViews}</p>
          <p className="text-sm text-gray-500">Market engagement</p>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow p-5">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Investment Dashboard</h3>
        <ProductDisplay title="Browse Investment Opportunities" showLikes={true} showActions={true} />
      </div>
    </div>
  );
};

// Network panel for investors
const NetworkPanel: React.FC = () => {
  const [founders, setFounders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFounders = async () => {
      try {
        const userInfo = localStorage.getItem('userInfo');
        if (!userInfo) return;

        const { token } = JSON.parse(userInfo);
        const response = await fetch('/api/users?userType=Founder', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setFounders(Array.isArray(data.users) ? data.users : []);
        }
      } catch (error) {
        console.error('Error fetching founders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFounders();
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Founder Network</h3>
        
        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : founders.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users size={48} className="mx-auto mb-4 opacity-50" />
            <p>No founders in network yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {founders.map((founder) => (
              <div key={founder._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center text-white font-semibold">
                    {founder.name ? founder.name.charAt(0).toUpperCase() : 'F'}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{founder.name}</h4>
                    <p className="text-sm text-gray-500">{founder.email}</p>
                  </div>
                </div>
                <p className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full inline-block">
                  {founder.userType}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Market trends panel
const MarketPanel: React.FC = () => {
  const [trends, setTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Mock market trends data
  useEffect(() => {
    setTrends([
      {
        id: 1,
        sector: 'FinTech',
        growth: '+15.2%',
        investment: '$2.4B',
        trend: 'up'
      },
      {
        id: 2,
        sector: 'HealthTech',
        growth: '+12.8%',
        investment: '$1.8B',
        trend: 'up'
      },
      {
        id: 3,
        sector: 'EdTech',
        growth: '-3.1%',
        investment: '$890M',
        trend: 'down'
      }
    ]);
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Market Trends</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {trends.map((trend) => (
            <div key={trend.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium text-gray-900">{trend.sector}</h4>
                <TrendingUp className={`w-5 h-5 ${trend.trend === 'up' ? 'text-green-500' : 'text-red-500'}`} />
              </div>
              <div className="space-y-1">
                <p className={`text-sm font-medium ${trend.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {trend.growth}
                </p>
                <p className="text-sm text-gray-600">{trend.investment} invested</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Meetings panel for investors with real-time Zoom integration
const MeetingsPanel: React.FC<{ setShowMeetings: (show: boolean) => void }> = ({ setShowMeetings }) => {
  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Zoom Meetings</h3>
          <button
            onClick={() => setShowMeetings(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Video size={16} />
            Schedule Meeting
          </button>
        </div>
        <p className="text-gray-600">Schedule meetings with founders and manage your meeting calendar.</p>
      </div>
    </div>
  );
};

const ProductPanel: React.FC<{ setShowQueryForm: (show: boolean) => void }> = ({ setShowQueryForm }) => {
  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-5">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Product Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="text-sm font-semibold text-blue-800 mb-2">Total Investments</h4>
                <p className="text-2xl font-bold text-blue-600">5</p>
                <p className="text-sm text-gray-600">Active portfolio companies</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="text-sm font-semibold text-green-800 mb-2">Portfolio Value</h4>
                <p className="text-2xl font-bold text-green-600">$2.5M</p>
                <p className="text-sm text-gray-600">Total invested amount</p>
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
    </div>
  );
};

export const InvestorDashboard: React.FC = () => {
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
          ) : activeView === 'overview' ? (
            <OverviewPanel />
          ) : activeView === 'portfolio' ? (
            <ProductPanel setShowQueryForm={setShowQueryForm} />
          ) : activeView === 'products' ? (
            <div className="p-6">
              <BrowseProducts
                userType="Investor"
                onViewDetail={handleViewDetail}
              />
            </div>
          ) : activeView === 'zoom' ? (
            <div className="p-6">
              <MeetingScheduler userType="Investor" />
            </div>
          ) : activeView === 'network' ? (
            <NetworkPanel />
          ) : activeView === 'market' ? (
            <MarketPanel />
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

      {showProductDetail && selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          isOpen={showProductDetail}
          onClose={() => setShowProductDetail(false)}
          onSubmitQuery={handleSubmitQuery}
        />
      )}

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