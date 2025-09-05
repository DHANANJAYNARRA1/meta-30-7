import React, { useState, useEffect } from 'react';
import { RefreshCw, Check, X, Eye, MessageCircle, Heart, Package } from 'lucide-react';
import axios from 'axios';

interface ProductInterest {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    userType: string;
  };
  product: {
    _id: string;
    name: string;
    category: string;
  };
  status: string;
  source: string;
  createdAt: string;
  details?: any;
}

interface ProductQueriesProps {
  title?: string;
}

const ProductQueries: React.FC<ProductQueriesProps> = ({ title = "Product Queries" }) => {
  const [queries, setQueries] = useState<ProductInterest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedQuery, setSelectedQuery] = useState<ProductInterest | null>(null);
  const [responseText, setResponseText] = useState('');
  const [respondLoading, setRespondLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [likedProducts, setLikedProducts] = useState<string[]>([]);
  const [likeCounts, setLikeCounts] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    const fetchQueries = async () => {
      try {
        setLoading(true);
        const userInfo = localStorage.getItem('userInfo');
        if (!userInfo) {
          throw new Error('Authentication required');
        }

        const { token } = JSON.parse(userInfo);
        const response = await axios.get('/api/product-interest', {
          headers: { Authorization: `Bearer ${token}` }
        });

        setQueries(response.data.interests || []);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching product queries:', err);
        setError(err.message || 'Failed to fetch product queries');
      } finally {
        setLoading(false);
      }
    };

    fetchQueries();
  }, [refreshTrigger]);

  // Fetch products and like data
  useEffect(() => {
    const fetchProductsAndLikes = async () => {
      try {
        const userInfo = localStorage.getItem('userInfo');
        if (!userInfo) return;

        const { token } = JSON.parse(userInfo);

        // Fetch all products
        const productsResponse = await axios.get('/api/products', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProducts(productsResponse.data.products || []);

        // Fetch user's liked products
        const likesResponse = await axios.get('/api/product-interest/my-interests', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const likedProductIds = likesResponse.data.interests?.map((interest: any) =>
          interest.product?.name || interest.product
        ) || [];
        setLikedProducts(likedProductIds);

        // Initialize like counts
        const counts: { [key: string]: number } = {};
        productsResponse.data.products?.forEach((product: any) => {
          counts[product.name] = product.interestCount || 0;
        });
        setLikeCounts(counts);

      } catch (err: any) {
        console.error('Error fetching products and likes:', err);
      }
    };

    fetchProductsAndLikes();
  }, []);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleLike = async (productId: string) => {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) {
      alert('Authentication required');
      return;
    }

    const { token } = JSON.parse(userInfo);
    const isCurrentlyLiked = likedProducts.includes(productId);

    try {
      if (isCurrentlyLiked) {
        // Unlike the product
        await axios.delete(`/api/product-interest/${productId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLikedProducts(prev => prev.filter(id => id !== productId));
        setLikeCounts(prev => ({
          ...prev,
          [productId]: Math.max(0, (prev[productId] || 0) - 1)
        }));
      } else {
        // Like the product
        await axios.post('/api/product-interest/log', {
          product: productId,
          category: products.find(p => p.name === productId)?.category || 'General',
          source: 'SuperAdminDashboard'
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLikedProducts(prev => [...prev, productId]);
        setLikeCounts(prev => ({
          ...prev,
          [productId]: (prev[productId] || 0) + 1
        }));
      }
    } catch (error) {
      console.error('Error updating like:', error);
      alert('Failed to update like. Please try again.');
    }
  };

  const handleStatusChange = async (queryId: string, newStatus: string) => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) {
        throw new Error('Authentication required');
      }

      const { token } = JSON.parse(userInfo);
      await axios.put(`/api/product-interest/${queryId}`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update local state
      setQueries(prev => prev.map(query => 
        query._id === queryId ? { ...query, status: newStatus } : query
      ));
    } catch (err: any) {
      console.error('Error updating query status:', err);
      alert('Failed to update query status');
    }
  };

  const handleSendResponse = async () => {
    if (!selectedQuery || !responseText.trim()) return;

    try {
      setRespondLoading(true);
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) {
        throw new Error('Authentication required');
      }

      const { token } = JSON.parse(userInfo);
      
      // Send query response using the query API
      await axios.post(`/api/queries/${selectedQuery._id}/response`, {
        response: responseText
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update query status to responded
      await axios.put(`/api/queries/${selectedQuery._id}/status`, { 
        status: 'responded' 
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update local state
      setQueries(prev => prev.map(query => 
        query._id === selectedQuery._id ? { ...query, status: 'responded' } : query
      ));

      // Reset form
      setSelectedQuery(null);
      setResponseText('');
      alert('Response sent successfully to user dashboard');
    } catch (err: any) {
      console.error('Error sending response:', err);
      alert('Failed to send response');
    } finally {
      setRespondLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading && queries.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        <button
          onClick={handleRefresh}
          className="p-2 text-gray-600 hover:text-gray-800 rounded-full hover:bg-gray-100 transition-colors"
          title="Refresh queries"
        >
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {selectedQuery ? (
        <div className="mb-6 bg-gray-50 p-6 rounded-lg">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">
                Respond to Query: {selectedQuery.product.name}
              </h3>
              <p className="text-sm text-gray-600">
                From: {selectedQuery.user.name} ({selectedQuery.user.email})
              </p>
            </div>
            <button
              onClick={() => setSelectedQuery(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="mb-4">
            <label htmlFor="response" className="block text-sm font-medium text-gray-700 mb-1">
              Your Response
            </label>
            <textarea
              id="response"
              rows={4}
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Write your response to the user..."
            />
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setSelectedQuery(null)}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSendResponse}
              disabled={!responseText.trim() || respondLoading}
              className={`px-4 py-2 rounded-md text-white transition-colors flex items-center ${!responseText.trim() || respondLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              <MessageCircle size={16} className="mr-1" />
              {respondLoading ? 'Sending...' : 'Send Response'}
            </button>
          </div>
        </div>
      ) : null}

      {queries.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <p>No product queries available at the moment.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {queries.map((query) => (
                <tr key={query._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="ml-0">
                        <div className="text-sm font-medium text-gray-900">{query.user.name}</div>
                        <div className="text-sm text-gray-500">{query.user.email}</div>
                        <div className="text-xs text-gray-500">{query.user.userType}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{query.product.name}</div>
                    <div className="text-xs text-gray-500">{query.product.category}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{formatDate(query.createdAt)}</div>
                    <div className="text-xs text-gray-500">Source: {query.source}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(query.status)}`}>
                      {query.status || 'pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedQuery(query)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Respond"
                      >
                        <MessageCircle size={18} />
                      </button>
                      <button
                        onClick={() => handleStatusChange(query._id, 'completed')}
                        className="text-green-600 hover:text-green-900"
                        title="Mark as completed"
                      >
                        <Check size={18} />
                      </button>
                      <button
                        onClick={() => handleStatusChange(query._id, 'dismissed')}
                        className="text-red-600 hover:text-red-900"
                        title="Dismiss"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Products Display Section */}
      <div className="mt-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800 flex items-center">
            <Package size={20} className="mr-2" />
            All Products ({products.length})
          </h3>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Package size={48} className="mx-auto mb-4 opacity-50" />
            <p>No products available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const productId = product.name;
              const isLiked = likedProducts.includes(productId);
              const likeCount = likeCounts[productId] || 0;

              return (
                <div key={product._id || productId} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border border-gray-100">
                  <div className="h-48 overflow-hidden">
                    <img
                      src={product.imageUrl || '/images/placeholder.svg'}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = '/images/placeholder.svg';
                      }}
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-lg font-semibold text-gray-800">{product.name}</h4>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {product.category}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {product.description || 'No description available'}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleLike(productId)}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
                            isLiked
                              ? 'bg-red-100 text-red-600 hover:bg-red-200'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <Heart size={16} className={isLiked ? 'fill-current' : ''} />
                          <span className="text-sm font-medium">{likeCount}</span>
                        </button>
                      </div>
                      <div className="text-xs text-gray-500">
                        {product.viewCount || 0} views
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'responded':
      return 'bg-blue-100 text-blue-800';
    case 'dismissed':
      return 'bg-red-100 text-red-800';
    case 'pending':
    default:
      return 'bg-yellow-100 text-yellow-800';
  }
};

export default ProductQueries;