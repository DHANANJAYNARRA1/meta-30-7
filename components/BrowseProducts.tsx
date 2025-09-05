import React, { useState, useEffect } from 'react';
import { Heart, Eye, Filter, Search, User, MapPin, DollarSign, MessageSquare, History, UserCheck, X } from 'lucide-react';
import axios from 'axios';
import InvestorProfileDisplay from './InvestorProfileDisplay';
import QueryHistoryModal from './QueryHistoryModal';
import MutualQuerySystem from './MutualQuerySystem';

interface Product {
  _id: string;
  name: string;
  category: string;
  description: string;
  logoUrl?: string;
  imageUrl?: string;
  likeCount: number;
  viewCount: number;
  pitchDeck?: {
    startupName: string;
    tagline: string;
    roundType: string;
    fundingAsk: string;
  };
  addedBy: {
    _id: string;
    name: string;
    userType: string;
    categories: string[];
    interests: string[];
    industryFocus?: string;
    fundingStage?: string;
  };
  createdAt: string;
}

interface BrowseProductsProps {
  userType: 'Founder' | 'Investor' | 'Mentor' | 'Organization';
  onViewDetail: (product: Product) => void;
}

const BrowseProducts: React.FC<BrowseProductsProps> = ({ userType, onViewDetail }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedRoundType, setSelectedRoundType] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [likedProducts, setLikedProducts] = useState<Set<string>>(new Set());
  const [selectedInvestor, setSelectedInvestor] = useState<string | null>(null);
  const [showQueryHistory, setShowQueryHistory] = useState(false);
  const [showQueryForm, setShowQueryForm] = useState(false);
  const [selectedProductForQuery, setSelectedProductForQuery] = useState<Product | null>(null);
  const [investorFilter, setInvestorFilter] = useState('');
  const [receivedQueries, setReceivedQueries] = useState<any[]>([]);
  const [showReceivedQueries, setShowReceivedQueries] = useState(false);

  const categories = ['Agritech', 'Healthtech', 'Fintech', 'Greentech', 'Hardware', 'Medtech', 'Edutech', 'Software', 'Other'];
  const roundTypes = ['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Bridge', 'Other'];
  const investorTypes = ['Finance Investor', 'Knowledge Investor', 'Mentor', 'Organization'];

  useEffect(() => {
    fetchProducts();
    fetchUserLikes();
    fetchReceivedQueries();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, selectedCategory, selectedRoundType, investorFilter]);

  const fetchProducts = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      const response = await axios.get('/api/products/browse', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setProducts(response.data);
    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserLikes = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      const response = await axios.get('/api/users/liked-products', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setLikedProducts(new Set(response.data.likedProducts));
    } catch (err) {
      console.error('Error fetching user likes:', err);
    }
  };

  const fetchReceivedQueries = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      const endpoint = userType === 'Founder' 
        ? '/api/queries/received/founder'
        : '/api/queries/received/investor';
      
      const response = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setReceivedQueries(response.data || []);
    } catch (err) {
      console.error('Error fetching received queries:', err);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.pitchDeck?.startupName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.addedBy.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    if (selectedRoundType) {
      filtered = filtered.filter(product => product.pitchDeck?.roundType === selectedRoundType);
    }

    // Filter by investor type for founders
    if (userType === 'Founder' && investorFilter) {
      filtered = filtered.filter(product => {
        if (investorFilter === 'Investor') {
          return ['Finance Investor', 'Knowledge Investor'].includes(product.addedBy.userType);
        }
        return product.addedBy.userType === investorFilter;
      });
    }

    // Filter by investor categories/interests
    if (userType === 'Founder' && investorFilter && selectedCategory) {
      filtered = filtered.filter(product => 
        product.addedBy.categories?.includes(selectedCategory) ||
        product.addedBy.interests?.includes(selectedCategory)
      );
    }

    setFilteredProducts(filtered);
  };

  const handleLike = async (productId: string) => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      const isLiked = likedProducts.has(productId);

      await axios.post(`/api/products/${productId}/like`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update local state
      const newLikedProducts = new Set(likedProducts);
      if (isLiked) {
        newLikedProducts.delete(productId);
      } else {
        newLikedProducts.add(productId);
      }
      setLikedProducts(newLikedProducts);

      // Update product like count
      setProducts(prev => prev.map(product => 
        product._id === productId 
          ? { ...product, likeCount: product.likeCount + (isLiked ? -1 : 1) }
          : product
      ));
    } catch (err) {
      console.error('Error liking product:', err);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedRoundType('');
    setInvestorFilter('');
  };

  const handleSendQuery = (product: Product) => {
    setSelectedProductForQuery(product);
    setShowQueryForm(true);
  };

  const handleViewInvestorProfile = (investorId: string) => {
    setSelectedInvestor(investorId);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Browse Products</h2>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowQueryHistory(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <History className="w-4 h-4" />
            <span>Query History</span>
          </button>
          <button
            onClick={() => setShowReceivedQueries(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Received Queries ({receivedQueries.length})</span>
          </button>
          {userType === 'Founder' && (
            <button
              onClick={() => setShowQueryForm(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send Query</span>
            </button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products, startups, or founders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Funding Round</label>
              <select
                value={selectedRoundType}
                onChange={(e) => setSelectedRoundType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Rounds</option>
                {roundTypes.map(round => (
                  <option key={round} value={round}>{round}</option>
                ))}
              </select>
            </div>

            {userType === 'Founder' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Investor Type</label>
                <select
                  value={investorFilter}
                  onChange={(e) => setInvestorFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Investors</option>
                  <option value="Investor">All Investor Types</option>
                  {investorTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        Showing {filteredProducts.length} of {products.length} products
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <div key={product._id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
            {/* Product Image/Logo */}
            <div className="h-48 bg-gray-100 rounded-t-lg overflow-hidden">
              {product.logoUrl || product.imageUrl ? (
                <img
                  src={product.logoUrl || product.imageUrl}
                  alt={product.pitchDeck?.startupName || product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.dataset.fallbackApplied === 'true') return;
                    img.dataset.fallbackApplied = 'true';
                    img.src = '/images/placeholder.svg';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gradient-to-br from-blue-50 to-indigo-100">
                  <div className="text-center">
                    <User className="w-16 h-16 mx-auto mb-2 text-gray-300" />
                    <p className="text-xs text-gray-500">{String(product.pitchDeck?.startupName || product.name || 'Unknown')}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4">
              {/* Header */}
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-lg text-gray-800">
                    {String(product.pitchDeck?.startupName || product.name || 'Unknown')}
                  </h3>
                  {product.pitchDeck?.tagline && (
                    <p className="text-sm text-gray-600">{String(product.pitchDeck.tagline)}</p>
                  )}
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  {String(product.category || 'Uncategorized')}
                </span>
              </div>

              {/* Description */}
              <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                {String(product.description || 'No description available')}
              </p>

              {/* Founder/Investor Info */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <User className="w-4 h-4" />
                  <span>{String(product.addedBy?.name || 'Unknown')}</span>
                  <span>•</span>
                  <span>{String(product.addedBy?.userType || 'User')}</span>
                </div>
                {userType === 'Founder' && ['Finance Investor', 'Knowledge Investor', 'Mentor', 'Organization'].includes(product.addedBy.userType) && (
                  <button
                    onClick={() => handleViewInvestorProfile(product.addedBy._id)}
                    className="flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <UserCheck className="w-3 h-3" />
                    <span>View Profile</span>
                  </button>
                )}
              </div>

              {/* Round Type and Funding */}
              {product.pitchDeck?.roundType && (
                <div className="flex items-center space-x-4 mb-3 text-sm">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{String(product.pitchDeck.roundType)}</span>
                  </div>
                  {product.pitchDeck.fundingAsk && (
                    <div className="flex items-center space-x-1">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600 truncate">Seeking funding</span>
                    </div>
                  )}
                </div>
              )}

              {/* Categories and Interests */}
              {product.addedBy.categories && product.addedBy.categories.length > 0 && (
                <div className="mb-3">
                  <div className="flex flex-wrap gap-1">
                    {product.addedBy.categories.slice(0, 3).map((cat, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                        {String(cat)}
                      </span>
                    ))}
                    {product.addedBy.categories.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                        +{product.addedBy.categories.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-between items-center pt-3 border-t">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>{product.viewCount}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Heart className="w-4 h-4" />
                    <span>{product.likeCount}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleLike(product._id)}
                    className={`p-2 rounded-full transition-colors ${
                      likedProducts.has(product._id)
                        ? 'bg-red-100 text-red-600 hover:bg-red-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${likedProducts.has(product._id) ? 'fill-current' : ''}`} />
                  </button>
                  
                  <button
                    onClick={() => onViewDetail(product)}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                  >
                    View Details
                  </button>
                  
                  {(userType === 'Investor' || userType === 'Founder') && (
                    <button
                      onClick={() => handleSendQuery(product)}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors flex items-center space-x-1"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Query</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Search className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-800 mb-2">No products found</h3>
          <p className="text-gray-600">Try adjusting your search criteria or filters.</p>
        </div>
      )}

      {/* Modals */}
      {selectedInvestor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <InvestorProfileDisplay 
              investorId={selectedInvestor} 
              onClose={() => setSelectedInvestor(null)} 
            />
          </div>
        </div>
      )}

      <QueryHistoryModal
        isOpen={showQueryHistory}
        onClose={() => setShowQueryHistory(false)}
        userType={userType as 'Founder' | 'Investor'}
      />

      {/* Received Queries Modal */}
      {showReceivedQueries && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Received Queries</h2>
                <button
                  onClick={() => setShowReceivedQueries(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                {receivedQueries.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500">No queries received yet.</p>
                  </div>
                ) : (
                  receivedQueries.map((query) => (
                    <div key={query._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-800">{String(query.subject || 'No subject')}</h3>
                          <p className="text-sm text-gray-600">
                            From: {String(query.user?.name || 'Unknown')} ({String(query.user?.userType || 'User')})
                          </p>
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(query.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      
                      {query.product && (
                        <div className="mb-3 p-2 bg-blue-50 rounded">
                          <p className="text-sm text-blue-700">
                            <strong>Product:</strong> {String(query.product.pitchDeck?.startupName || query.product.name || 'Unknown Product')}
                          </p>
                        </div>
                      )}
                      
                      {query.primaryIntent && (
                        <div className="mb-3">
                          <p className="text-sm">
                            <strong>Intent:</strong> {String(query.primaryIntent || 'No intent specified')}
                          </p>
                        </div>
                      )}
                      
                      <div className="mb-3">
                        <p className="text-sm text-gray-700">
                          <strong>Message:</strong> {String(query.adminApprovedText || query.message || 'No message')}
                        </p>
                      </div>
                      
                      {query.areasOfInterest && query.areasOfInterest.length > 0 && (
                        <div className="mb-3">
                          <p className="text-sm font-medium mb-1">Areas of Interest:</p>
                          <div className="flex flex-wrap gap-1">
                            {query.areasOfInterest.map((area: string, index: number) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                                {String(area)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center pt-3 border-t">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          query.status === 'new' ? 'bg-blue-100 text-blue-800' :
                          query.status === 'responded' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {String(query.status || 'unknown')}
                        </span>
                        
                        <button
                          onClick={() => {
                            // Handle response to query
                            console.log('Respond to query:', query._id);
                          }}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                        >
                          Respond
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showQueryForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Send Query</h3>
                <button
                  onClick={() => {
                    setShowQueryForm(false);
                    setSelectedProductForQuery(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>
              <MutualQuerySystem
                userType={userType as 'Founder' | 'Investor'}
                selectedProduct={selectedProductForQuery}
                onQuerySubmitted={() => {
                  setShowQueryForm(false);
                  setSelectedProductForQuery(null);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseProducts;