
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, UserCheck, UserPlus, BarChart2, Settings, RefreshCw, Search, Trash2, Eye, X, Shield, MessageSquare, Phone, Database, Home, BarChartHorizontal, TrendingUp, Wallet, Building, PieChart, User, FileText, Package, Calendar, ExternalLink, Users, Heart, Activity, MessageCircle, CheckCircle, Send, Video } from 'lucide-react';
import { ConnectionStatus } from '../../ConnectionStatus';
import axios from 'axios';
import WebSocketClient from '../../../websocketClient';
import { DashboardSettingsView } from './DashboardSettingsView';
import CreateAdminForm from '../../../components/AdminForm';
import { userAPI } from '../../../api.js';
import ProductQueries from '../../../components/ProductQueries';
import ProductDisplay from '../../../components/ProductDisplay';
import AdminQueryManagement from '../../../components/AdminQueryManagement';
import QueryManagementModal from '../../../components/QueryManagementModal';
import TaskManagementModal from '../../../components/TaskManagementModal';
import QuickMeetingButton from '../../QuickMeetingButton';



// Configure axios base URL
axios.defaults.baseURL = window.location.hostname === 'localhost'
  ? 'http://localhost:5001'
  : window.location.origin;

// Add CSS animations - removed global animations that cause chart movement
const style = document.createElement('style');
style.textContent = `
  .chart-glow {
    filter: drop-shadow(0 0 10px rgba(59, 130, 246, 0.5));
  }
  .new-data-indicator {
    position: relative;
  }
  .new-data-indicator::after {
    content: '';
    position: absolute;
    top: -2px;
    right: -2px;
    width: 8px;
    height: 8px;
    background: #10b981;
    border-radius: 50%;
    animation: pulse 2s infinite;
  }
  /* Individual chart hover effects only */
  .chart-hover-effect:hover {
    transform: scale(1.02);
    transition: transform 0.2s ease-in-out;
  }
  /* Prevent any global animations that might affect multiple charts */
  .chart-container {
    isolation: isolate;
    contain: layout style paint;
  }
 `;
document.head.appendChild(style);

// Product Management Tab Component
export const ProductManagementTab: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [productInterests, setProductInterests] = useState<any[]>([]);
  const [hoveredData, setHoveredData] = useState<any>(null);
  const [clickedData, setClickedData] = useState<any>(null);
  const [showChartModal, setShowChartModal] = useState(false);
  const [modalData, setModalData] = useState<any>(null);
  const [modalTitle, setModalTitle] = useState('');
  const [realTimeLikes, setRealTimeLikes] = useState<{[key: string]: number}>({});

  const handleChartClick = (data: any, title: string) => {
    setModalData(data);
    setModalTitle(title);
    setShowChartModal(true);
  };

  const closeChartModal = () => {
    setShowChartModal(false);
    setModalData(null);
    setModalTitle('');
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch analytics data
        const analyticsResponse = await fetch('/api/analytics/superadmin', {
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem('userInfo') || '{}').token}`
          }
        });

        if (analyticsResponse.ok) {
          const analyticsData = await analyticsResponse.json();
          setAnalyticsData(analyticsData.data);
        }

        // Fetch products with populated likedBy field
        const productsResponse = await fetch('/api/products?populate=likedBy', {
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem('userInfo') || '{}').token}`
          }
        });

        if (productsResponse.ok) {
          const productsData = await productsResponse.json();
          setProducts(productsData.products || []);
        }

        // Fetch product interests
        const interestsResponse = await fetch('/api/product-interest/', {
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem('userInfo') || '{}').token}`
          }
        });

        if (interestsResponse.ok) {
          const interestsData = await interestsResponse.json();
          setProductInterests(interestsData.interests || []);
          
          // Calculate real-time likes count for each product
          const likesCount: {[key: string]: number} = {};
          (interestsData.interests || []).forEach((interest: any) => {
            const productId = interest.product?._id || interest.productId;
            if (productId) {
              likesCount[productId] = (likesCount[productId] || 0) + 1;
            }
          });
          setRealTimeLikes(likesCount);
        }

        setError(null);
      } catch (err: any) {
        console.error('Error fetching product data:', err);
        setError(err.message || 'Failed to fetch product data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 300000); // Refresh every 5 minutes
    return () => clearInterval(interval);
  }, []);
  
  if (loading) {
    return (
      <div className="p-6 flex justify-center items-center h-full">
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
    <div className="p-6 bg-[#f0f2f5]">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Product Interest & Analytics</h1>
      
      {/* Real-time Product Analytics Summary */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Real-time Product Analytics</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-[#0d1c32] p-6 rounded-lg shadow-sm border border-gray-700/50">
            <div className="flex items-center">
              <div className="p-2 bg-blue-600/20 rounded-lg">
                <Package size={20} className="text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-300">Total Products</p>
                <p className="text-2xl font-bold text-white">{analyticsData?.totalProducts || products.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0d1c32] p-6 rounded-lg shadow-sm border border-gray-700/50">
            <div className="flex items-center">
              <div className="p-2 bg-green-600/20 rounded-lg">
                <Heart size={20} className="text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-300">Total Likes</p>
                <p className="text-2xl font-bold text-white">{products.reduce((sum, product) => sum + (product.likeCount || 0), 0)}</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0d1c32] p-6 rounded-lg shadow-sm border border-gray-700/50">
            <div className="flex items-center">
              <div className="p-2 bg-purple-600/20 rounded-lg">
                <Users size={20} className="text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-300">Active Users</p>
                <p className="text-2xl font-bold text-white">{analyticsData?.activeUsers || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-[#0d1c32] p-6 rounded-lg shadow-sm border border-gray-700/50">
            <div className="flex items-center">
              <div className="p-2 bg-orange-600/20 rounded-lg">
                <TrendingUp size={20} className="text-orange-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-300">Avg. Views</p>
                <p className="text-2xl font-bold text-white">
                  {analyticsData?.totalProducts && analyticsData?.totalViews
                    ? Math.round(analyticsData.totalViews / analyticsData.totalProducts)
                    : 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Products Table */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">All Products with Interest Data</h2>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Added By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Likes</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.length > 0 ? products.map((product) => {
                const actualLikeCount = product.likeCount || product.interestCount || 0;
                
                return (
                  <tr key={product._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img className="h-10 w-10 rounded-full object-cover" src={product.imageUrl || '/images/placeholder.svg'} alt="" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{product.category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{typeof product.addedBy === 'string' ? product.addedBy : (product.addedBy?.name || 'Unknown')}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{product.viewCount || 0}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-semibold">{actualLikeCount}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${product.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {product.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enhanced Products with User Likes */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Product Likes by Users</h2>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Likes</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Liked By Users</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recent Activity</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.length > 0 ? products.map((product) => {
                const likedByUsers = product.likedBy || [];
                const likesCount = product.likeCount || product.interestCount || likedByUsers.length || 0;
                const recentLike = likedByUsers[likedByUsers.length - 1]; // Most recent like
                
                return (
                  <tr key={product._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img className="h-10 w-10 rounded-full object-cover" src={product.imageUrl || '/images/placeholder.svg'} alt="" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                          <div className="text-sm text-gray-500">{product.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-lg font-bold text-blue-600">{likesCount}</div>
                      <div className="text-xs text-gray-500">total likes</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {likedByUsers.slice(0, 3).map((user, idx) => {
                          const userName = user?.name || user?.email || 'Unknown';
                          const userType = user?.userType || 'User';
                          return (
                            <div key={idx} className="flex items-center bg-gray-100 rounded-full px-2 py-1">
                              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs mr-1">
                                {userName.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-xs text-gray-700">{userName}</span>
                              <span className="text-xs text-gray-500 ml-1">({userType})</span>
                            </div>
                          );
                        })}
                        {likedByUsers.length > 3 && (
                          <div className="text-xs text-gray-500 px-2 py-1">
                            +{likedByUsers.length - 3} more
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {recentLike ? (
                        <div>
                          <div className="text-sm text-gray-900">Recently liked</div>
                          <div className="text-xs text-gray-500">by {recentLike.name || 'Unknown'}</div>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500">No likes yet</div>
                      )}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

type ApiOptions = Omit<RequestInit, 'headers'> & {
    headers?: Record<string, string>;
};

const useApi = () => {
    const getAuthToken = () => {
        const userInfo = localStorage.getItem('userInfo');
        return userInfo ? JSON.parse(userInfo).token : null;
    };

    const fetchApi = useCallback(async (endpoint: string, options: ApiOptions = {}) => {
        const token = getAuthToken();
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...options.headers,
        };
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        console.log(`Making API request to: ${endpoint}`);
        try {
            const response = await fetch(endpoint, { ...options, headers });
            
            // Check if response is OK before trying to parse JSON
            if (!response.ok) {
                const errorText = await response.text();
                let errorMessage;
                try {
                    // Try to parse error as JSON
                    const errorJson = JSON.parse(errorText);
                    errorMessage = errorJson.message || `Request failed with status ${response.status}`;
                } catch (e: unknown) {
                    // If parsing fails, use the raw text
                    errorMessage = errorText || `Request failed with status ${response.status}`;
                }
                throw new Error(errorMessage);
            }
            
            // Try to parse the response as JSON
            try {
                const data = await response.json();
                
                // Validate that data is a valid object or array
                if (data === null || (typeof data !== 'object' && !Array.isArray(data))) {
                    console.error('Invalid JSON response format:', data);
                    throw new Error('Invalid JSON response format from server');
                }
                
                return data;
            } catch (error: unknown) {
                console.error('Error parsing JSON response:', error);
                if (error instanceof Error) {
                    throw new Error(`Invalid JSON response from server: ${error.message}`);
                } else {
                    throw new Error('Invalid JSON response from server');
                }
            }
        } catch (error: unknown) {
            console.error(`API request error for ${endpoint}:`, error);
            if (error instanceof Error) {
                throw error;
            } else {
                throw new Error(`Unknown error occurred while fetching ${endpoint}`);
            }
        }
    }, []);

    return fetchApi;
};

const Sidebar: React.FC<{activeTab: string; setActiveTab: (tab: string) => void; isConnected?: boolean; onReconnect?: () => void; notifications?: any[]; onClearNotifications?: () => void}> = ({ activeTab, setActiveTab, isConnected = false, onReconnect, notifications = [], onClearNotifications}) => {
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const [showNotifications, setShowNotifications] = useState(false);


    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('openSettings');
        navigate('/auth');
    };

    const handleReconnect = () => {
        if (onReconnect) {
            onReconnect();
        }
    };

    const unreadCount = notifications.filter(n => !n.read).length;
    
    const navItems = [
        { id: 'userMgmt', name: 'User Management', icon: <UserCheck size={18}/> },
        { id: 'adminMgmt', name: 'Admin Management', icon: <Shield size={18}/> },
        { id: 'zoom', name: 'Zoom Calls', icon: <Video size={18}/> },
        { id: 'productQueries', name: 'Product Queries', icon: <MessageCircle size={18}/> },
        { id: 'analytics', name: 'Website Analytics', icon: <BarChart2 size={18}/> },
        { id: 'productInterest', name: 'Product Interest Analytics', icon: <PieChart size={18}/> },
        { id: 'productManagement', name: 'Product Interest', icon: <Package size={18}/> },

        { id: 'queries', name: 'Queries Management', icon: <MessageSquare size={18}/> },
        { id: 'sendQuery', name: 'Send Query', icon: <MessageCircle size={18}/> },
        { id: 'settings', name: 'Dashboard Settings', icon: <Settings size={18}/> },
    ];
    
    return (
        <div className="w-64 bg-[#0d1c32] text-gray-300 flex flex-col h-full">
            <div className="p-5 text-center border-b border-gray-700/50">
                <div className="w-16 h-16 rounded-full bg-indigo-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg overflow-hidden">
                    <Shield size={32} className="text-white" />
                </div>
                <h1 className="text-2xl font-black tracking-tighter text-white">SuperAdmin Panel</h1>
                <div className="mt-2 mb-1">
                    <p className="text-sm text-indigo-300">Welcome, <span className="font-semibold text-white">{userInfo.name || 'Admin'}</span>!</p>
                </div>
                <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-gray-400">ID: <span className="font-mono bg-indigo-800 px-2 py-0.5 rounded-md text-blue-200">{userInfo.uniqueId || 'SA-ADMIN'}</span></p>
                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${isConnected ? 'bg-green-900/30 text-green-300' : 'bg-red-900/30 text-red-300'}`}>
                        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
                        <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
                    </div>
                    {!isConnected && (
                        <button
                            onClick={handleReconnect}
                            className="px-2 py-0.5 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors"
                            title="Reconnect WebSocket"
                        >
                            Reconnect
                        </button>
                    )}

                    {/* Notification Bell */}
                    <div className="relative">
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="relative p-1 text-gray-300 hover:text-white transition-colors"
                            title="Notifications"
                        >
                            <MessageCircle size={16} />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </button>

                        {/* Notification Dropdown */}
                        {showNotifications && (
                            <div className="absolute right-0 top-8 w-80 bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                                <div className="p-3 border-b border-gray-600">
                                    <h3 className="text-white font-semibold">Notifications</h3>
                                    <p className="text-gray-400 text-sm">{unreadCount} unread</p>
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <div className="p-4 text-center text-gray-400">
                                            No notifications yet
                                        </div>
                                    ) : (
                                        notifications.map((notification) => (
                                            <div key={notification.id} className="p-3 border-b border-gray-700 hover:bg-gray-700/50">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <p className="text-white text-sm">{notification.message}</p>
                                                        <p className="text-gray-400 text-xs mt-1">
                                                            {notification.timestamp.toLocaleTimeString()}
                                                        </p>
                                                    </div>
                                                    {!notification.read && (
                                                        <div className="w-2 h-2 bg-blue-500 rounded-full ml-2"></div>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                {notifications.length > 0 && (
                                    <div className="p-2 border-t border-gray-600">
                                        <button
                                            onClick={() => onClearNotifications && onClearNotifications()}
                                            className="w-full text-center text-blue-400 hover:text-blue-300 text-sm"
                                        >
                                            Clear all
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
             <nav className="flex-grow p-3 space-y-1">
                <p className="px-3 pt-2 pb-1 text-xs text-gray-500 uppercase font-semibold">Dashboard</p>
                 {navItems.map(item => (
                     <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-inner' : 'hover:bg-gray-700'}`}
                    >
                       <span className="mr-3">{item.icon}</span> {item.name}
                    </button>
                 ))}
            </nav>
            <div className="p-3 border-t border-gray-700/50">
                <p className="px-3 pt-2 pb-1 text-xs text-gray-500 uppercase font-semibold">Quick Actions</p>
                <QuickMeetingButton userType="SuperAdmin" />
                <p className="px-3 pt-2 pb-1 text-xs text-gray-500 uppercase font-semibold">Navigation</p>
                <button onClick={() => navigate('/')} className="w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors text-blue-400 hover:bg-blue-900/50 mb-2">
                    <Home className="mr-3" size={18}/> Home Page
                </button>
                <button onClick={handleLogout} className="w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors text-red-400 hover:bg-red-900/50">
                    <LogOut className="mr-3" size={18}/> Logout
                </button>
                <div className='text-center text-xs text-gray-600 mt-4'>metavertex.co.uk</div>
            </div>

        </div>
    );
};

const UsersManagementTab: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const api = useApi();
    const socketRef = useRef<typeof WebSocketClient | null>(null);

    const fetchUsers = useCallback(async () => {
        console.log('Fetching users...');
        setLoading(true); setError('');
        try {
            const data = await api('/api/users');
            console.log('Users API response:', data);
            
            if (!Array.isArray(data)) {
                console.error('Expected array of users but got:', typeof data);
                setError('Invalid data format received from server');
                setUsers([]);
                return;
            }
            
            const filteredUsers = data.filter((u:any) => u.userType !== 'SuperAdmin' && u.userType !== 'Admin');
            console.log(`Filtered ${data.length} users to ${filteredUsers.length} non-admin users`);
            setUsers(filteredUsers);
        } catch (err: any) { 
            console.error('Error fetching users:', err);
            setError(err.message || 'Failed to fetch users.'); 
        } 
        finally { setLoading(false); }
    }, [api]);
    
    useEffect(() => { 
        fetchUsers(); 
        
        // Initialize WebSocket connection
        const token = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : '';
        if (token) {
            // Store WebSocket client in ref to prevent recreation on re-renders
            if (!socketRef.current) {
                socketRef.current = WebSocketClient;
            }
            
            // Connect only if not already connected
            if (!socketRef.current.isConnected()) {
                console.log('Initializing WebSocket connection for user management');
                socketRef.current.connect(token)
                    .then(() => {
                        console.log('WebSocket connection established successfully');
                    })
                    .catch(err => {
                        console.error('Failed to establish WebSocket connection:', err);
                        // Continue without WebSocket - app will work with polling
                    });
            }
            
            // Listen for user deletion events
            const unsubscribe = socketRef.current.on('user:deleted', (data: any) => {
                console.log('Real-time user deletion event received:', data);
                // Update users list by removing the deleted user
                setUsers(prevUsers => prevUsers.filter(user => user._id !== data.user._id));
            });
            
            // Return cleanup function that uses the unsubscribe function
            return () => {
                unsubscribe();
            };
        }
        
        // Cleanup WebSocket connection on component unmount
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [fetchUsers]);

    // Status change functionality is handled elsewhere
    
    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                // Use the userAPI instead of direct fetch
                await userAPI.deleteUser(id);
                console.log('User deleted successfully');
                fetchUsers();
            } catch (err: any) { 
                console.error('Delete error:', err);
                alert(`Failed to delete user: ${err.message}`); 
            }
        }
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-200">Founder Verification</h3>
                 <div className="flex items-center gap-4">
                    <button onClick={fetchUsers} className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition" disabled={loading}>
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                    <div className="relative">
                        <input type="text" placeholder="Search founders..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg w-64 text-white focus:ring-2 focus:ring-indigo-500" />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    </div>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-600">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">User Type</th>
                             <th scope="col" className="px-6 py-3">Unique ID</th>
                            <th scope="col" className="px-6 py-3">Registration Date</th>
                            <th scope="col" className="px-6 py-3 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && <tr><td colSpan={6} className="text-center p-6">Loading...</td></tr>}
                        {error && <tr><td colSpan={6} className="text-center p-6 text-red-500">{error}</td></tr>}
                        {!loading && filteredUsers.length === 0 && <tr><td colSpan={6} className="text-center p-6">No users found</td></tr>}
                        {filteredUsers.map(user => (
                            <tr key={user._id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-medium text-gray-900">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                                            {user.profileImage ? (
                                                <img src={`${window.location.hostname === 'localhost' ? 'http://localhost:5001' : ''}${user.profileImage}`} alt={user.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <User size={20} className="text-gray-400" />
                                            )}
                                        </div>
                                        <span>{user.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4">{user.userType}</td>
                                <td className="px-6 py-4">
                                     <span className="font-mono text-xs font-semibold inline-flex items-center px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800">{user.uniqueId || 'N/A'}</span>
                                </td>
                                <td className="px-6 py-4">{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td className="px-6 py-4 flex items-center justify-center gap-2">
                                    <button onClick={() => alert("View Details clicked")} className="text-indigo-600 hover:text-indigo-800 p-1 font-semibold">View Details</button>
                                    <button onClick={() => handleDelete(user._id)} className="text-red-600 hover:text-red-800 p-1 font-semibold">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const AdminManagementTab: React.FC = () => {
    const [admins, setAdmins] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateAdmin, setShowCreateAdmin] = useState(false);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedAdmin, setSelectedAdmin] = useState<any>(null);
    const [taskForm, setTaskForm] = useState({
        title: '',
        description: '',
        priority: 'Medium',
        dueDate: '',
        category: 'Other',
        tags: ''
    });
    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);
    const api = useApi();
    const socketRef = useRef<typeof WebSocketClient | null>(null);
    
    // Define fetchDashboardStats to update dashboard statistics
    const fetchDashboardStats = useCallback(async () => {
        try {
            // Fetch user statistics
            await api('/api/users/analytics/website');
            
            // Fetch recent activities
            const recentActivitiesData = await api('/api/activity?limit=10');
            
            // Format recent activities for display
            recentActivitiesData.map((activity: any, index: number) => {
                let action = 'Unknown Action';
                let status = 'Completed';
                
                // Map activity types to readable actions
                switch(activity.activityType) {
                    case 'login':
                        action = 'User Login';
                        break;
                    case 'logout':
                        action = 'User Logout';
                        break;
                    case 'page_visit':
                        action = `Page Visit: ${activity.page || 'Unknown'}`;
                        break;
                    default:
                        action = activity.activityType || 'System Activity';
                }
                
                return {
                    id: activity._id || index,
                    action,
                    user: activity.user?.name || 'System',
                    timestamp: activity.createdAt,
                    status
                };
            });
            
            console.log('Dashboard statistics updated after admin action');
        } catch (err: any) {
            console.error('Error updating dashboard stats:', err);
        }
    }, [api]);

    const fetchAdmins = useCallback(async () => {
        console.log('Fetching admins...');
        setLoading(true);
        setError('');
        try {
            const users = await api('/api/users');
            console.log('Admin fetch - Users API response:', users);
            
            if (!Array.isArray(users)) {
                console.error('Expected array of users but got:', typeof users);
                setError('Invalid data format received from server');
                setAdmins([]);
                return;
            }
            
            const filteredAdmins = users.filter((u: any) => u.userType === 'Admin');
            console.log(`Filtered ${users.length} users to ${filteredAdmins.length} admin users`);
            setAdmins(filteredAdmins);
        } catch (err: any) {
            console.error('Error fetching admins:', err);
            setError(err.message || 'Failed to fetch admins');
        } finally { setLoading(false); }
    }, [api]);

    useEffect(() => {
        // Fetch admins immediately on component mount
        fetchAdmins();
        
        // Initialize WebSocket connection
        const token = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : '';
        if (token) {
            // Store WebSocket client in ref to prevent recreation on re-renders
            if (!socketRef.current) {
                socketRef.current = WebSocketClient;
            }
            
            // Connect only if not already connected
            if (!socketRef.current.isConnected()) {
                console.log('Initializing WebSocket connection for admin management');
                socketRef.current.connect(token)
                    .then(() => {
                        console.log('WebSocket connection established successfully for admin management');
                    })
                    .catch(err => {
                        console.error('Failed to establish WebSocket connection for admin management:', err);
                        // Continue without WebSocket - app will work with polling
                    });
            }
            
            // Store unsubscribe functions to clean up properly
            const unsubscribeFunctions: (() => void)[] = [];
            
            // Listen for admin creation events
            const unsubscribeCreated = socketRef.current.on('admin:created', (data: any) => {
                console.log('Real-time admin creation event received:', data);
                // Update admins list by adding the new admin
                setAdmins(prevAdmins => [data.admin, ...prevAdmins]);
            });
            unsubscribeFunctions.push(unsubscribeCreated);
            
            // Listen for user deletion events (which could include admins)
            const unsubscribeDeleted = socketRef.current.on('user:deleted', (data: any) => {
                console.log('Real-time user deletion event received:', data);
                if (data.user.userType === 'Admin') {
                    // Update admins list by removing the deleted admin
                    setAdmins(prevAdmins => prevAdmins.filter(admin => admin._id !== data.user._id));
                }
            });
            unsubscribeFunctions.push(unsubscribeDeleted);
            
            // Set up auto-refresh interval (every 5 minutes) as a fallback
            // Increased from 60 to 300 seconds to reduce server load and prevent shaking
            const interval = window.setInterval(() => {
                fetchAdmins();
            }, 300000);
            
            setRefreshInterval(interval);
            
            // Clean up interval and WebSocket listeners on component unmount
            return () => {
                // Clear the refresh interval
                if (refreshInterval) {
                    window.clearInterval(refreshInterval);
                }
                
                // Unsubscribe from all WebSocket events
                unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
                
                // Note: We don't disconnect the socket here to prevent issues with other components
                // that might be using the same socket connection
            };
        } else {
            // If no token, just set up the refresh interval
            const interval = window.setInterval(() => {
                fetchAdmins();
            }, 300000);
            
            setRefreshInterval(interval);
            
            return () => {
                if (refreshInterval) {
                    window.clearInterval(refreshInterval);
                }
            };
        }
    }, [fetchAdmins]);
    
    // Cleanup is handled in the main useEffect
    
    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this admin?')) {
            try {
                // Use the userAPI instead of direct api call for consistency
                await userAPI.deleteUser(id);
                console.log('Admin deleted successfully');
                // Refresh the admin list
                fetchAdmins();
                // Also refresh dashboard stats to update user counts
                fetchDashboardStats();
            } catch (err: any) { 
                console.error('Delete error:', err);
                alert(`Failed to delete admin: ${err.message}`); 
            }
        }
    };

    const handleViewDetails = (admin: any) => {
        // Display admin details in a modal or alert for now
        const permissionsText = admin.permissions && admin.permissions.length > 0
            ? admin.permissions.join(', ')
            : 'None';

        alert(`Admin Details:\n\nName: ${admin.name}\nEmail: ${admin.email}\nID: ${admin.uniqueId}\nPermissions: ${permissionsText}\nCreated: ${new Date(admin.createdAt).toLocaleDateString()}`);
    };

    const handleAssignTask = (admin: any) => {
        setSelectedAdmin(admin);
        setTaskForm({
            title: '',
            description: '',
            priority: 'Medium',
            dueDate: '',
            category: 'Other',
            tags: ''
        });
        setShowTaskModal(true);
    };

    const handleTaskSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!taskForm.title || !taskForm.description || !taskForm.dueDate) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('userInfo') || '{}').token}`
                },
                body: JSON.stringify({
                    title: taskForm.title,
                    description: taskForm.description,
                    assignedTo: selectedAdmin._id,
                    priority: taskForm.priority,
                    dueDate: taskForm.dueDate,
                    category: taskForm.category,
                    tags: taskForm.tags ? taskForm.tags.split(',').map(tag => tag.trim()) : []
                })
            });

            if (response.ok) {
                alert('Task assigned successfully!');
                setShowTaskModal(false);
                setSelectedAdmin(null);
            } else {
                const errorData = await response.json();
                alert(`Failed to assign task: ${errorData.message}`);
            }
        } catch (error) {
            console.error('Error assigning task:', error);
            alert('Failed to assign task. Please try again.');
        }
    };

    const handleTaskInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setTaskForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Add event listener for custom admin:created event
    useEffect(() => {
        const handleAdminCreated = (event: any) => {
            console.log('Received admin:created custom event:', event.detail);
            if (event.detail && event.detail.admin) {
                // Update the admins list with the new admin
                setAdmins(prevAdmins => {
                    // Check if admin already exists to prevent duplicates
                    const exists = prevAdmins.some(admin => admin._id === event.detail.admin._id);
                    if (!exists) {
                        return [event.detail.admin, ...prevAdmins];
                    }
                    return prevAdmins;
                });
            }
        };
        
        // Add event listener
        window.addEventListener('admin:created', handleAdminCreated);
        
        // Clean up
        return () => {
            window.removeEventListener('admin:created', handleAdminCreated);
        };
    }, []);
    
    const CreateAdminFormWrapper = () => {
        const handleSuccess = () => {
            console.log('Admin creation successful');
            setShowCreateAdmin(false);
            
            // Refresh the admin list
            fetchAdmins();
            // Also refresh dashboard stats to update user counts
            fetchDashboardStats();
        };
        
        const handleCancel = () => {
            setShowCreateAdmin(false);
        };

        return (
            <div className="mb-6">
                <CreateAdminForm onSuccess={handleSuccess} onCancel={handleCancel} />
            </div>
        );
    }
    
    const filteredAdmins = admins.filter(admin =>
        admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.uniqueId?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-200">Admin Management</h3>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={fetchAdmins} 
                        className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition" 
                        disabled={loading}
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                    <div className="relative">
                        <input 
                            type="text" 
                            placeholder="Search admins..." 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                            className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg w-64 text-white focus:ring-2 focus:ring-indigo-500" 
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    </div>
                    <button
                        onClick={() => setShowCreateAdmin(!showCreateAdmin)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 transition"
                    >
                        {showCreateAdmin ? <X size={18}/> : <UserPlus size={18}/>} {showCreateAdmin ? 'Cancel' : 'New Admin'}
                    </button>
                </div>
            </div>
            {showCreateAdmin && <CreateAdminFormWrapper />}

            {/* Task Assignment Modal */}
            {showTaskModal && selectedAdmin && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md mx-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-white">Assign Task to {selectedAdmin.name}</h3>
                            <button
                                onClick={() => setShowTaskModal(false)}
                                className="text-gray-400 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleTaskSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">
                                    Task Title *
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={taskForm.title}
                                    onChange={handleTaskInputChange}
                                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="Enter task title"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">
                                    Description *
                                </label>
                                <textarea
                                    name="description"
                                    value={taskForm.description}
                                    onChange={handleTaskInputChange}
                                    rows={3}
                                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="Enter task description"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">
                                        Priority
                                    </label>
                                    <select
                                        name="priority"
                                        value={taskForm.priority}
                                        onChange={handleTaskInputChange}
                                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Urgent">Urgent</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-1">
                                        Category
                                    </label>
                                    <select
                                        name="category"
                                        value={taskForm.category}
                                        onChange={handleTaskInputChange}
                                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    >
                                        <option value="User Management">User Management</option>
                                        <option value="Content Moderation">Content Moderation</option>
                                        <option value="Technical Support">Technical Support</option>
                                        <option value="Analytics">Analytics</option>
                                        <option value="System Maintenance">System Maintenance</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">
                                    Due Date *
                                </label>
                                <input
                                    type="datetime-local"
                                    name="dueDate"
                                    value={taskForm.dueDate}
                                    onChange={handleTaskInputChange}
                                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">
                                    Tags (comma-separated)
                                </label>
                                <input
                                    type="text"
                                    name="tags"
                                    value={taskForm.tags}
                                    onChange={handleTaskInputChange}
                                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="urgent, important, review"
                                />
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowTaskModal(false)}
                                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition"
                                >
                                    Assign Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white/10 backdrop-blur-sm rounded-xl shadow-lg overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-300">
                    <thead className="text-xs text-gray-300 uppercase bg-gray-800/70">
                        <tr>
                            <th className="px-6 py-3">Name</th>
                            <th className="px-6 py-3">Email</th>
                            <th className="px-6 py-3">Unique ID</th>
                            <th className="px-6 py-3">Permissions</th>
                            <th className="px-6 py-3">Assign Task</th>
                            <th className="px-6 py-3 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && <tr><td colSpan={6} className="text-center p-6 text-gray-400">Loading...</td></tr>}
                        {error && <tr><td colSpan={6} className="text-center p-6 text-red-400">Error: {error}</td></tr>}
                        {!loading && filteredAdmins.length === 0 && <tr><td colSpan={6} className="text-center p-6 text-gray-400">No admins found</td></tr>}
                        {filteredAdmins.map(admin => (
                            <tr key={admin._id} className="border-b border-gray-700/30 hover:bg-gray-700/20">
                                <td className="px-6 py-4 font-medium text-gray-200">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-700 flex items-center justify-center">
                                            {admin.profileImage ? (
                                                <img src={`${window.location.hostname === 'localhost' ? 'http://localhost:5001' : ''}${admin.profileImage}`} alt={admin.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <User size={20} className="text-gray-400" />
                                            )}
                                        </div>
                                        <span>{admin.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">{admin.email}</td>
                                <td className="px-6 py-4"><span className="font-mono bg-gray-700 px-2 py-1 rounded-md text-xs text-gray-300">{admin.uniqueId}</span></td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-1">
                                        {admin.permissions && admin.permissions.length > 0 ? 
                                            admin.permissions.map((p:string) => (
                                                <span key={p} className="text-xs bg-indigo-900/60 text-indigo-200 px-2 py-0.5 rounded-full font-semibold">
                                                    {p.charAt(0).toUpperCase() + p.slice(1)}
                                                </span>
                                            )) : 
                                            <span className="text-xs text-gray-500">None</span>
                                        }
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <button
                                        className="px-3 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-md hover:bg-indigo-700 transition"
                                        onClick={() => handleAssignTask(admin)}
                                    >
                                        Assign Task
                                    </button>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-center gap-2">
                                        <button 
                                            onClick={() => handleViewDetails(admin)} 
                                            className="p-1.5 text-gray-400 hover:text-indigo-400 transition"
                                            title="View Details"
                                        >
                                            <Eye size={16}/>
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(admin._id)} 
                                            className="p-1.5 text-gray-400 hover:text-red-400 transition"
                                            title="Delete Admin"
                                        >
                                            <Trash2 size={16}/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};



const WebsiteAnalyticsTab: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredData, setHoveredData] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // setLoading(true); // Removed to prevent shaking on refresh
        const response = await fetch('/api/analytics/superadmin', {
          headers: {
            'Authorization': `Bearer ${JSON.parse(localStorage.getItem('userInfo') || '{}').token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch analytics data');
        }
        
        const data = await response.json();
        setAnalyticsData(data.data);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching analytics:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading && !analyticsData) {
    return (
      <div className="bg-[#f0f2f5] p-6 rounded-xl flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#f0f2f5] p-6 rounded-xl">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="bg-[#f0f2f5] p-6 rounded-xl">
        <p>No analytics data available</p>
      </div>
    );
  }

  return (
    <div className="bg-[#f0f2f5] p-6 rounded-xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-2xl font-bold text-gray-800">Website Analytics</h3>
          <p className="text-gray-600">Real-time user analytics and platform insights</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users size={20} className="text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.totalUsers || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Package size={20} className="text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.totalProducts || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Heart size={20} className="text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Likes</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.totalLikes || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Activity size={20} className="text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.activeUsers || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* User Type Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h4 className="font-bold text-gray-800 mb-4">User Type Distribution</h4>
          <div className="space-y-4">
            {analyticsData.userTypeStats?.map((item: any, index: number) => (
              <div
                key={item._id || index}
                className="relative"
                onMouseEnter={() => setHoveredData(item)}
                onMouseLeave={() => setHoveredData(null)}
              >
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{item._id || 'Unknown'}</span>
                  <span className="text-gray-500">{item.count} users</span>
                </div>
                <div className="bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-indigo-500 h-2.5 rounded-full transition-all duration-300"
                    style={{width: `${(item.count / (analyticsData.totalUsers || 1)) * 100}%`}}
                  ></div>
                </div>
                {hoveredData === item && (
                  <div className="absolute z-10 bg-gray-800 text-white p-2 rounded text-xs -top-8 left-0">
                    {item._id}: {item.count} users
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Monthly User Activity */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h4 className="font-bold text-gray-800 mb-4">Monthly User Activity</h4>
          <div className="space-y-4">
            {analyticsData.monthlyActivity?.map((item: any, index: number) => (
              <div
                key={item._id || index}
                className="relative"
                onMouseEnter={() => setHoveredData(item)}
                onMouseLeave={() => setHoveredData(null)}
              >
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{item._id || 'Unknown'}</span>
                  <span className="text-gray-500">{item.count} registrations</span>
                </div>
                <div className="bg-gray-200 rounded-full h-2.5">
                  <div
                    className="bg-blue-500 h-2.5 rounded-full transition-all duration-300"
                    style={{width: `${(item.count / Math.max(...(analyticsData.monthlyActivity?.map((m: any) => m.count) || [1]))) * 100}%`}}
                  ></div>
                </div>
                {hoveredData === item && (
                  <div className="absolute z-10 bg-gray-800 text-white p-2 rounded text-xs -top-8 left-0">
                    {item._id}: {item.count} registrations
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Platform Reach */}
      <div className="mt-8 bg-white p-6 rounded-lg shadow-sm">
        <h4 className="font-bold text-gray-800 mb-4">Platform Reach</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {analyticsData.platformReach?.map((platform: any, index: number) => (
            <div
              key={platform._id || index}
              className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
              onMouseEnter={() => setHoveredData(platform)}
              onMouseLeave={() => setHoveredData(null)}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-700">{platform._id || 'Unknown'}</span>
                <span className="text-2xl font-bold text-blue-600">{platform.count}</span>
              </div>
              <p className="text-sm text-gray-500">Product interests</p>
              {hoveredData === platform && (
                <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-800">
                  Platform: {platform._id}<br/>
                  Total Interests: {platform.count}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

const InvestorQueriesTab: React.FC = () => {
    const [queries, setQueries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedQuery, setSelectedQuery] = useState<any>(null);
    const [responseText, setResponseText] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const api = useApi();

    const fetchQueries = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await api('/api/investor-queries');
            console.log('Investor queries fetched:', data);
            setQueries(Array.isArray(data) ? data : []);
        } catch (err: any) {
            console.error('Error fetching investor queries:', err);
            setError(err.message || 'Failed to fetch investor queries');
            setQueries([]);
        } finally {
            setLoading(false);
        }
    }, [api]);

    useEffect(() => {
        fetchQueries();

        // Set up auto-refresh interval
        const interval = setInterval(fetchQueries, 300000); // Refresh every 5 minutes
        return () => clearInterval(interval);
    }, [fetchQueries]);

    const handleRespond = async (queryId: string) => {
        if (!responseText.trim()) {
            alert('Please enter a response');
            return;
        }

        try {
            await api(`/api/investor-queries/${queryId}/respond`, {
                method: 'POST',
                body: JSON.stringify({ response: responseText })
            });

            alert('Response sent successfully!');
            setSelectedQuery(null);
            setResponseText('');
            fetchQueries(); // Refresh the list
        } catch (err: any) {
            console.error('Error sending response:', err);
            alert(`Failed to send response: ${err.message}`);
        }
    };

    const handleStatusChange = async (queryId: string, newStatus: string) => {
        try {
            await api(`/api/investor-queries/${queryId}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status: newStatus })
            });

            fetchQueries(); // Refresh the list
        } catch (err: any) {
            console.error('Error updating status:', err);
            alert(`Failed to update status: ${err.message}`);
        }
    };

    const filteredQueries = queries.filter(query => {
        const matchesStatus = filterStatus === 'all' || query.status === filterStatus;
        const matchesSearch = searchTerm === '' ||
            query.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            query.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            query.investorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            query.email?.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesStatus && matchesSearch;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'new': return 'bg-blue-500/20 text-blue-300';
            case 'in-progress': return 'bg-yellow-500/20 text-yellow-300';
            case 'responded': return 'bg-green-500/20 text-green-300';
            case 'closed': return 'bg-gray-500/20 text-gray-300';
            default: return 'bg-gray-500/20 text-gray-300';
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">Investor Queries</h3>
                <div className="flex items-center gap-4">
                    <button
                        onClick={fetchQueries}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
                        disabled={loading}
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search queries..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg w-64 text-white focus:ring-2 focus:ring-indigo-500"
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="all">All Status</option>
                        <option value="new">New</option>
                        <option value="in-progress">In Progress</option>
                        <option value="responded">Responded</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>
            </div>

            {loading && (
                <div className="flex justify-center items-center py-12">
                    <RefreshCw size={40} className="animate-spin text-indigo-500" />
                </div>
            )}

            {error && (
                <div className="bg-red-900/20 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-6">
                    <p>Error: {error}</p>
                </div>
            )}

            {!loading && !error && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Queries List */}
                    <div className="bg-slate-800 rounded-lg shadow-lg border border-slate-700 overflow-hidden">
                        <div className="p-4 border-b border-slate-700">
                            <h4 className="text-lg font-semibold text-white">
                                Queries ({filteredQueries.length})
                            </h4>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {filteredQueries.length === 0 ? (
                                <div className="p-8 text-center text-gray-400">
                                    <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                                    <p>No queries found</p>
                                </div>
                            ) : (
                                filteredQueries.map((query) => (
                                    <div
                                        key={query._id}
                                        className={`p-4 border-b border-slate-700 hover:bg-slate-700/50 cursor-pointer transition ${
                                            selectedQuery?._id === query._id ? 'bg-slate-700/70' : ''
                                        }`}
                                        onClick={() => setSelectedQuery(query)}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <h5 className="font-medium text-white truncate">
                                                {query.subject || 'No Subject'}
                                            </h5>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(query.status)}`}>
                                                {query.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-300 mb-2 line-clamp-2">
                                            {query.message || 'No message content'}
                                        </p>
                                        <div className="flex justify-between items-center text-xs text-gray-400">
                                            <span>{query.investorName || 'Unknown'} ({query.email || 'No email'})</span>
                                            <span>{new Date(query.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Query Details & Response */}
                    <div className="bg-slate-800 rounded-lg shadow-lg border border-slate-700">
                        {selectedQuery ? (
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <h4 className="text-xl font-semibold text-white">
                                        {selectedQuery.subject || 'Query Details'}
                                    </h4>
                                    <select
                                        value={selectedQuery.status}
                                        onChange={(e) => handleStatusChange(selectedQuery._id, e.target.value)}
                                        className="px-3 py-1 bg-slate-700 border border-slate-600 rounded text-white text-sm focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="new">New</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="responded">Responded</option>
                                        <option value="closed">Closed</option>
                                    </select>
                                </div>

                                <div className="mb-4 p-4 bg-slate-700/50 rounded-lg">
                                    <div className="flex items-center gap-3 mb-2">
                                        <User size={16} className="text-gray-400" />
                                        <span className="text-white font-medium">
                                            {selectedQuery.investorName || 'Unknown Investor'}
                                        </span>
                                        <span className="text-gray-400 text-sm">
                                            {selectedQuery.email || 'No email'}
                                        </span>
                                    </div>
                                    <p className="text-gray-300 mb-2">
                                        {selectedQuery.message || 'No message content'}
                                    </p>
                                    <div className="text-xs text-gray-500">
                                        Received: {new Date(selectedQuery.createdAt).toLocaleString()}
                                    </div>
                                </div>

                                {selectedQuery.responses && selectedQuery.responses.length > 0 && (
                                    <div className="mb-4">
                                        <h5 className="text-white font-medium mb-2">Previous Responses:</h5>
                                        <div className="space-y-2">
                                            {selectedQuery.responses.map((response: any, index: number) => (
                                                <div key={index} className="p-3 bg-green-900/20 border border-green-700/50 rounded">
                                                    <p className="text-green-300 text-sm">{response.response}</p>
                                                    <div className="text-xs text-gray-500 mt-1">
                                                        {new Date(response.respondedAt).toLocaleString()}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Your Response
                                    </label>
                                    <textarea
                                        value={responseText}
                                        onChange={(e) => setResponseText(e.target.value)}
                                        rows={4}
                                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        placeholder="Type your response here..."
                                    />
                                    <button
                                        onClick={() => handleRespond(selectedQuery._id)}
                                        disabled={!responseText.trim()}
                                        className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition"
                                    >
                                        Send Response
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="p-12 text-center text-gray-400">
                                <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                                <p>Select a query to view details and respond</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const PlaceholderTab: React.FC<{title: string}> = ({title}) => (
    <div className="text-center p-10 bg-slate-800 rounded-lg shadow-md border border-slate-700">
        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-400">This feature is under development and coming soon.</p>
    </div>
);

const SuperAdminDashboardView: React.FC<{ userData?: any }> = ({ userData }) => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeUsers: 0,
        pendingVerifications: 0,
        totalAdmins: 0,
        systemHealth: 'Good',
        recentActivities: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const api = useApi();
    const socketRef = useRef<typeof WebSocketClient | null>(null);
    
    const fetchDashboardStats = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            // Fetch user statistics
            const userStats = await api('/api/users/analytics/website');
            
            // Fetch activity statistics
            // We'll use this data later when implementing activity statistics visualization
            // const activityStats = await api('/api/activity/stats');
            
            // Fetch recent activities
            const recentActivitiesData = await api('/api/activity?limit=10');
            
            // Format recent activities for display
            const formattedActivities = recentActivitiesData.map((activity: any, index: number) => {
                let action = 'Unknown Action';
                let status = 'Completed';
                
                // Map activity types to readable actions
                switch(activity.activityType) {
                    case 'login':
                        action = 'User Login';
                        break;
                    case 'logout':
                        action = 'User Logout';
                        break;
                    case 'page_visit':
                        action = `Page Visit: ${activity.page || 'Unknown'}`;
                        break;
                    case 'data_update':
                        action = 'Data Updated';
                        break;
                    case 'account_creation':
                        action = 'Account Created';
                        break;
                    case 'status_change':
                        action = 'Status Changed';
                        status = activity.details?.newStatus || 'Updated';
                        break;
                    case 'account_update':
                        action = 'Account Updated';
                        break;
                    default:
                        action = activity.activityType || 'System Activity';
                }
                
                return {
                    id: activity._id || index,
                    action,
                    user: activity.user?.name || 'System',
                    timestamp: activity.createdAt,
                    status
                };
            });
            
            // Count pending verifications
            const pendingUsers = await api('/api/users?status=Pending');
            const pendingCount = Array.isArray(pendingUsers) ? pendingUsers.length : 0;
            
            // Count admin users
            const adminUsers = await api('/api/users?userType=Admin');
            const adminCount = Array.isArray(adminUsers) ? adminUsers.length : 0;
            
            // Combine all data
            const dashboardData = {
                totalUsers: userStats.userEngagement?.totalUsers?.regular + userStats.userEngagement?.totalUsers?.admin || 0,
                activeUsers: userStats.userEngagement?.signedInUsers?.today || 0,
                pendingVerifications: pendingCount,
                totalAdmins: adminCount,
                systemHealth: 'Good', // This could be determined by server metrics in a real implementation
                recentActivities: formattedActivities
            };
            
            setStats(dashboardData);
            setLoading(false);
        } catch (err: any) {
            console.error('Error fetching dashboard stats:', err);
            setError(err.message || 'Failed to fetch dashboard statistics');
            setLoading(false);
        }
    }, [api]);
    
    useEffect(() => {
        fetchDashboardStats();
        
        // Initialize WebSocket connection
        if (!socketRef.current) {
            socketRef.current = WebSocketClient;
            
            // Listen for user activity events
            socketRef.current.on('user_activity', (data: any) => {
                console.log('Received user activity update:', data);
                fetchDashboardStats(); // Refresh dashboard data when new activity occurs
            });
            
            // Listen for user registration events
            socketRef.current.on('user:registered', () => {
                fetchDashboardStats(); // Refresh when a new user registers
            });
            
            // Listen for user status change events
            socketRef.current.on('user:status_changed', () => {
                fetchDashboardStats(); // Refresh when user status changes
            });
            
            // Listen for user deletion events
            socketRef.current.on('user:deleted', () => {
                console.log('User deleted event received, refreshing dashboard stats');
                fetchDashboardStats(); // Refresh when a user is deleted
            });
        }
        
        // Set up auto-refresh interval as fallback
        const interval = window.setInterval(() => {
            fetchDashboardStats();
        }, 300000); // Refresh every 5 minutes as fallback
        
        return () => {
            window.clearInterval(interval);
            // Clean up WebSocket listeners when component unmounts
            if (socketRef.current) {
                // Clean up WebSocket listeners when component unmounts
                // Note: The unsubscribe functions are already called above
            }
        };
    }, [fetchDashboardStats]);
    
    if (loading && !stats.totalUsers) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
                    <p className="text-gray-400">Loading dashboard data...</p>
                </div>
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="text-center p-10 bg-red-900/20 rounded-lg border border-red-700">
                <h3 className="text-xl font-bold text-red-400 mb-2">Error Loading Dashboard</h3>
                <p className="text-gray-400">{error}</p>
                <button 
                    onClick={fetchDashboardStats}
                    className="mt-4 px-4 py-2 bg-red-700 text-white rounded-lg hover:bg-red-600 transition"
                >
                    Retry
                </button>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <div className="mb-6 bg-gradient-to-r from-blue-900/40 to-indigo-900/40 p-6 rounded-xl border border-blue-800/30 shadow-lg">
                <h1 className="text-2xl font-bold text-white" id="superadmin-welcome-greeting">
                    Welcome back, <span className="text-indigo-400">{userData?.name || 'Super Admin'}</span>! <span className="font-mono bg-indigo-900/60 px-2 py-1 rounded text-blue-300 text-sm ml-2">{userData?.uniqueId || 'SUP001'}</span>
                </h1>
                <p className="text-gray-300 mt-2">Your super admin dashboard is ready for you. Today is {new Date().toLocaleDateString()}.</p>
            </div>
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">SuperAdmin Dashboard</h2>
                <button 
                    onClick={fetchDashboardStats}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                    <span className={loading ? 'animate-spin inline-block' : 'inline-block'}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                            <path d="M3 3v5h5"></path>
                            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path>
                            <path d="M16 21h5v-5"></path>
                        </svg>
                    </span> Refresh
                </button>
            </div>
            
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 p-6 rounded-lg border border-blue-800/30 shadow-lg">
                    <h3 className="text-blue-300 text-sm font-semibold uppercase">Total Users</h3>
                    <p className="text-4xl font-bold text-white mt-2">{stats.totalUsers}</p>
                    <p className="text-blue-300 text-sm mt-1">{stats.activeUsers} active users</p>
                </div>
                
                <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 p-6 rounded-lg border border-purple-800/30 shadow-lg">
                    <h3 className="text-purple-300 text-sm font-semibold uppercase">Pending Verifications</h3>
                    <p className="text-4xl font-bold text-white mt-2">{stats.pendingVerifications}</p>
                    <p className="text-purple-300 text-sm mt-1">Require attention</p>
                </div>
                
                <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/20 p-6 rounded-lg border border-indigo-800/30 shadow-lg">
                    <h3 className="text-indigo-300 text-sm font-semibold uppercase">Admin Users</h3>
                    <p className="text-4xl font-bold text-white mt-2">{stats.totalAdmins}</p>
                    <p className="text-indigo-300 text-sm mt-1">Platform administrators</p>
                </div>
                
                <div className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/20 p-6 rounded-lg border border-emerald-800/30 shadow-lg">
                    <h3 className="text-emerald-300 text-sm font-semibold uppercase">System Health</h3>
                    <p className="text-4xl font-bold text-white mt-2">{stats.systemHealth}</p>
                    <p className="text-emerald-300 text-sm mt-1">All systems operational</p>
                </div>
            </div>
            
            {/* Recent Activity */}
            <div className="bg-slate-800/50 rounded-lg border border-slate-700 shadow-lg overflow-hidden">
                <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
                    <span className="text-xs text-slate-400">Last 24 hours</span>
                </div>
                <div className="divide-y divide-slate-700/50">
                    {stats.recentActivities.map((activity: any) => (
                        <div key={activity.id} className="p-4 flex justify-between items-center hover:bg-slate-700/30 transition-colors">
                            <div>
                                <p className="text-white font-medium">{activity.action}</p>
                                <p className="text-sm text-slate-400">By {activity.user}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-slate-300">{new Date(activity.timestamp).toLocaleTimeString()}</p>
                                <p className={`text-xs font-medium px-2 py-1 rounded-full inline-block ${activity.status === 'Approved' ? 'bg-green-900/30 text-green-400' : activity.status === 'Rejected' ? 'bg-red-900/30 text-red-400' : 'bg-blue-900/30 text-blue-400'}`}>
                                    {activity.status}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="p-4 bg-indigo-900/30 rounded-lg border border-indigo-800/30 hover:bg-indigo-800/30 transition-colors text-left">
                    <h3 className="text-white font-semibold mb-1">Manage Admins</h3>
                    <p className="text-sm text-indigo-300">Add, remove or modify admin permissions</p>
                </button>
                
                <button className="p-4 bg-purple-900/30 rounded-lg border border-purple-800/30 hover:bg-purple-800/30 transition-colors text-left">
                    <h3 className="text-white font-semibold mb-1">System Settings</h3>
                    <p className="text-sm text-purple-300">Configure platform settings and preferences</p>
                </button>
                
                <button className="p-4 bg-blue-900/30 rounded-lg border border-blue-800/30 hover:bg-blue-800/30 transition-colors text-left">
                    <h3 className="text-white font-semibold mb-1">View Reports</h3>
                    <p className="text-sm text-blue-300">Access detailed analytics and reports</p>
                </button>
            </div>
        </div>
    );
};

// This component is already defined above, removing duplicate

const ProductInterestAnalytics: React.FC = () => {
    const [analyticsData, setAnalyticsData] = useState<any>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [productInterests, setProductInterests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);
    const [newDataIndicator, setNewDataIndicator] = useState(false);
    const [colorCycle, setColorCycle] = useState(0);
    const [hoveredData, setHoveredData] = useState<any>(null);
    const api = useApi();

    const fetchAnalyticsData = useCallback(async () => {
        // setLoading(true); // Removed to prevent shaking on refresh
        setError('');
        try {
            // Make API call to fetch real-time analytics data
            const result = await api('/api/analytics/superadmin', {
                method: 'GET',
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });

            console.log('Analytics data fetched:', result);
            setAnalyticsData(result.data);

            // Fetch products data
            const productsResponse = await fetch('/api/products', {
                headers: {
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('userInfo') || '{}').token}`
                }
            });

            if (productsResponse.ok) {
                const productsData = await productsResponse.json();
                setProducts(productsData.products || []);
            }

            // Fetch product interests data
            const interestsResponse = await fetch('/api/product-interest/', {
                headers: {
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('userInfo') || '{}').token}`
                }
            });

            if (interestsResponse.ok) {
                const interestsData = await interestsResponse.json();
                setProductInterests(interestsData.interests || []);
            }

            // Trigger visual effects for new data
            setNewDataIndicator(true);
            setColorCycle(prev => prev + 1);
            setTimeout(() => setNewDataIndicator(false), 3000);
        } catch (err: any) {
            console.error('Error fetching analytics data:', err);
            setError(err.message || 'Failed to fetch analytics data');
        } finally {
            setLoading(false);
        }
    }, [api]);
    
    useEffect(() => {
        fetchAnalyticsData();

        // Initialize WebSocket connection for real-time updates
        const socketRef = WebSocketClient;
        // Ensure WebSocket is connected for real-time updates
        try {
            const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token || '';
            if (token && !socketRef.isConnected()) {
                socketRef.connect(token).catch(err => console.error('WebSocket connect failed for ProductInterestAnalytics:', err));
            }
        } catch (e) {
            console.warn('Unable to initialize WebSocket token for ProductInterestAnalytics');
        }

        // Listen for product interest events
            const unsubscribeProductInterest = socketRef.on('product:interest:update', (data: any) => {
                console.log('Real-time product interest update received:', data);
                fetchAnalyticsData(); // Refresh data when product interest changes
            });

            // Listen for user registration events
            const unsubscribeUserRegistered = socketRef.on('user:registered', (data: any) => {
                console.log('Real-time user registration event received:', data);
                fetchAnalyticsData(); // Refresh data when new user registers
            });

            // Listen for user deletion events
            const unsubscribeUserDeleted = socketRef.on('user:deleted', (data: any) => {
                console.log('Real-time user deletion event received:', data);
                fetchAnalyticsData(); // Refresh data when user is deleted
            });

            // Listen for product creation/modification events
            const unsubscribeProductCreated = socketRef.on('product:created', (data: any) => {
                console.log('Real-time product creation event received:', data);
                fetchAnalyticsData(); // Refresh data when product is created
            });

            const unsubscribeProductUpdated = socketRef.on('product:updated', (data: any) => {
                console.log('Real-time product update event received:', data);
                fetchAnalyticsData(); // Refresh data when product is updated
            });

            const unsubscribeProductDeleted = socketRef.on('product:deleted', (data: any) => {
                console.log('Real-time product deletion event received:', data);
                fetchAnalyticsData(); // Refresh data when product is deleted
            });

            // Listen for any data modification events
            const unsubscribeDataModified = socketRef.on('data:modified', (data: any) => {
                console.log('Real-time data modification event received:', data);
                fetchAnalyticsData(); // Refresh when any data is modified
            });

            // Also refresh on any user activity as a fallback
            const unsubscribeUserActivity = socketRef.on('user_activity', (data: any) => {
                console.log('Real-time user activity event received:', data);
                fetchAnalyticsData();
            });


        // Set up auto-refresh interval as fallback (every 2 minutes for balanced updates)
        const interval = window.setInterval(() => {
            fetchAnalyticsData();
        }, 120000);

        setRefreshInterval(interval);

        // Clean up interval and WebSocket listeners on component unmount
        return () => {
            if (refreshInterval) {
                window.clearInterval(refreshInterval);
            }

            // Clean up WebSocket listeners
            unsubscribeProductInterest();
            unsubscribeUserRegistered();
            unsubscribeUserDeleted();
            unsubscribeProductCreated();
            unsubscribeProductUpdated();
            unsubscribeProductDeleted();
            unsubscribeDataModified();
            unsubscribeUserActivity();
        };
    }, [fetchAnalyticsData]);
    
    // Clean up interval when component unmounts
    useEffect(() => {
        return () => {
            if (refreshInterval) {
                window.clearInterval(refreshInterval);
            }
        };
    }, [refreshInterval]);
    
    if (loading && !analyticsData) {
        return (
            <div className="bg-[#0f172a] text-white p-6 rounded-lg flex justify-center items-center h-96">
                <div className="text-center">
                    <RefreshCw size={40} className="animate-spin mx-auto mb-4 text-blue-500" />
                    <p className="text-xl">Loading analytics data...</p>
                </div>
            </div>
        );
    }

    if (error && !analyticsData) {
        return (
            <div className="bg-[#0f172a] text-white p-6 rounded-lg">
                <div className="text-center p-10">
                    <div className="text-red-400 text-xl mb-2">Failed to load analytics data</div>
                    <div className="text-red-300 text-sm bg-red-900/20 p-3 rounded-md inline-block">
                        {error}
                    </div>
                    <div className="mt-4">
                        <button
                            onClick={fetchAnalyticsData}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 mx-auto"
                        >
                            <RefreshCw size={16} /> Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Use analyticsData if available, otherwise fallback to default values
    const {
        totalUsers = 0,
        totalProducts = 0,
        totalLikes = 0,
        totalViews = 0,
        activeUsers = 0,
        userTypeStats = [],
        likesByUserType = [],
        monthlyActivity = [],
        productsByUserType = [],
        productLikes = [],
        sourceDistribution = []
    } = analyticsData || {};
    
    // Format date for display
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString();
    };
    
    // Get month names for the trend chart
    const getMonthNames = () => {
        const months = [];
        const today = new Date();
        
        for (let i = 5; i >= 0; i--) {
            const month = new Date(today.getFullYear(), today.getMonth() - i, 1);
            months.push(month.toLocaleString('default', { month: 'short' }));
        }
        
        return months;
    };
    
    // Prepare trend data for the chart
    const prepareTrendData = () => {
        const monthNames = getMonthNames();
        const trendData = monthNames.map(month => {
            const found = monthlyActivity?.find((trend: any) => {
                const trendDate = new Date(trend._id + '-01');
                return trendDate.toLocaleString('default', { month: 'short' }) === month;
            });
            return found ? found.count : 0;
        });

        return { monthNames, trendData };
    };

    const { monthNames, trendData } = prepareTrendData();
    
    // Calculate the SVG path for the trend chart
    const calculateTrendPath = () => {
        if (trendData.length === 0) return '';
        
        const max = Math.max(...trendData, 1); // Avoid division by zero
        const width = 400;
        const height = 150;
        const padding = 10;
        const availableWidth = width - (padding * 2);
        const availableHeight = height - (padding * 2);
        
        const points = trendData.map((value, index) => {
            const x = padding + (index * (availableWidth / (trendData.length - 1 || 1)));
            const y = height - padding - ((value / max) * availableHeight);
            return [x, y];
        });
        
        return svgPath(points);
    };
    
    // Calculate the highest point in the trend for the circle indicator
    const calculateHighPoint = () => {
        if (trendData.length === 0) return { x: 0, y: 0, value: 0 };
        
        const max = Math.max(...trendData);
        const maxIndex = trendData.indexOf(max);
        const width = 400;
        const height = 150;
        const padding = 10;
        const availableWidth = width - (padding * 2);
        const availableHeight = height - (padding * 2);
        
        const x = padding + (maxIndex * (availableWidth / (trendData.length - 1 || 1)));
        const y = height - padding - ((max / Math.max(...trendData, 1)) * availableHeight);
        
        return { x, y, value: max };
    };
    
    // Helper functions for smooth line chart
    const line = (pointA: number[], pointB: number[]) => {
        const lengthX = pointB[0] - pointA[0];
        const lengthY = pointB[1] - pointA[1];
        return {
            length: Math.sqrt(Math.pow(lengthX, 2) + Math.pow(lengthY, 2)),
            angle: Math.atan2(lengthY, lengthX)
        };
    };

    const controlPoint = (current: number[], previous: number[] | undefined, next: number[] | undefined, reverse?: boolean) => {
        const p = previous || current;
        const n = next || current;
        const smoothing = 0.2;
        const o = line(p, n);
        const angle = o.angle + (reverse ? Math.PI : 0);
        const length = o.length * smoothing;
        const x = current[0] + Math.cos(angle) * length;
        const y = current[1] + Math.sin(angle) * length;
        return [x, y];
    };

    const bezierCommand = (point: number[], i: number, a: number[][]) => {
        const [cpsX, cpsY] = controlPoint(a[i - 1], a[i - 2], point);
        const [cpeX, cpeY] = controlPoint(point, a[i - 1], a[i + 1], true);
        return `C ${cpsX},${cpsY} ${cpeX},${cpeY} ${point[0]},${point[1]}`;
    };

    const svgPath = (points: number[][]) => {
        return points.reduce((acc, point, i, a) => 
            i === 0 ? `M ${point[0]},${point[1]}` : `${acc} ${bezierCommand(point, i, a)}`
        , '');
    }

    const trendPath = calculateTrendPath();
    const highPoint = calculateHighPoint();
    
    // Prepare source distribution data for the pie chart
    const prepareSourceData = () => {
        if (sourceDistribution.length === 0) {
            return [{ source: 'No Data', count: 1, percentage: 100 }];
        }
        
        const total = sourceDistribution.reduce((sum: number, item: any) => sum + item.count, 0);
        return sourceDistribution.map((item: any) => ({
            ...item,
            percentage: Math.round((item.count / total) * 100)
        }));
    };
    
    const sourceData = prepareSourceData();
    
    // Generate SVG for the pie chart
    const generatePieChart = () => {
        const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316'];
        let startAngle = 0;
        
        return sourceData.map((item: any, index: number) => {
            const percentage = item.percentage / 100;
            const endAngle = startAngle + percentage * 2 * Math.PI;
            
            // Calculate the SVG arc path
            const x1 = 50 + 40 * Math.cos(startAngle);
            const y1 = 50 + 40 * Math.sin(startAngle);
            const x2 = 50 + 40 * Math.cos(endAngle);
            const y2 = 50 + 40 * Math.sin(endAngle);
            
            const largeArcFlag = percentage > 0.5 ? 1 : 0;
            
            const pathData = [
                `M 50 50`,
                `L ${x1} ${y1}`,
                `A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                'Z'
            ].join(' ');
            
            const path = (
                <path 
                    key={item.source} 
                    d={pathData} 
                    fill={colors[index % colors.length]} 
                />
            );
            
            // Update the start angle for the next slice
            startAngle = endAngle;
            
            return path;
        });
    };
    
    // Label positioning is handled through CSS
    
    // Function to export analytics stats as CSV
    const exportAnalyticsStats = () => {
        // Prepare the data for CSV export
        const csvData = [
            // CSV Header
            ['Metric', 'Value', 'Description'],
            // Analytics data
            ['Total Users', totalUsers, 'Total registered users'],
            ['Total Products', totalProducts, 'Total products in platform'],
            ['Total Likes', totalLikes, 'Total product interests'],
            ['Active Users', activeUsers, 'Users active in last 24h'],
            // User type distribution
            [''],
            ['User Type Distribution'],
            ['User Type', 'Count', 'Percentage'],
            ...userTypeStats?.map((item: any) => [
                item._id || 'Unknown',
                item.count,
                `${((item.count / (totalUsers || 1)) * 100).toFixed(1)}%`
            ]) || [],
            // Source distribution
            [''],
            ['Interest Source Distribution'],
            ['Source', 'Count', 'Percentage'],
            ...sourceDistribution?.map((item: any) => [
                item.source || 'Unknown',
                item.count,
                `${((item.count / (sourceDistribution?.reduce((sum: number, s: any) => sum + s.count, 0) || 1)) * 100).toFixed(1)}%`
            ]) || []
        ];

        // Convert data to CSV format
        const csvContent = csvData.map(row => row.join(',')).join('\n');

        // Create a Blob with the CSV data
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

        // Create a download link and trigger the download
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', `analytics_stats_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    return (
        <div className={`bg-white text-gray-800 p-6 rounded-xl shadow-2xl transition-all duration-500 ${newDataIndicator ? 'animate-data-flash chart-glow' : ''}`}>
            <div className="flex justify-between items-center mb-8">
                <div className="new-data-indicator">
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Product Interest Analytics</h2>
                    <p className="text-gray-600 mt-1">Real-time insights and trends</p>
                    {newDataIndicator && (
                        <div className="text-green-600 text-sm mt-1 animate-pulse">
                            ✨ New data loaded!
                        </div>
                    )}
                </div>
                <div className="flex gap-3">
                    
                    <button
                        onClick={fetchAnalyticsData}
                        className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:from-indigo-700 hover:to-indigo-800 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                        disabled={loading}
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Refresh Data
                    </button>
                    <button
                        onClick={exportAnalyticsStats}
                        className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                    >
                        <FileText size={18} /> Export Stats
                    </button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border border-blue-200 hover:border-indigo-300 group">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-blue-600 text-sm font-medium">Total Users</h3>
                            <p className="text-4xl font-bold mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{totalUsers}</p>
                            <p className="text-xs text-gray-500 mt-1">{activeUsers} active users</p>
                            <div className="w-full bg-blue-200 rounded-full h-1 mt-3">
                                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-1 rounded-full animate-pulse" style={{width: '75%'}}></div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 p-3 rounded-xl group-hover:from-blue-500/30 group-hover:to-indigo-500/30 transition-all duration-300">
                            <User size={28} className="text-blue-500 group-hover:text-blue-400 transition-colors duration-300" />
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border border-green-200 hover:border-emerald-300 group">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-green-600 text-sm font-medium">Total Products</h3>
                            <p className="text-4xl font-bold mt-2 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">{totalProducts}</p>
                            <p className="text-xs text-gray-500 mt-1">Across all categories</p>
                            <div className="w-full bg-green-200 rounded-full h-1 mt-2">
                                <div className="bg-gradient-to-r from-green-500 to-emerald-600 h-1 rounded-full animate-pulse" style={{width: '85%'}}></div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-3 rounded-xl group-hover:from-green-500/30 group-hover:to-emerald-500/30 transition-all duration-300">
                            <Package size={28} className="text-green-500 group-hover:text-green-400 transition-colors duration-300" />
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border border-purple-200 hover:border-violet-300 group">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-purple-600 text-sm font-medium">Total Likes</h3>
                            <p className="text-4xl font-bold mt-2 bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">{totalLikes}</p>
                            <p className="text-xs text-gray-500 mt-1">Product interests</p>
                            <div className="w-full bg-purple-200 rounded-full h-1 mt-2">
                                <div className="bg-gradient-to-r from-purple-500 to-violet-600 h-1 rounded-full animate-pulse" style={{width: '65%'}}></div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-purple-500/20 to-violet-500/20 p-3 rounded-xl group-hover:from-purple-500/30 group-hover:to-violet-500/30 transition-all duration-300">
                            <Heart size={28} className="text-purple-500 group-hover:text-purple-400 transition-colors duration-300" />
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-red-50 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border border-orange-200 hover:border-red-300 group">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-orange-600 text-sm font-medium">Active Users</h3>
                            <p className="text-4xl font-bold mt-2 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">{activeUsers}</p>
                            <p className="text-xs text-gray-500 mt-1">Last 24 hours</p>
                            <div className="w-full bg-orange-200 rounded-full h-1 mt-2">
                                <div className="bg-gradient-to-r from-orange-500 to-red-600 h-1 rounded-full animate-pulse" style={{width: '55%'}}></div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 p-3 rounded-xl group-hover:from-orange-500/30 group-hover:to-red-500/30 transition-all duration-300">
                            <Activity size={28} className="text-orange-500 group-hover:text-orange-400 transition-colors duration-300" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Enhanced Side-by-side Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* User Type Distribution - Pie Chart */}
                <div className="chart-container bg-gradient-to-br from-[#0d1c32] to-[#1e293b] p-6 rounded-xl shadow-lg border border-gray-700/50 hover:shadow-xl transition-all duration-300">
                    <h4 className="font-bold text-white mb-4 flex items-center">
                        <PieChart className="mr-2 text-blue-400" size={20} />
                        User Type Distribution
                    </h4>
                    <div className="flex flex-col lg:flex-row items-center justify-between">
                        {/* Pie Chart */}
                        <div className="relative w-64 h-64 mb-4 lg:mb-0">
                            <svg viewBox="0 0 100 100" className="w-full h-full transform hover:scale-105 transition-transform duration-300">
                                {(() => {
                                    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#06b6d4'];
                                    let startAngle = 0;

                                    return userTypeStats?.slice(0, 6).map((userType: any, index: number) => {
                                        const percentage = (userType.count / (totalUsers || 1)) * 100;
                                        const endAngle = startAngle + (percentage / 100) * 2 * Math.PI;

                                        const x1 = 50 + 35 * Math.cos(startAngle);
                                        const y1 = 50 + 35 * Math.sin(startAngle);
                                        const x2 = 50 + 35 * Math.cos(endAngle);
                                        const y2 = 50 + 35 * Math.sin(endAngle);

                                        const largeArcFlag = percentage > 50 ? 1 : 0;

                                        const pathData = [
                                            `M 50 50`,
                                            `L ${x1} ${y1}`,
                                            `A 35 35 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                                            'Z'
                                        ].join(' ');

                                        const path = (
                                            <path
                                                key={userType._id || index}
                                                d={pathData}
                                                fill={colors[index % colors.length]}
                                                stroke="#fff"
                                                strokeWidth="1"
                                                className="hover:opacity-80 transition-all duration-300 cursor-pointer"
                                                onMouseEnter={() => setHoveredData(userType)}
                                                onMouseLeave={() => setHoveredData(null)}
                                                onClick={() => {
                                                    // Individual chart click - shows data without affecting other charts
                                                    alert(`User Type: ${userType._id}\nCount: ${userType.count}\nPercentage: ${percentage.toFixed(1)}%\n\nThis shows the distribution of registered users by type.`);
                                                    // Prevent event bubbling to avoid affecting other charts
                                                    event?.stopPropagation();
                                                }}
                                            />
                                        );

                                        startAngle = endAngle;
                                        return path;
                                    });
                                })()}
                                {/* Center circle for donut effect */}
                                <circle cx="50" cy="50" r="15" fill="white" />
                            </svg>
                        </div>

                        {/* Legend */}
                        <div className="flex-1 ml-4">
                            <div className="space-y-3">
                                {userTypeStats?.slice(0, 6).map((userType: any, index: number) => {
                                    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#06b6d4'];
                                    const percentage = (userType.count / (totalUsers || 1)) * 100;

                                    return (
                                        <div
                                            key={userType._id || index}
                                            className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                                            onMouseEnter={() => setHoveredData(userType)}
                                            onMouseLeave={() => setHoveredData(null)}
                                            onClick={() => {
                                                alert(`User Type: ${userType._id}\nCount: ${userType.count}\nPercentage: ${percentage.toFixed(1)}%\n\nClick to view detailed user analytics for this type.`);
                                                // Prevent event bubbling to avoid affecting other charts
                                                event?.stopPropagation();
                                            }}
                                        >
                                            <div className="flex items-center">
                                                <div
                                                    className="w-4 h-4 rounded mr-3"
                                                    style={{ backgroundColor: colors[index % colors.length] }}
                                                ></div>
                                                <span className="font-medium text-gray-700">{userType._id || 'Unknown'}</span>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-sm font-semibold text-gray-900">{userType.count} users</div>
                                                <div className="text-xs text-gray-500">{percentage.toFixed(1)}%</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Hover tooltip */}
                    {hoveredData && hoveredData._id && (
                        <div className="absolute z-20 bg-gray-900 text-white p-3 rounded-lg text-sm shadow-lg pointer-events-none">
                            <div className="font-semibold">{hoveredData._id}</div>
                            <div>Users: {hoveredData.count}</div>
                            <div>Percentage: {((hoveredData.count / (totalUsers || 1)) * 100).toFixed(1)}%</div>
                            <div className="text-xs text-gray-300 mt-1">Click for details</div>
                        </div>
                    )}
                </div>

                {/* Products by User Type - Bright Colored Bars */}
                <div className="chart-container bg-gradient-to-br from-[#0d1c32] to-[#1e293b] p-6 rounded-xl shadow-lg border border-gray-700/50 hover:shadow-xl transition-all duration-300">
                    <h4 className="font-bold text-white mb-4 flex items-center">
                        <BarChart2 className="mr-2 text-green-400" size={20} />
                        Products by User Type
                        <div className="ml-auto flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                            <span className="text-xs text-gray-300">Live</span>
                        </div>
                    </h4>
                    <div className="relative h-80">
                        <svg viewBox="0 0 400 300" className="w-full h-full">
                            <defs>
                                {/* Bright gradient colors for bars */}
                                <linearGradient id="hydroGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#10b981" stopOpacity="1" />
                                    <stop offset="100%" stopColor="#059669" stopOpacity="0.8" />
                                </linearGradient>
                                <linearGradient id="terraceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="1" />
                                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.8" />
                                </linearGradient>
                                <linearGradient id="agriGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="1" />
                                    <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.8" />
                                </linearGradient>
                                <linearGradient id="ecgGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#ec4899" stopOpacity="1" />
                                    <stop offset="100%" stopColor="#db2777" stopOpacity="0.8" />
                                </linearGradient>
                                <linearGradient id="medGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#f97316" stopOpacity="1" />
                                    <stop offset="100%" stopColor="#ea580c" stopOpacity="0.8" />
                                </linearGradient>
                                <linearGradient id="dschoolGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="1" />
                                    <stop offset="100%" stopColor="#0891b2" stopOpacity="0.8" />
                                </linearGradient>
                                <linearGradient id="hpsGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#84cc16" stopOpacity="1" />
                                    <stop offset="100%" stopColor="#65a30d" stopOpacity="0.8" />
                                </linearGradient>
                            </defs>

                            {/* Grid lines */}
                            <line x1="40" y1="20" x2="40" y2="250" stroke="#374151" strokeWidth="1" />
                            <line x1="40" y1="250" x2="360" y2="250" stroke="#374151" strokeWidth="1" />

                            {/* Horizontal grid lines */}
                            {[0, 1, 2, 3, 4].map(i => (
                                <line key={i} x1="40" y1={50 + i * 50} x2="360" y2={50 + i * 50} stroke="#374151" strokeWidth="0.5" strokeOpacity="0.3" />
                            ))}

                            {/* Real Product Count Bars */}
                            {(() => {
                                // Get actual product categories and counts from real data
                                const categoryCounts: { [key: string]: number } = {};

                                // Count products by category from actual data
                                products?.forEach((product: any) => {
                                    const category = product.category || 'Uncategorized';
                                    categoryCounts[category] = (categoryCounts[category] || 0) + 1;
                                });

                                // Convert to array format for chart
                                const barData = Object.entries(categoryCounts).map(([category, count], index) => ({
                                    label: category,
                                    count: count as number,
                                    index
                                }));

                                // If no products, show empty state
                                if (barData.length === 0) {
                                    barData.push({ label: 'No Products', count: 0, index: 0 });
                                }

                                const maxCount = Math.max(...barData.map(d => d.count), 1); // Ensure at least 1 for division
                                const barWidth = 35;
                                const spacing = Math.max(60, 400 / Math.max(barData.length, 1)); // Dynamic spacing

                                return (
                                    <>
                                        {/* Bars with real data */}
                                        {barData.map((item, index) => {
                                            const x = 60 + (index * spacing);
                                            const height = item.count > 0 ? (item.count / maxCount) * 180 : 5; // Minimum height for 0 values
                                            const y = 250 - height;

                                            return (
                                                <g key={item.label}>
                                                    <rect
                                                        x={x - barWidth/2}
                                                        y={y}
                                                        width={barWidth}
                                                        height={height}
                                                        fill={item.count > 0 ? `url(#${['hydroGradient', 'terraceGradient', 'agriGradient', 'ecgGradient', 'medGradient', 'dschoolGradient', 'hpsGradient'][index % 7]})` : '#6b7280'}
                                                        className="hover:brightness-110 transition-all duration-300 cursor-pointer hover:scale-105"
                                                        stroke="#fff"
                                                        strokeWidth="1"
                                                        onMouseEnter={() => setHoveredData(item)}
                                                        onMouseLeave={() => setHoveredData(null)}
                                                        onClick={() => {
                                                            // Individual chart click - shows real data without affecting other charts
                                                            alert(`${item.label}\nProducts: ${item.count}\nCategory: ${item.label}\n\nReal-time product count by category.`);
                                                            // Prevent event bubbling to avoid affecting other charts
                                                            event?.stopPropagation();
                                                        }}
                                                    />
                                                    {/* Bar value label */}
                                                    <text
                                                        x={x}
                                                        y={y - 8}
                                                        textAnchor="middle"
                                                        className="text-sm fill-white font-bold drop-shadow-lg"
                                                    >
                                                        {item.count}
                                                    </text>
                                                </g>
                                            );
                                        })}

                                        {/* X-axis labels */}
                                        {barData.map((item, index) => (
                                            <text
                                                key={item.label}
                                                x={60 + (index * spacing)}
                                                y={270}
                                                textAnchor="middle"
                                                className="text-xs fill-gray-300 font-medium"
                                                transform={`rotate(-45, ${60 + (index * spacing)}, 270)`}
                                            >
                                                {item.label}
                                            </text>
                                        ))}

                                        {/* Y-axis labels */}
                                        {[0, 1, 2, 3, 4].map(i => {
                                            const value = Math.round((maxCount / 4) * (4 - i));
                                            return (
                                                <text
                                                    key={i}
                                                    x="30"
                                                    y={55 + i * 50}
                                                    textAnchor="middle"
                                                    className="text-xs fill-gray-400"
                                                >
                                                    {value}
                                                </text>
                                            );
                                        })}
                                    </>
                                );
                            })()}
                        </svg>

                        {/* Hover tooltip */}
                        {hoveredData && hoveredData.label && (
                            <div className="absolute z-20 bg-gray-900 text-white p-3 rounded-lg text-sm shadow-lg pointer-events-none border border-gray-600">
                                <div className="font-semibold">{hoveredData.label}</div>
                                <div>Products: {hoveredData.count}</div>
                                <div>Tech Category: {hoveredData.label}</div>
                                <div className="text-xs text-gray-300 mt-1">Click for details</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Liked by User Type - Pie Chart */}
            <div className="chart-container bg-gradient-to-br from-[#0d1c32] to-[#1e293b] p-6 rounded-xl shadow-lg border border-gray-700/50 hover:shadow-xl transition-all duration-300 mb-8">
                <h4 className="font-bold text-white mb-4 flex items-center">
                    <Heart className="mr-2 text-pink-400" size={20} />
                    Liked by User Type
                </h4>
                <div className="flex flex-col lg:flex-row items-center justify-between">
                    {/* Pie Chart */}
                    <div className="relative w-64 h-64 mb-4 lg:mb-0">
                        <svg viewBox="0 0 100 100" className="w-full h-full">
                            {(() => {
                                const colors = ['#ec4899', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981'];
                                let startAngle = 0;

                                return likesByUserType?.slice(0, 5).map((userType: any, index: number) => {
                                    const percentage = (userType.count / (totalLikes || 1)) * 100;
                                    const endAngle = startAngle + (percentage / 100) * 2 * Math.PI;

                                    const x1 = 50 + 35 * Math.cos(startAngle);
                                    const y1 = 50 + 35 * Math.sin(startAngle);
                                    const x2 = 50 + 35 * Math.cos(endAngle);
                                    const y2 = 50 + 35 * Math.sin(endAngle);

                                    const largeArcFlag = percentage > 50 ? 1 : 0;

                                    const pathData = [
                                        `M 50 50`,
                                        `L ${x1} ${y1}`,
                                        `A 35 35 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                                        'Z'
                                    ].join(' ');

                                    const path = (
                                        <path
                                            key={userType._id || index}
                                            d={pathData}
                                            fill={colors[index % colors.length]}
                                            stroke="#fff"
                                            strokeWidth="1"
                                            className="hover:opacity-80 transition-all duration-300 cursor-pointer"
                                            onMouseEnter={() => setHoveredData(userType)}
                                            onMouseLeave={() => setHoveredData(null)}
                                            onClick={() => {
                                                // Individual chart click - shows data without affecting other charts
                                                alert(`User Type: ${userType._id}\nLikes: ${userType.count}\nPercentage: ${percentage.toFixed(1)}%\n\nShows user engagement by type.`);
                                                // Prevent event bubbling to avoid affecting other charts
                                                event?.stopPropagation();
                                            }}
                                        />
                                    );

                                    startAngle = endAngle;
                                    return path;
                                });
                            })()}
                            {/* Center circle for donut effect */}
                            <circle cx="50" cy="50" r="15" fill="white" />
                        </svg>
                    </div>

                    {/* Legend */}
                    <div className="flex-1 ml-4">
                        <div className="space-y-3">
                            {likesByUserType?.slice(0, 5).map((userType: any, index: number) => {
                                const colors = ['#ec4899', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981'];
                                const percentage = (userType.count / (totalLikes || 1)) * 100;

                                return (
                                    <div
                                        key={userType._id || index}
                                        className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                                        onMouseEnter={() => setHoveredData(userType)}
                                        onMouseLeave={() => setHoveredData(null)}
                                        onClick={() => {
                                            // Show detailed user type information
                                            alert(`User Type: ${userType._id}\nLikes: ${userType.count}\nPercentage: ${percentage.toFixed(1)}%\n\nShows user engagement by type.`);
                                            // Prevent event bubbling to avoid affecting other charts
                                            event?.stopPropagation();
                                        }}
                                    >
                                        <div className="flex items-center">
                                            <div
                                                className="w-4 h-4 rounded mr-3"
                                                style={{ backgroundColor: colors[index % colors.length] }}
                                            ></div>
                                            <span className="font-medium text-gray-700">{userType._id || 'Unknown'}</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-semibold text-gray-900">{userType.count} likes</div>
                                            <div className="text-xs text-gray-500">{percentage.toFixed(1)}%</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Hover tooltip */}
                {hoveredData && hoveredData._id && (
                    <div className="absolute z-20 bg-gray-900 text-white p-3 rounded-lg text-sm shadow-lg pointer-events-none">
                        <div className="font-semibold">User Type: {hoveredData._id}</div>
                        <div>Likes: {hoveredData.count}</div>
                        <div>Percentage: {((hoveredData.count / (totalLikes || 1)) * 100).toFixed(1)}%</div>
                        <div className="text-xs text-gray-300 mt-1">Click for details</div>
                    </div>
                )}
            </div>

            {/* Interest Trends (Last 6 Months) - Real-time */}
            <div className="chart-container bg-gradient-to-br from-[#0d1c32] to-[#1e293b] p-6 rounded-xl shadow-lg border border-gray-700/50 hover:shadow-xl transition-all duration-300 mb-8">
                <h4 className="font-bold text-white mb-4 flex items-center">
                    <TrendingUp className="mr-2 text-indigo-400" size={20} />
                    Interest Trends (Last 6 Months)
                    <div className="ml-auto flex items-center">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                        <span className="text-xs text-gray-300">Live</span>
                    </div>
                </h4>
                <div className="h-64 relative">
                    <svg viewBox="0 0 400 200" className="w-full h-full">
                        <defs>
                            <linearGradient id="trendGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
                                <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.6" />
                                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.4" />
                            </linearGradient>
                            <filter id="glow">
                                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                                <feMerge>
                                    <feMergeNode in="coloredBlur"/>
                                    <feMergeNode in="SourceGraphic"/>
                                </feMerge>
                            </filter>
                        </defs>

                        {/* Grid lines */}
                        <line x1="30" y1="20" x2="30" y2="160" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="2,2" />
                        <line x1="30" y1="160" x2="370" y2="160" stroke="#e5e7eb" strokeWidth="1" strokeDasharray="2,2" />

                        {/* Horizontal grid lines */}
                        {[0, 1, 2, 3, 4].map(i => (
                            <line key={i} x1="30" y1={20 + i * 35} x2="370" y2={20 + i * 35} stroke="#e5e7eb" strokeWidth="0.5" strokeOpacity="0.3" />
                        ))}

                        {/* Real Product Additions Trend Line */}
                        {(() => {
                            // Get last 6 months dynamically
                            const months: string[] = [];
                            const now = new Date();
                            for (let i = 5; i >= 0; i--) {
                                const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
                                months.push(month.toLocaleString('default', { month: 'short' }));
                            }

                            // Count actual products added by month from real data
                            const monthlyProductCounts = months.map((month, idx) => {
                                const targetMonth = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
                                const targetYear = targetMonth.getFullYear();
                                const targetMonthNum = targetMonth.getMonth();

                                // Count products created in this specific month
                                const count = products?.filter((product: any) => {
                                    const productDate = new Date(product.createdAt);
                                    return productDate.getFullYear() === targetYear &&
                                           productDate.getMonth() === targetMonthNum;
                                }).length || 0;

                                return count;
                            });

                            const max = Math.max(...monthlyProductCounts, 1); // Ensure at least 1 for division
                            const points = monthlyProductCounts.map((value, index) => {
                                const x = 30 + (index * 60);
                                const y = 160 - ((value / max) * 120);
                                return [x, y];
                            });

                            const pathData = points.map((point, i, a) =>
                                i === 0 ? `M ${point[0]},${point[1]}` : `L ${point[0]},${point[1]}`
                            ).join(' ');

                            return (
                                <>
                                    {/* Area under curve - only show if there's data */}
                                    {monthlyProductCounts.some(count => count > 0) && (
                                        <path d={`${pathData} L 370 160 L 30 160 Z`} fill="url(#trendGradient)" fillOpacity="0.2" />
                                    )}

                                    {/* Trend line - only show if there's data */}
                                    {monthlyProductCounts.some(count => count > 0) && (
                                        <path d={pathData} fill="none" stroke="url(#trendGradient)" strokeWidth="3" filter="url(#glow)" />
                                    )}

                                    {/* Data points with real product counts */}
                                    {points.map((point, index) => (
                                        <g key={index}>
                                            <circle
                                                cx={point[0]}
                                                cy={point[1]}
                                                r={monthlyProductCounts[index] > 0 ? "8" : "4"}
                                                fill={monthlyProductCounts[index] > 0 ? `hsl(${(index * 60) % 360}, 70%, 50%)` : "#6b7280"}
                                                className="hover:r-12 transition-all duration-300 cursor-pointer"
                                                filter={monthlyProductCounts[index] > 0 ? "url(#glow)" : ""}
                                                onMouseEnter={() => setHoveredData({month: months[index], value: monthlyProductCounts[index]})}
                                                onMouseLeave={() => setHoveredData(null)}
                                                onClick={() => {
                                                    // Individual chart click - shows real data without affecting other charts
                                                    alert(`${months[index]} ${now.getFullYear()}\nProducts Added: ${monthlyProductCounts[index]}\n\nReal product additions by month.`);
                                                    // Prevent event bubbling to avoid affecting other charts
                                                    event?.stopPropagation();
                                                }}
                                            />
                                            {monthlyProductCounts[index] > 0 && (
                                                <circle cx={point[0]} cy={point[1]} r="4" fill="white" />
                                            )}
                                        </g>
                                    ))}

                                    {/* Month labels */}
                                    {months.map((month, index) => (
                                        <text
                                            key={month}
                                            x={30 + (index * 60)}
                                            y={180}
                                            textAnchor="middle"
                                            className="text-xs fill-gray-500 hover:fill-gray-700 transition-colors cursor-default"
                                        >
                                            {month}
                                        </text>
                                    ))}
                                </>
                            );
                        })()}
                    </svg>

                    {hoveredData && hoveredData.month && (
                        <div className="absolute top-4 left-4 bg-white p-3 rounded-lg shadow-lg border">
                            <div className="font-semibold">{hoveredData.month}</div>
                            <div className="text-2xl font-bold text-blue-600">{hoveredData.value}</div>
                            <div className="text-sm text-gray-500">Product Interests</div>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                
                
                {/* Top Products by Likes */}
                <div className="bg-gradient-to-br from-[#1e293b] to-[#334155] p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700/50 hover:border-green-500/30">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-semibold text-green-300">Top Products by Engagement</h3>
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            <span className="text-xs text-gray-400">Live Updates</span>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {(() => {
                            // Calculate likes per product
                            const productLikesMap = new Map();
                            productInterests?.forEach((interest: any) => {
                                const productId = interest.product?._id || interest.productId;
                                const productName = interest.product?.name || 'Unknown Product';
                                const productCategory = interest.product?.category || 'N/A';
                                
                                if (productId) {
                                    if (!productLikesMap.has(productId)) {
                                        productLikesMap.set(productId, {
                                            name: productName,
                                            category: productCategory,
                                            likes: 0,
                                            users: []
                                        });
                                    }
                                    const productData = productLikesMap.get(productId);
                                    productData.likes += 1;
                                    productData.users.push({
                                        name: interest.user?.name || 'Unknown',
                                        userType: interest.user?.userType || 'User'
                                    });
                                }
                            });
                            
                            // Convert to array and sort by likes
                            const topProducts = Array.from(productLikesMap.values())
                                .sort((a, b) => b.likes - a.likes)
                                .slice(0, 5);
                            
                            return topProducts.length > 0 ? topProducts.map((product, index) => (
                                <div key={index} className="bg-gray-700/30 rounded-lg p-4 hover:bg-gray-600/30 transition-all duration-200">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h4 className="text-white font-medium">{product.name}</h4>
                                            <p className="text-gray-400 text-sm">{product.category}</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold text-green-400">{product.likes}</div>
                                            <div className="text-xs text-gray-400">likes</div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-1 mt-3">
                                        {product.users.slice(0, 4).map((user: any, userIdx: number) => (
                                            <div key={userIdx} className="flex items-center bg-blue-500/20 rounded-full px-2 py-1">
                                                <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs mr-1">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-xs text-blue-300">{user.name}</span>
                                            </div>
                                        ))}
                                        {product.users.length > 4 && (
                                            <div className="text-xs text-gray-400 px-2 py-1">
                                                +{product.users.length - 4} more
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-12">
                                    <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center mb-4 mx-auto">
                                        <Package size={24} className="text-gray-400" />
                                    </div>
                                    <p className="text-gray-400">No product engagement data available</p>
                                </div>
                            );
                        })()}
                    </div>
                </div>
                
                {/* User Engagement Summary */}
                <div className="bg-gradient-to-br from-[#1e293b] to-[#334155] p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-700/50 hover:border-purple-500/30">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-semibold text-purple-300">User Engagement Summary</h3>
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                            <span className="text-xs text-gray-400">Real-time</span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {(() => {
                            // Calculate user engagement stats
                            const userEngagement = new Map();
                            productInterests?.forEach((interest: any) => {
                                const userType = interest.user?.userType || 'Unknown';
                                if (!userEngagement.has(userType)) {
                                    userEngagement.set(userType, { count: 0, users: new Set() });
                                }
                                const engagement = userEngagement.get(userType);
                                engagement.count += 1;
                                engagement.users.add(interest.user?._id || 'unknown');
                            });
                            
                            return Array.from(userEngagement.entries()).map(([userType, data]) => (
                                <div key={userType} className="bg-gray-700/30 rounded-lg p-4">
                                    <div className="text-lg font-bold text-white">{data.count}</div>
                                    <div className="text-sm text-gray-300">{userType} Likes</div>
                                    <div className="text-xs text-gray-400 mt-1">{data.users.size} unique users</div>
                                </div>
                            ));
                        })()}
                    </div>
                </div>
            </div>
        </div>
    );
};

const KnowledgeInvestorDashboard: React.FC = () => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const api = useApi();
    
    const fetchKnowledgeInvestorStats = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            // Make API call to fetch real-time knowledge investor statistics
            const result = await api('/api/super-admin/knowledge-investor/stats', {
                method: 'GET',
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });
            
            console.log('Knowledge investor stats fetched:', result);
            setData(result);
        } catch (err: any) {
            console.error('Error fetching knowledge investor stats:', err);
            setError(err.message || 'Failed to fetch knowledge investor statistics');
            // Use mock data as fallback if API fails
            setData({
                totalMentors: 24,
                newMentors: 3,
                activeSessions: 12,
                knowledgeHours: 156
            });
        } finally {
            setLoading(false);
        }
    }, [api]);
    
    useEffect(() => {
        fetchKnowledgeInvestorStats();
        
        // Set up auto-refresh interval (every 5 minutes)
        const interval = window.setInterval(() => {
          fetchKnowledgeInvestorStats();
        }, 300000);
        
        // Clean up interval on component unmount
        return () => {
            window.clearInterval(interval);
        };
    }, [fetchKnowledgeInvestorStats]);
    
    if (loading && !data) {
        return (
            <div className="bg-slate-800 rounded-lg shadow-md border border-slate-700 p-6 flex justify-center items-center h-64">
                <div className="text-center">
                    <RefreshCw size={40} className="animate-spin mx-auto mb-4 text-indigo-500" />
                    <p className="text-xl text-white">Loading knowledge investor data...</p>
                </div>
            </div>
        );
    }
    
    if (error && !data) {
        return (
            <div className="bg-slate-800 rounded-lg shadow-md border border-slate-700 p-6">
                <div className="text-center p-10">
                    <div className="text-red-400 text-xl mb-2">Failed to load knowledge investor data</div>
                    <div className="text-red-300 text-sm bg-red-900/20 p-3 rounded-md inline-block">
                        {error}
                    </div>
                    <div className="mt-4">
                        <button 
                            onClick={fetchKnowledgeInvestorStats} 
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 mx-auto"
                        >
                            <RefreshCw size={16} /> Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }
    
    // Use data if available, otherwise fallback to default values
    const {
        totalMentors = 0,
        newMentors = 0,
        activeSessions = 0,
        knowledgeHours = 0
    } = data || {};
    
    return (
        <div className="bg-slate-800 rounded-lg shadow-md border border-slate-700 p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">Knowledge Investor Dashboard</h3>
                <button 
                    onClick={fetchKnowledgeInvestorStats} 
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-indigo-700 transition"
                    disabled={loading}
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh Data
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-indigo-900/30 p-4 rounded-lg">
                    <h4 className="text-lg font-semibold text-indigo-300 mb-2">Total Mentors</h4>
                    <p className="text-3xl font-bold text-white">{totalMentors}</p>
                    <p className="text-sm text-indigo-300 mt-1">+{newMentors} this month</p>
                </div>
                <div className="bg-purple-900/30 p-4 rounded-lg">
                    <h4 className="text-lg font-semibold text-purple-300 mb-2">Active Sessions</h4>
                    <p className="text-3xl font-bold text-white">{activeSessions}</p>
                    <p className="text-sm text-purple-300 mt-1">Ongoing mentorships</p>
                </div>
                <div className="bg-blue-900/30 p-4 rounded-lg">
                    <h4 className="text-lg font-semibold text-blue-300 mb-2">Knowledge Shared</h4>
                    <p className="text-3xl font-bold text-white">{knowledgeHours} hrs</p>
                    <p className="text-sm text-blue-300 mt-1">Total mentoring time</p>
                </div>
            </div>
            <p className="text-gray-400">Detailed analytics and management tools coming soon.</p>
        </div>
    );
};

// Queries Management Tab Component
const QueriesManagementTab: React.FC = () => {
  const [queries, setQueries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [selectedQuery, setSelectedQuery] = useState<any>(null);
  const [responseText, setResponseText] = useState('');
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const api = useApi();

  const fetchQueries = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      });

      if (filters.status) queryParams.append('status', filters.status);
      if (filters.priority) queryParams.append('priority', filters.priority);
      if (filters.category) queryParams.append('category', filters.category);

      const data = await api(`/api/queries/all?${queryParams}`);
      setQueries(data.queries || []);
      setTotalPages(data.pagination?.pages || 1);
      setCurrentPage(page);
    } catch (err: any) {
      console.error('Error fetching queries:', err);
      setError(err.message || 'Failed to fetch queries');
      setQueries([]);
    } finally {
      setLoading(false);
    }
  }, [api, filters]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await api('/api/queries/stats/overview');
      setStats(data);
    } catch (err: any) {
      console.error('Error fetching stats:', err);
    }
  }, [api]);

  useEffect(() => {
    fetchQueries();
    fetchStats();
    const interval = setInterval(() => {
      fetchQueries(currentPage);
      fetchStats();
    }, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [fetchQueries, fetchStats, currentPage]);

  const handleStatusChange = async (queryId: string, newStatus: string) => {
    try {
      await api(`/api/queries/${queryId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      fetchQueries(currentPage);
      fetchStats();
    } catch (err: any) {
      console.error('Error updating status:', err);
      alert('Failed to update query status');
    }
  };

  const handleAddResponse = async () => {
    if (!responseText.trim()) {
      alert('Please enter a response');
      return;
    }

    try {
      await api(`/api/queries/${selectedQuery._id}/response`, {
        method: 'POST',
        body: JSON.stringify({ response: responseText })
      });

      setShowResponseModal(false);
      setResponseText('');
      setSelectedQuery(null);
      fetchQueries(currentPage);
      fetchStats();
    } catch (err: any) {
      console.error('Error adding response:', err);
      alert('Failed to add response');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-500/20 text-blue-300';
      case 'in-progress': return 'bg-yellow-500/20 text-yellow-300';
      case 'responded': return 'bg-green-500/20 text-green-300';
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
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Queries Management</h2>
        <button
          onClick={() => {
            fetchQueries(currentPage);
            fetchStats();
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>{error}</p>
        </div>
      )}

      {/* Statistics Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="text-sm font-medium text-blue-600">Total Queries</h4>
            <p className="text-2xl font-bold text-blue-800">{stats.overview?.total || 0}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
            <h4 className="text-sm font-medium text-yellow-600">New</h4>
            <p className="text-2xl font-bold text-yellow-800">{stats.overview?.new || 0}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h4 className="text-sm font-medium text-green-600">Responded</h4>
            <p className="text-2xl font-bold text-green-800">{stats.overview?.responded || 0}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h4 className="text-sm font-medium text-gray-600">Closed</h4>
            <p className="text-2xl font-bold text-gray-800">{stats.overview?.closed || 0}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={filters.status}
            onChange={(e) => setFilters({...filters, status: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="new">New</option>
            <option value="in-progress">In Progress</option>
            <option value="responded">Responded</option>
            <option value="closed">Closed</option>
          </select>

          <select
            value={filters.priority}
            onChange={(e) => setFilters({...filters, priority: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => setFilters({...filters, category: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Categories</option>
            <option value="General">General</option>
            <option value="Technical">Technical</option>
            <option value="Financial">Financial</option>
            <option value="Legal">Legal</option>
            <option value="Marketing">Marketing</option>
            <option value="Operations">Operations</option>
            <option value="Investment">Investment</option>
          </select>
        </div>
      </div>

      {/* Queries Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <RefreshCw size={24} className="animate-spin mx-auto mb-2" />
                    <p>Loading queries...</p>
                  </td>
                </tr>
              ) : queries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    No queries found
                  </td>
                </tr>
              ) : (
                queries.map((query) => (
                  <tr key={query._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{query.user?.name || 'Unknown'}</div>
                        <div className="text-sm text-gray-500">{query.userType}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">{query.subject}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{query.category}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${getPriorityColor(query.priority)}`}>
                        {query.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={query.status}
                        onChange={(e) => handleStatusChange(query._id, e.target.value)}
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(query.status)}`}
                      >
                        <option value="new">New</option>
                        <option value="in-progress">In Progress</option>
                        <option value="responded">Responded</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(query.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => {
                          setSelectedQuery(query);
                          setShowResponseModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        Respond
                      </button>
                      <button
                        onClick={() => {
                          // Show full query details
                          alert(`Query Details:\n\nSubject: ${query.subject}\nMessage: ${query.message}\n\nResponses: ${query.responses?.length || 0}`);
                        }}
                        className="text-gray-600 hover:text-gray-900"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => fetchQueries(currentPage - 1)}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => fetchQueries(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Page <span className="font-medium">{currentPage}</span> of{' '}
                  <span className="font-medium">{totalPages}</span>
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => fetchQueries(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => fetchQueries(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Response Modal */}
      {showResponseModal && selectedQuery && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Respond to Query</h3>
              <button
                onClick={() => {
                  setShowResponseModal(false);
                  setSelectedQuery(null);
                  setResponseText('');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="mb-4">
              <h4 className="font-medium text-gray-900">{selectedQuery.subject}</h4>
              <p className="text-sm text-gray-600 mt-1">From: {selectedQuery.user?.name} ({selectedQuery.userType})</p>
              <p className="text-sm text-gray-500 mt-1">Category: {selectedQuery.category} | Priority: {selectedQuery.priority}</p>
            </div>

            <div className="mb-4">
              <h5 className="font-medium text-gray-900 mb-2">Original Message:</h5>
              <div className="bg-gray-50 p-3 rounded text-sm text-gray-700">
                {selectedQuery.message}
              </div>
            </div>

            {selectedQuery.responses && selectedQuery.responses.length > 0 && (
              <div className="mb-4">
                <h5 className="font-medium text-gray-900 mb-2">Previous Responses:</h5>
                <div className="space-y-2">
                  {selectedQuery.responses.map((response: any, index: number) => (
                    <div key={index} className="bg-blue-50 p-3 rounded text-sm">
                      <p className="text-gray-700">{response.response}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(response.respondedAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Response
              </label>
              <textarea
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your response..."
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowResponseModal(false);
                  setSelectedQuery(null);
                  setResponseText('');
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddResponse}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Send Response
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// SuperAdmin Query Form Component
const SuperAdminQueryForm: React.FC = () => {
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    targetUserType: 'all',
    priority: 'Medium',
    category: 'General'
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const api = useApi();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const queryData = {
        ...formData,
        queryType: 'superadmin_broadcast',
        targetUserType: formData.targetUserType,
        fromUserType: 'SuperAdmin'
      };

      const response = await api('/api/queries/superadmin/send', {
        method: 'POST',
        body: JSON.stringify(queryData)
      });

      if (response.success) {
        setSuccess(true);
        setFormData({
          subject: '',
          message: '',
          targetUserType: 'all',
          priority: 'Medium',
          category: 'General'
        });
        setTimeout(() => setSuccess(false), 3000);
      } else {
        throw new Error(response.message || 'Failed to send query');
      }
    } catch (err: any) {
      console.error('Error sending query:', err);
      setError(err.message || 'Failed to send query');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center gap-3 mb-6">
            <MessageCircle size={24} className="text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-800">Send Query to Users</h2>
          </div>

          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle size={20} className="text-green-600" />
                <span className="text-green-800 font-medium">Query sent successfully!</span>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2">
                <X size={20} className="text-red-600" />
                <span className="text-red-800">{error}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target User Type *
              </label>
              <select
                name="targetUserType"
                value={formData.targetUserType}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="all">All Users</option>
                <option value="Founder">Founders Only</option>
                <option value="Investor">Investors Only</option>
                <option value="Admin">Admins Only</option>
                <option value="Mentor">Mentors Only</option>
                <option value="Organization">Organizations Only</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter query subject"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message *
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your query message"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="General">General</option>
                  <option value="Technical">Technical</option>
                  <option value="Financial">Financial</option>
                  <option value="Legal">Legal</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Operations">Operations</option>
                  <option value="Investment">Investment</option>
                  <option value="Support">Support</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => setFormData({
                  subject: '',
                  message: '',
                  targetUserType: 'all',
                  priority: 'Medium',
                  category: 'General'
                })}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear Form
              </button>
              <button
                type="submit"
                disabled={loading || !formData.subject.trim() || !formData.message.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Send to User Type
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const FinanceInvestorDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const api = useApi();

  const fetchFinanceInvestorStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Make API call to fetch real-time finance investor statistics
      const result = await api('/api/super-admin/finance-investor/stats', {
        method: 'GET',
        headers: {
          'Cache-Control': 'no-cache'
        }
      });

      console.log('Finance investor stats fetched:', result);
      setData(result);
    } catch (err: any) {
      console.error('Error fetching finance investor stats:', err);
      setError(err.message || 'Failed to fetch finance investor statistics');
      // Use mock data as fallback if API fails
      setData({
        totalInvestors: 18,
        newInvestors: 2,
        activeInvestments: 7,
        totalFunding: '£2.4M'
      });
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchFinanceInvestorStats();

    // Set up auto-refresh interval (every 5 minutes)
    const interval = window.setInterval(() => {
      fetchFinanceInvestorStats();
    }, 300000);

    // Clean up interval on component unmount
    return () => {
      window.clearInterval(interval);
    };
  }, [fetchFinanceInvestorStats]);

  if (loading && !data) {
    return (
      <div className="bg-slate-800 rounded-lg shadow-md border border-slate-700 p-6 flex justify-center items-center h-64">
        <div className="text-center">
          <RefreshCw size={40} className="animate-spin mx-auto mb-4 text-green-500" />
          <p className="text-xl text-white">Loading finance investor data...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-slate-800 rounded-lg shadow-md border border-slate-700 p-6">
        <div className="text-center p-10">
          <div className="text-red-400 text-xl mb-2">Failed to load finance investor data</div>
          <div className="text-red-300 text-sm bg-red-900/20 p-3 rounded-md inline-block">
            {error}
          </div>
          <div className="mt-4">
            <button
              onClick={fetchFinanceInvestorStats}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 mx-auto"
            >
              <RefreshCw size={16} /> Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Use data if available, otherwise fallback to default values
  const {
    totalInvestors = 0,
    newInvestors = 0,
    activeInvestments = 0,
    totalFunding = '£0'
  } = data || {};

  return (
    <div className="bg-slate-800 rounded-lg shadow-md border border-slate-700 p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-white">Finance Investor Dashboard</h3>
        <button
          onClick={fetchFinanceInvestorStats}
          className="bg-green-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-green-700 transition"
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh Data
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-green-900/30 p-4 rounded-lg">
          <h4 className="text-lg font-semibold text-green-300 mb-2">Total Investors</h4>
          <p className="text-3xl font-bold text-white">{totalInvestors}</p>
          <p className="text-sm text-green-300 mt-1">+{newInvestors} this month</p>
        </div>
        <div className="bg-emerald-900/30 p-4 rounded-lg">
          <h4 className="text-lg font-semibold text-emerald-300 mb-2">Active Investments</h4>
          <p className="text-3xl font-bold text-white">{activeInvestments}</p>
          <p className="text-sm text-emerald-300 mt-1">Ongoing funding rounds</p>
        </div>
        <div className="bg-teal-900/30 p-4 rounded-lg">
          <h4 className="text-lg font-semibold text-teal-300 mb-2">Total Funding</h4>
          <p className="text-3xl font-bold text-white">{totalFunding}</p>
          <p className="text-sm text-teal-300 mt-1">Committed capital</p>
        </div>
      </div>
      <p className="text-gray-400">Detailed analytics and management tools coming soon.</p>
    </div>
  );
};


const SuperAdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState('userMgmt');
    const [userData, setUserData] = useState<any>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [showQueryModal, setShowQueryModal] = useState(false);
    const [selectedQuery, setSelectedQuery] = useState<any>(null);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedAdmin, setSelectedAdmin] = useState<any>(null);
    const api = useApi();
    const socketRef = useRef<typeof WebSocketClient | null>(null);

    const handleReconnect = async () => {
        try {
            const token = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : '';
            if (token && socketRef.current) {
                console.log('Attempting to reconnect SuperAdmin WebSocket...');
                setIsConnected(false);

                // Disconnect first if connected
                if (socketRef.current.isConnected()) {
                    socketRef.current.disconnect();
                }

                // Reconnect
                await socketRef.current.connect(token);
                console.log('SuperAdmin WebSocket reconnected successfully');
                setIsConnected(true);
            }
        } catch (error) {
            console.error('Failed to reconnect SuperAdmin WebSocket:', error);
            setIsConnected(false);
        }
    };

    const handleClearNotifications = () => {
        setNotifications([]);
    };

    // Query Management Functions
    const handleQueryApproval = async (query: any, approvalData: any) => {
        try {
            const response = await api(`/api/queries/${query._id}/approve`, {
                method: 'PUT',
                body: JSON.stringify(approvalData)
            });

            if (response.success) {
                alert('Query approved successfully!');
                setShowQueryModal(false);
                setSelectedQuery(null);
                window.dispatchEvent(new CustomEvent('refreshQueries'));
            } else {
                alert(`Failed to approve query: ${response.message}`);
            }
        } catch (error: any) {
            console.error('Error approving query:', error);
            alert(`Failed to approve query: ${error.message}`);
        }
    };

    const handleQueryRejection = async (query: any, rejectionReason: string) => {
        try {
            const response = await api(`/api/queries/${query._id}/reject`, {
                method: 'PUT',
                body: JSON.stringify({ rejectionReason })
            });

            if (response.success) {
                alert('Query rejected successfully!');
                setShowQueryModal(false);
                setSelectedQuery(null);
            } else {
                alert(`Failed to reject query: ${response.message}`);
            }
        } catch (error: any) {
            console.error('Error rejecting query:', error);
            alert(`Failed to reject query: ${error.message}`);
        }
    };

    const handleSendToUser = async (query: any, targetUserType: string) => {
        try {
            const response = await api(`/api/queries/${query._id}/send-to-user`, {
                method: 'PUT',
                body: JSON.stringify({ targetUserType })
            });

            if (response.success) {
                alert(`Query sent to ${targetUserType} successfully!`);
                setShowQueryModal(false);
                setSelectedQuery(null);
                // Trigger refresh without page reload
                window.dispatchEvent(new CustomEvent('refreshQueries'));
            } else {
                alert(`Failed to send query: ${response.message}`);
            }
        } catch (error: any) {
            console.error('Error sending query to user:', error);
            alert(`Failed to send query: ${error.message}`);
        }
    };

    const handleEditQuery = async (queryId: string, editData: any) => {
        try {
            const response = await api(`/api/queries/${queryId}/details`, {
                method: 'PUT',
                body: JSON.stringify(editData)
            });

            if (response.success || response.message) {
                alert('Query updated successfully!');
                setShowQueryModal(false);
                setSelectedQuery(null);
                // Trigger refresh without page reload
                window.dispatchEvent(new CustomEvent('refreshQueries'));
            } else {
                alert(`Failed to update query: ${response.message}`);
            }
        } catch (error: any) {
            console.error('Error updating query:', error);
            alert(`Failed to update query: ${error.message}`);
        }
    };

    // Task Management Functions
    const handleTaskAssignment = async (admin: any, taskData: any) => {
        try {
            const response = await api('/api/tasks', {
                method: 'POST',
                body: JSON.stringify({
                    ...taskData,
                    assignedTo: admin._id,
                    assignedBy: userData?._id
                })
            });

            if (response.success) {
                alert('Task assigned successfully!');
                setShowTaskModal(false);
                setSelectedAdmin(null);
            } else {
                alert(`Failed to assign task: ${response.message}`);
            }
        } catch (error: any) {
            console.error('Error assigning task:', error);
            alert(`Failed to assign task: ${error.message}`);
        }
    };

    useEffect(() => {
        // Initialize WebSocket connection for SuperAdmin
        const initializeWebSocket = async () => {
            try {
                const token = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : '';
                if (token && !socketRef.current) {
                    socketRef.current = WebSocketClient;

                    // Connect WebSocket if not already connected
                    if (!socketRef.current.isConnected()) {
                        console.log('Initializing SuperAdmin WebSocket connection...');
                        await socketRef.current.connect(token);
                        console.log('SuperAdmin WebSocket connection established successfully');
                        setIsConnected(true);
                    } else {
                        console.log('SuperAdmin WebSocket already connected');
                        setIsConnected(true);
                    }

                    // Listen for connection status changes
                    socketRef.current.on('connection', (data: any) => {
                        if (data.status === 'connected') {
                            console.log('SuperAdmin WebSocket connected');
                            setIsConnected(true);
                        } else if (data.status === 'disconnected') {
                            console.log('SuperAdmin WebSocket disconnected');
                            setIsConnected(false);
                        }
                    });

                    socketRef.current.on('error', (error: any) => {
                        console.error('SuperAdmin WebSocket error:', error);
                        setIsConnected(false);
                    });

                    // Listen for notifications
                    socketRef.current.on('notification', (data: any) => {
                        console.log('SuperAdmin notification received:', data);
                        // Add notification to state
                        setNotifications(prev => [{
                            id: Date.now(),
                            type: data.type || 'info',
                            message: data.message || 'New notification',
                            timestamp: new Date(),
                            data
                        }, ...prev.slice(0, 9)]); // Keep only last 10 notifications
                    });

                    // Listen for user activity
                    socketRef.current.on('user_activity', (data: any) => {
                        console.log('SuperAdmin user activity:', data);
                        // Handle user activity updates
                    });

                    // Listen for product interest updates
                    socketRef.current.on('product:interest:update', (data: any) => {
                        console.log('SuperAdmin product interest update:', data);
                        // Handle product interest updates
                    });
                }
            } catch (error) {
                console.error('Failed to initialize SuperAdmin WebSocket:', error);
                setIsConnected(false);
            }
        };

        // Fetch user data for welcome message
        const fetchUserData = async () => {
            try {
                const data = await api('/api/users/profile');
                setUserData(data);
            } catch (err) {
                console.error('Failed to fetch user data:', err);
            }
        };

        fetchUserData();
        initializeWebSocket();

        const openSettings = localStorage.getItem('openSettings');
        if (openSettings === 'true') {
            setActiveTab('settings');
            localStorage.removeItem('openSettings');
        }

        // Cleanup WebSocket on unmount
        return () => {
            if (socketRef.current) {
                console.log('Cleaning up SuperAdmin WebSocket connection');
                socketRef.current.disconnect();
                socketRef.current = null;
                setIsConnected(false);
            }
        };
    }, [api]);

    const renderActiveTab = () => {
        switch(activeTab) {
            case 'userMgmt': return <UsersManagementTab />;
            case 'adminMgmt': return <AdminManagementTab />;
            case 'zoom': return <ZoomCallsTab />;
            case 'analytics': return <WebsiteAnalyticsTab />;
            case 'settings': return <DashboardSettingsView />;
            case 'productQueries': return <ProductDisplay title="Product Display" showLikes={true} showActions={true} />;
            case 'productInterest': return <ProductInterestAnalytics />;
            case 'productManagement': return <ProductManagementTab />;
           
            case 'queries': return <AdminQueryManagement />;
            case 'sendQuery': return (
                <div className="p-6">
                    <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Send Query</h2>
                        <form className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Target User Type</label>
                                <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
                                    <option value="Founder">Founder</option>
                                    <option value="Investor">Investor</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                                <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Enter subject" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                                <textarea rows={4} className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Enter message"></textarea>
                            </div>
                            <button type="button" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Send Query</button>
                        </form>
                    </div>
                </div>
            );
            default: return <SuperAdminDashboardView userData={userData} />;
        }
    };

const ZoomCallsTab: React.FC = () => {
    const [meetings, setMeetings] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newMeeting, setNewMeeting] = useState({ topic: '', duration: 60, userEmail: '' });
    const api = useApi();

    const fetchMeetings = async () => {
        try {
            setLoading(true);
            const data = await api('/api/meetings');
            setMeetings(Array.isArray(data) ? data : []);
        } catch (err: any) {
            console.error('Error fetching meetings:', err);
        } finally {
            setLoading(false);
        }
    };

    const createMeeting = async () => {
        try {
            const response = await api('/api/meetings/create', {
                method: 'POST',
                body: JSON.stringify(newMeeting)
            });
            alert('Meeting created successfully!');
            setShowCreateForm(false);
            setNewMeeting({ topic: '', duration: 60, userEmail: '' });
            fetchMeetings();
        } catch (err: any) {
            alert(`Failed to create meeting: ${err.message}`);
        }
    };

    const sendMeetingLink = async (meetingId: string, email: string) => {
        try {
            await api(`/api/meetings/${meetingId}/send-link`, {
                method: 'POST',
                body: JSON.stringify({ email })
            });
            alert('Meeting link sent successfully!');
        } catch (err: any) {
            alert(`Failed to send link: ${err.message}`);
        }
    };

    useEffect(() => {
        fetchMeetings();
    }, []);

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Zoom Calls Management</h2>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowCreateForm(!showCreateForm)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                        {showCreateForm ? 'Cancel' : 'Create Meeting'}
                    </button>
                    <button
                        onClick={fetchMeetings}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                </div>
            </div>

            {showCreateForm && (
                <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-4">Create New Meeting</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input
                            type="text"
                            placeholder="Meeting Topic"
                            value={newMeeting.topic}
                            onChange={(e) => setNewMeeting({...newMeeting, topic: e.target.value})}
                            className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                        />
                        <input
                            type="number"
                            placeholder="Duration (minutes)"
                            value={newMeeting.duration}
                            onChange={(e) => setNewMeeting({...newMeeting, duration: parseInt(e.target.value)})}
                            className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                        />
                        <input
                            type="email"
                            placeholder="User Email (optional)"
                            value={newMeeting.userEmail}
                            onChange={(e) => setNewMeeting({...newMeeting, userEmail: e.target.value})}
                            className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                        />
                    </div>
                    <button
                        onClick={createMeeting}
                        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Create Meeting
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-2">Total Meetings</h3>
                    <p className="text-3xl font-bold text-indigo-400">{meetings.length}</p>
                </div>
                <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-2">Active</h3>
                    <p className="text-3xl font-bold text-green-400">
                        {meetings.filter(m => m.status === 'waiting' || m.status === 'started').length}
                    </p>
                </div>
                <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-2">Completed</h3>
                    <p className="text-3xl font-bold text-gray-400">
                        {meetings.filter(m => m.status === 'ended').length}
                    </p>
                </div>
            </div>

            <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
                <div className="p-4 border-b border-slate-700">
                    <h3 className="text-lg font-semibold text-white">Recent Meetings</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Topic</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Meeting ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Created</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                            {meetings.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                                        No meetings found
                                    </td>
                                </tr>
                            ) : (
                                meetings.map((meeting) => (
                                    <tr key={meeting._id} className="hover:bg-slate-700/50">
                                        <td className="px-6 py-4 text-white">
                                            {meeting.topic || 'Untitled Meeting'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-300 font-mono text-sm">
                                            {meeting.meetingId || meeting.id}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                meeting.status === 'waiting' ? 'bg-yellow-500/20 text-yellow-300' :
                                                meeting.status === 'started' ? 'bg-green-500/20 text-green-300' :
                                                meeting.status === 'ended' ? 'bg-gray-500/20 text-gray-300' :
                                                'bg-blue-500/20 text-blue-300'
                                            }`}>
                                                {meeting.status || 'unknown'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-300 text-sm">
                                            {new Date(meeting.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                {meeting.joinUrl && (
                                                    <a
                                                        href={meeting.joinUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                                                    >
                                                        Join
                                                    </a>
                                                )}
                                                <button
                                                    onClick={() => {
                                                        const email = prompt('Enter email to send meeting link:');
                                                        if (email) sendMeetingLink(meeting._id, email);
                                                    }}
                                                    className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                                                >
                                                    Send Link
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
    
    return (
        <div className="flex bg-[#1e293b] h-screen">
            <Sidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isConnected={isConnected}
                onReconnect={handleReconnect}
                notifications={notifications}
                onClearNotifications={handleClearNotifications}
            />
            <main className="flex-grow p-6 overflow-y-auto">
                {renderActiveTab()}
            </main>

            {/* Query Management Modal */}
            {showQueryModal && selectedQuery && (
                <QueryManagementModal
                    isOpen={showQueryModal}
                    onClose={() => {
                        setShowQueryModal(false);
                        setSelectedQuery(null);
                    }}
                    query={selectedQuery}
                    onApprove={(approvalData) => handleQueryApproval(selectedQuery, approvalData)}
                    onReject={(rejectionReason) => handleQueryRejection(selectedQuery, rejectionReason)}
                    onSendToUser={(targetUserType) => handleSendToUser(selectedQuery, targetUserType)}
                    onEdit={handleEditQuery}
                />
            )}

            {/* Task Management Modal */}
            {showTaskModal && selectedAdmin && (
                <TaskManagementModal
                    isOpen={showTaskModal}
                    onClose={() => {
                        setShowTaskModal(false);
                        setSelectedAdmin(null);
                    }}
                    admins={[selectedAdmin]}
                    onAssignTask={(taskData) => handleTaskAssignment(selectedAdmin, taskData)}
                />
            )}
        </div>
    );
};

// Zoom Meetings Management Tab
const ZoomMeetingsTab: React.FC = () => {
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateMeeting, setShowCreateMeeting] = useState(false);
  const [newMeeting, setNewMeeting] = useState({
    topic: '',
    startTime: '',
    duration: 60,
    userEmail: ''
  });
  const api = useApi();

  const fetchMeetings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api('/api/meetings');
      setMeetings(Array.isArray(data) ? data : data.meetings || []);
    } catch (err: any) {
      console.error('Error fetching meetings:', err);
      setError(err.message || 'Failed to fetch meetings');
      setMeetings([]);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchMeetings();
    const interval = setInterval(fetchMeetings, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [fetchMeetings]);

  const createMeeting = async () => {
    if (!newMeeting.topic || !newMeeting.startTime) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const meetingData = {
        title: newMeeting.topic,
        date: newMeeting.startTime.split('T')[0],
        time: newMeeting.startTime.split('T')[1],
        participants: newMeeting.userEmail ? [newMeeting.userEmail] : [],
        userEmail: newMeeting.userEmail
      };

      await api('/api/meetings/create', {
        method: 'POST',
        body: JSON.stringify(meetingData)
      });

      alert('Meeting created successfully!');
      setNewMeeting({ topic: '', startTime: '', duration: 60, userEmail: '' });
      setShowCreateMeeting(false);
      fetchMeetings();
    } catch (err: any) {
      console.error('Error creating meeting:', err);
      alert(`Failed to create meeting: ${err.message}`);
    }
  };

  const sendMeetingLink = async (meetingId: string, email: string) => {
    try {
      await api(`/api/meetings/${meetingId}/send-link`, {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      alert('Meeting link sent successfully!');
    } catch (err: any) {
      console.error('Error sending meeting link:', err);
      alert(`Failed to send meeting link: ${err.message}`);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-white">Zoom Meetings Management</h3>
        <div className="flex items-center gap-4">
          <ConnectionStatus />
          <button
            onClick={fetchMeetings}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            onClick={() => setShowCreateMeeting(!showCreateMeeting)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition"
          >
            {showCreateMeeting ? <X size={18}/> : <Video size={18}/>} 
            {showCreateMeeting ? 'Cancel' : 'Create Meeting'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-6">
          <p>Error: {error}</p>
        </div>
      )}

      {showCreateMeeting && (
        <div className="bg-slate-800 rounded-lg p-6 mb-6 border border-slate-700">
          <h4 className="text-lg font-semibold text-white mb-4">Create New Meeting</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Meeting Topic *"
              value={newMeeting.topic}
              onChange={(e) => setNewMeeting({...newMeeting, topic: e.target.value})}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
            />
            <input
              type="datetime-local"
              value={newMeeting.startTime}
              onChange={(e) => setNewMeeting({...newMeeting, startTime: e.target.value})}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
            />
            <input
              type="number"
              placeholder="Duration (minutes)"
              value={newMeeting.duration}
              onChange={(e) => setNewMeeting({...newMeeting, duration: parseInt(e.target.value) || 60})}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
            />
            <input
              type="email"
              placeholder="User Email (optional)"
              value={newMeeting.userEmail}
              onChange={(e) => setNewMeeting({...newMeeting, userEmail: e.target.value})}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
            />
          </div>
          <button
            onClick={createMeeting}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Create Meeting
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-2">Total Meetings</h3>
          <p className="text-3xl font-bold text-indigo-400">{meetings.length}</p>
        </div>
        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-2">Active</h3>
          <p className="text-3xl font-bold text-green-400">
            {meetings.filter(m => m.status === 'waiting' || m.status === 'started').length}
          </p>
        </div>
        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-2">Completed</h3>
          <p className="text-3xl font-bold text-gray-400">
            {meetings.filter(m => m.status === 'ended').length}
          </p>
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
        <div className="p-4 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-white">Recent Meetings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Topic</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Meeting ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {meetings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    No meetings found
                  </td>
                </tr>
              ) : (
                meetings.map((meeting) => (
                  <tr key={meeting._id} className="hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-white">
                      {meeting.topic || 'Untitled Meeting'}
                    </td>
                    <td className="px-6 py-4 text-gray-300 font-mono text-sm">
                      {meeting.meetingId || meeting.id}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        meeting.status === 'waiting' ? 'bg-yellow-500/20 text-yellow-300' :
                        meeting.status === 'started' ? 'bg-green-500/20 text-green-300' :
                        meeting.status === 'ended' ? 'bg-gray-500/20 text-gray-300' :
                        'bg-blue-500/20 text-blue-300'
                      }`}>
                        {meeting.status || 'unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-300 text-sm">
                      {new Date(meeting.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {meeting.joinUrl && (
                          <a
                            href={meeting.joinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                          >
                            Join
                          </a>
                        )}
                        <button
                          onClick={() => {
                            const email = prompt('Enter email to send meeting link:');
                            if (email) sendMeetingLink(meeting._id, email);
                          }}
                          className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                        >
                          Send Link
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default SuperAdminDashboard;
export { SuperAdminDashboard };