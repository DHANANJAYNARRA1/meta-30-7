import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Settings, LogOut, FileText, Users, Calendar, CheckSquare, ExternalLink, Package, Home, Plus } from 'lucide-react';

interface UserData {
  name?: string;
  email?: string;
  profileImage?: string;
  [key: string]: any;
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
    { id: 'pitch-deck', name: 'Pitch Deck', icon: <FileText size={18} /> },
    { id: 'investors', name: 'Investors', icon: <Users size={18} /> },
    { id: 'meetings', name: 'Meetings', icon: <Calendar size={18} /> },
    { id: 'tasks', name: 'Tasks', icon: <CheckSquare size={18} /> },
    { id: 'products', name: 'Browse Products', icon: <Package size={18} /> },
    { id: 'add-product', name: 'Add Product', icon: <Plus size={18} /> },
  ];
  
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
        <p className="text-xs text-gray-400">Founder</p>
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
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api('/api/users/profile');
      setUserData(data || { name: 'Founder', _id: 'FD-001' });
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
        <div className="text-center">
          <p className="text-gray-600">Loading your dashboard...</p>
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mt-4"></div>
        </div>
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
        <h1 className="text-2xl font-bold text-gray-800" id="founder-welcome-greeting">
          Welcome back, {userData?.name || 'Founder'}! <span className="text-blue-600">#{userData?._id || 'FD-001'}</span>
        </h1>
        <p className="text-gray-600">Your founder dashboard is ready for you.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">Profile Overview</h3>
          <p className="text-gray-700">
            {userData?.name || 'Founder'}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Last login: {new Date().toLocaleDateString()}
          </p>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-green-800 mb-2">Startup Progress</h3>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div className="bg-green-600 h-2.5 rounded-full" style={{ width: '45%' }}></div>
          </div>
          <p className="text-sm text-gray-500 mt-2">Profile completion: 45%</p>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-purple-800 mb-2">Investor Connections</h3>
          <p className="text-2xl font-bold text-purple-600">3</p>
          <p className="text-sm text-gray-500">Active investor connections</p>
        </div>
      </div>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Featured Products</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ProductCard 
            name="Hydroponics Revolution"
            category="AgriTech"
            description="Advanced soilless growing systems for sustainable agriculture. Increases crop yield by up to 3x while using 90% less water."
            imageUrl="/images/hydroponics.jpg"
          />
          <ProductCard 
            name="ECG Smart Monitor"
            category="HealthTech"
            description="AI-powered electrocardiogram monitoring systems. Provides real-time heart health data to users and doctors."
            imageUrl="/images/ecg-monitor-detail.jpg"
          />
          <ProductCard 
            name="Decentralized Finance Hub"
            category="FinTech"
            description="A comprehensive platform for accessing decentralized financial services without intermediaries."
            imageUrl="/images/finance-hub.jpg"
          />
        </div>
      </div>
      
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Activity</h2>
        <div className="border rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date().toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Profile updated</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Completed</span>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(Date.now() - 86400000).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Investor meeting scheduled</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Pending</span>
                </td>
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(Date.now() - 172800000).toLocaleDateString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">Product milestone reached</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Completed</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Product Card Component
interface ProductCardProps {
  name: string;
  category: string;
  description: string;
  imageUrl: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ name, category, description, imageUrl }) => {
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = '/images/placeholder.svg';
  };

  const api = useApi();
  const [loading, setLoading] = useState(false);
  
  const handleShowInterest = async () => {
    try {
      setLoading(true);
      await api('/api/product-interests/log', {
        method: 'POST',
        body: JSON.stringify({
          productName: name,
          productCategory: category,
          source: 'Platform',
          details: { description, viewedFrom: 'FounderDashboard' }
        })
      });
      alert(`Interest in ${name} has been recorded!`);
    } catch (error) {
      console.error('Failed to log product interest:', error);
      alert('Failed to record your interest. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="h-48 overflow-hidden">
        <img 
          src={imageUrl} 
          alt={name} 
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          onError={handleImageError}
        />
      </div>
      <div className="p-4">
        <span className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 mb-2">
          {category}
        </span>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{name}</h3>
        <p className="text-sm text-gray-600 mb-4">{description}</p>
        <div className="flex justify-between items-center">
          <button 
            onClick={handleShowInterest}
            disabled={loading}
            className={`px-3 py-1.5 text-white text-sm font-medium rounded transition-colors ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
          >
            {loading ? 'Processing...' : 'Show Interest'}
          </button>
          <button className="text-blue-600 hover:text-blue-800 flex items-center text-sm">
            <span className="mr-1">Details</span>
            <ExternalLink size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

const AddProductView: React.FC = () => {
  const api = useApi();
  const [productData, setProductData] = useState<{ name: string; description: string; image: File | null }>({
    name: '',
    description: '',
    image: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('name', productData.name);
      formData.append('description', productData.description);
      if (productData.image) {
        formData.append('image', productData.image);
      }

      await api('/api/products/create', {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data' },
        body: formData as any,
      });

      alert('Product created successfully!');
      setProductData({ name: '', description: '', image: null });
    } catch (err: any) {
      setError(err.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Add New Product</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <label className="block mb-2">
        Product Name:
        <input
          type="text"
          value={productData.name}
          onChange={(e) => setProductData({ ...productData, name: e.target.value })}
          className="w-full p-2 border rounded"
          required
        />
      </label>
      <label className="block mb-2">
        Description:
        <textarea
          value={productData.description}
          onChange={(e) => setProductData({ ...productData, description: e.target.value })}
          className="w-full p-2 border rounded"
          required
        />
      </label>
      <label className="block mb-2">
        Image:
        <input
          type="file"
          onChange={(e) => setProductData({ ...productData, image: e.target.files?.[0] ?? null })}
          className="w-full p-2 border rounded"
        />
      </label>
      <button
        type="submit"
        className="w-full bg-blue-500 text-white p-2 rounded mt-4 hover:bg-blue-600"
        disabled={loading}
      >
        {loading ? 'Creating...' : 'Create Product'}
      </button>
    </form>
  );
};

export const FounderDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState('dashboard');
  
  useEffect(() => {
    if (activeView === 'settings') {
      localStorage.setItem('openSettings', 'true');
    } else {
      localStorage.removeItem('openSettings');
    }
  }, [activeView]);
  
  return (
    <div className="flex">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-grow p-6">
        {activeView === 'dashboard' && <MainDashboardView />}
        {activeView === 'add-product' && <AddProductView />}
        {/* Other views can be added here */}
      </main>
    </div>
  );
};

export default FounderDashboard;