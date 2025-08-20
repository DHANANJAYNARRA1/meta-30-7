import React, { useState, useEffect } from 'react';
import { Users, Package, Heart, Activity } from 'lucide-react';
import axios from 'axios';

interface AnalyticsData {
  userTypeStats: Array<{
    _id: string;
    count: number;
    users: Array<{
      name: string;
      email: string;
      createdAt: string;
    }>;
  }>;
  monthlyActivity: Array<{
    _id: {
      year: number;
      month: number;
    };
    count: number;
  }>;
  productsByUserType: Array<{
    _id: string;
    count: number;
    products: Array<{
      name: string;
      category: string;
      id: string;
    }>;
  }>;
  productLikes: Array<{
    productId: string;
    likes: number;
    userDetails: Array<{
      name: string;
      userType: string;
      email: string;
    }>;
  }>;
  activityBreakdown: Array<{
    _id: string;
    count: number;
    users: Array<{
      userId: string;
      details: any;
    }>;
  }>;
  platformReach: Array<{
    _id: string;
    count: number;
    products: string[];
  }>;
  summary: {
    totalUsers: number;
    activeUsers: number;
    totalProducts: number;
    totalInterests: number;
  };
}

const AnalyticsDashboard: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const userInfo = localStorage.getItem('userInfo');
        if (!userInfo) {
          throw new Error('User not authenticated');
        }

        const { token } = JSON.parse(userInfo);
        const response = await axios.get('/api/analytics/superadmin', {
          headers: { Authorization: `Bearer ${token}` },
        });

        setAnalyticsData(response.data.data);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching analytics:', err);
        setError(err.message || 'Failed to fetch analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();

    // Refresh analytics every 30 seconds
    const interval = setInterval(fetchAnalytics, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        <p>Error: {error}</p>
      </div>
    );
  }

  if (!analyticsData) {
    return <div>No analytics data available</div>;
  }

  function formatMonth(month: number): React.ReactNode {
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return monthNames[month - 1] || `M${month}`;
  }

  return (
    <div className="p-6 bg-[#f0f2f5] space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.summary.totalUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Users (24h)</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.summary.activeUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.summary.totalProducts}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <Heart className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Interests</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.summary.totalInterests}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly User Activity Line Chart */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Monthly User Activity</h2>
        <div className="h-64 flex items-end justify-between space-x-2">
          {analyticsData.monthlyActivity.map((month, index) => {
            const maxCount = Math.max(...analyticsData.monthlyActivity.map((m) => m.count));
            const height = (month.count / maxCount) * 100;

            return (
              <div
                key={`${month._id.year}-${month._id.month}`}
                className="flex-1 bg-blue-500 rounded-t hover:bg-blue-600 transition-colors cursor-pointer relative group"
                style={{ height: `${height}%` }}
              >
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {month._id.month}/{month._id.year}: {month.count} users
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-2">
          {analyticsData.monthlyActivity.map((month) => (
            <span key={`${month._id.year}-${month._id.month}`}>
              {formatMonth(month._id.month)} {month._id.year}
            </span>
          ))}
        </div>
      </div>

      {/* Static Bar Chart */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Static Bar Chart</h2>
        <div className="h-40 flex items-end justify-between space-x-1">
          {[10, 20, 30, 40, 50].map((value, index) => (
            <div
              key={index}
              className="flex-1 bg-green-400 rounded-t hover:bg-green-500 transition-colors cursor-pointer relative group"
              style={{ height: `${value}%` }}
            >
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-gray-700 text-white text-xs px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {value}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;