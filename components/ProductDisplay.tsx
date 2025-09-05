import React, { useState, useEffect, useCallback } from 'react';
import { Heart, Eye, X, Calendar, DollarSign, Tag, Rocket, TrendingDown } from 'lucide-react';
import axios from 'axios';
import WebSocketClient from '../websocketClient';
import LikeButton from './LikeButton';
import { useNavigate } from 'react-router-dom';

interface Product {
  _id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  detailImageUrl: string;
  features: string[];
  price: string;
  pitchDeckUrl?: string;
  viewCount: number;
  interestCount: number;
  isActive: boolean;
  createdAt: string;
  addedBy?: string;
  updatedAt?: string;
}

interface ProductDisplayProps {
  title?: string;
  showLikes?: boolean;
  showActions?: boolean;
  products?: Product[];
  onProductLike?: (productId: string) => void;
}

// Express Interest Popup Component
const ExpressInterestPopup: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  productName: string;
  category: string;
}> = ({ isOpen, onClose, productName, category }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleFund = () => {
    navigate('/founders');
    window.scrollTo(0, 0);
    onClose();
  };

  const handleInvest = () => {
    navigate('/investors');
    window.scrollTo(0, 0);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">Express Interest in {productName}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>
        <div className="p-6">
          <p className="text-gray-600 mb-6 text-center">
            Choose how you'd like to engage with this {category} product:
          </p>
          <div className="space-y-4">
            <button
              onClick={handleFund}
              className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg transition-colors"
            >
              <Rocket size={20} />
              Fund - I want to support this project
            </button>
            <button
              onClick={handleInvest}
              className="w-full flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-lg transition-colors"
            >
              <DollarSign size={20} />
              Invest - I want to invest in this opportunity
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProductDisplay: React.FC<ProductDisplayProps> = ({
  title = "Browse Products",
  showLikes = true,
  showActions = true,
  products = [],
  onProductLike
}) => {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [likedProducts, setLikedProducts] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showExpressPopup, setShowExpressPopup] = useState(false);
  const [selectedProductForExpress, setSelectedProductForExpress] = useState<Product | null>(null);

  // Enhanced like persistence and sync
  const syncLikesWithServer = useCallback(async (token: string, likedIds: Set<string>) => {
    try {
      const interestsResponse = await axios.get('/api/product-interest/my-interests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const userInterests = interestsResponse.data.interests || [];
      const serverLikedIds: Set<string> = new Set(userInterests.map((interest: any) => String(interest.product || interest._id || '')));

      // Merge local and server likes (server takes precedence for conflicts)
      const mergedLikes = new Set([...likedIds, ...serverLikedIds]);

      // Update localStorage with merged data
      localStorage.setItem('productLikes', JSON.stringify(Array.from(mergedLikes)));
      setLikedProducts(mergedLikes);

      return mergedLikes;
    } catch (error) {
      console.error('Error syncing likes with server:', error);
      return likedIds;
    }
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/products');
        const fetchedProducts = response.data.products || [];
        setAllProducts(fetchedProducts);

        // Get user info
        const userInfo = localStorage.getItem('userInfo');
        let currentUserId = null;
        let likedIds = new Set<string>();

        if (userInfo) {
          try {
            const { token, _id } = JSON.parse(userInfo);
            currentUserId = _id;

            // Load persistent like data from localStorage first
            const storedLikes = localStorage.getItem('productLikes');
            if (storedLikes) {
              try {
                likedIds = new Set(JSON.parse(storedLikes) as string[]);
              } catch (error) {
                console.error('Error parsing stored likes:', error);
                localStorage.removeItem('productLikes');
              }
            }

            // Sync with server and merge likes
            likedIds = await syncLikesWithServer(token, likedIds);
          } catch (error) {
            console.error('Error processing user info:', error);
          }
        } else {
          // For non-logged in users, load from localStorage only
          const storedLikes = localStorage.getItem('productLikes');
          if (storedLikes) {
            try {
              likedIds = new Set(JSON.parse(storedLikes) as string[]);
            } catch (error) {
              console.error('Error parsing stored likes:', error);
              localStorage.removeItem('productLikes');
            }
          }
        }

        setUserId(currentUserId);
        setLikedProducts(likedIds);

      } catch (err: any) {
        console.error('Error fetching products:', err);
        setError(err.message || 'Failed to fetch products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();

    // Listen for online/offline status
    const handleOnline = async () => {
      setIsOnline(true);
      // Sync pending likes when coming back online
      await syncPendingLikes();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncLikesWithServer]);

  // Function to sync pending likes when coming back online
  const syncPendingLikes = useCallback(async () => {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) return;

    const pendingLikes = JSON.parse(localStorage.getItem('pendingLikes') || '[]');
    if (pendingLikes.length === 0) return;

    try {
      const { token } = JSON.parse(userInfo);

      for (const pending of pendingLikes) {
        try {
          if (pending.action === 'like') {
            await axios.post('/api/product-interest/log', {
              product: pending.productId,
              category: allProducts.find(p => p._id === pending.productId)?.category || 'Unknown',
              source: 'Platform'
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });
          } else if (pending.action === 'unlike') {
            await axios.delete(`/api/product-interest/${pending.productId}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
          }
        } catch (error) {
          console.error(`Failed to sync pending ${pending.action} for product ${pending.productId}:`, error);
        }
      }

      // Clear pending likes after successful sync
      localStorage.removeItem('pendingLikes');

      // Re-sync likes with server
      await syncLikesWithServer(token, likedProducts);

    } catch (error) {
      console.error('Error syncing pending likes:', error);
    }
  }, [allProducts, likedProducts, syncLikesWithServer]);
  
  // Real-time updates via WebSocket + periodic polling to reflect new landing products
  useEffect(() => {
      let intervalId: number | undefined;
      const reload = async () => {
          try {
              const response = await axios.get('/api/products');
              const fetchedProducts = response.data.products || [];
              setAllProducts(fetchedProducts);

              const userInfo = localStorage.getItem('userInfo');
              if (userInfo) {
                  const { token } = JSON.parse(userInfo);
                  const interestsResponse = await axios.get('/api/product-interest/my-interests', {
                      headers: { Authorization: `Bearer ${token}` }
                  });
                  const userInterests = interestsResponse.data.interests || [];
                  const likedIds: Set<string> = new Set(userInterests.map((i:any)=> String(i.product || i._id || '')));
                  setLikedProducts(likedIds);

                  // Update localStorage with current liked products for persistence
                  localStorage.setItem('productLikes', JSON.stringify(Array.from(likedIds)));
              }
          } catch (error) {
              console.error('Error reloading product data:', error);
          }
      };

      // Ensure socket connected
      try {
          const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token || '';
          if (token && !WebSocketClient.isConnected()) {
              WebSocketClient.connect(token).catch(()=>{});
          }
      } catch {}

      const unsub1 = WebSocketClient.on('product:interest:update', () => {
          console.log('Real-time product interest update received');
          reload();
      });
      const unsub2 = WebSocketClient.on('user_activity', () => {
          console.log('Real-time user activity update received');
          reload();
      });

      // Periodic polling as fallback - reduced to 30 seconds for better real-time feel
      // @ts-ignore
      intervalId = window.setInterval(reload, 30000);

      return () => {
          unsub1();
          unsub2();
          if (intervalId) window.clearInterval(intervalId);
      };
  }, []);



  const handleViewDetail = async (product: Product) => {
    try {
      // Fetch product by ID to increment view count
      const response = await axios.get(`/api/products/${product._id}`);
      const updatedProduct = response.data.product;

      // Update the product in the local state
      setAllProducts(prev => prev.map(p =>
        p._id === product._id ? { ...p, viewCount: updatedProduct.viewCount } : p
      ));

      setSelectedProduct(updatedProduct);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Error fetching product details:', error);
      // Fallback to original product if API fails
      setSelectedProduct(product);
      setShowDetailModal(true);
    }
  };

  const closeDetailModal = () => {
    setShowDetailModal(false);
    setSelectedProduct(null);
  };

  const getApiBase = () => {
    try {
      const { protocol, hostname, port } = window.location;
      if (port === '5173' || port === '5174') {
        return `${protocol}//${hostname}:5001`;
      }
      return window.location.origin;
    } catch {
      return '';
    }
  };

  const withHost = (url?: string) => {
    if (!url) return '/images/placeholder.svg';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('/uploads/')) return `${getApiBase()}${url}`;
    if (url.startsWith('/')) return `${getApiBase()}${url}`;
    return url;
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied === 'true') return;
    img.dataset.fallbackApplied = 'true';
    img.src = '/images/placeholder.svg';
  };



  const baseProducts = products.length > 0 ? products : allProducts;
  const displayProducts = selectedCategory === 'All' ? baseProducts : baseProducts.filter(p => (p.category || '').toLowerCase() === selectedCategory.toLowerCase());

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

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">{title}</h2>
      <div className="mb-4 flex flex-wrap gap-2">
        {['All','FinTech','AgriTech','EduTech','GreenTech','HealthTech','MedTech'].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-sm border ${selectedCategory === cat ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
          >
            {cat}
          </button>
        ))}
      </div>
      
      {displayProducts.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <p>No products available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProducts.map((product) => (
            <div key={product._id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow duration-300">
              <div className="relative">
                <img
                  src={withHost(product.imageUrl || product.detailImageUrl)}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                  onError={handleImageError}
                />
                <div className="absolute top-2 right-2">
                  <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                    {product.category}
                  </span>
                </div>
              </div>
              
              <div className="p-4">
                <div className="mb-2">
                  <span className="text-2xl font-bold text-blue-600 mb-1 block">{product.category}</span>
                  <h3 className="text-base font-semibold text-gray-800">{product.name}</h3>
                </div>
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {product.description}
                </p>
                
                <div className="flex items-center justify-between mb-3">
                  <span className="text-green-600 font-semibold">{product.price}</span>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <span className="flex items-center">
                      <Eye className="w-4 h-4 mr-1" />
                      {product.viewCount}
                    </span>
                    <span className="flex items-center">
                      <Heart className="w-4 h-4 mr-1" />
                      {product.interestCount || 0}
                    </span>
                  </div>
                </div>

                {showActions && (
                  <div className="flex space-x-2 items-center">
                    <button
                      onClick={() => {
                        setSelectedProductForExpress(product);
                        setShowExpressPopup(true);
                      }}
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors duration-200"
                    >
                      <TrendingDown className="w-4 h-4 mr-1" />
                      Express Interest
                    </button>

                    <button
                      onClick={() => handleViewDetail(product)}
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-gray-600 text-white rounded-md text-sm font-medium hover:bg-gray-700 transition-colors duration-200"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View Detail
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Express Interest Popup */}
      {selectedProductForExpress && (
        <ExpressInterestPopup
          isOpen={showExpressPopup}
          onClose={() => {
            setShowExpressPopup(false);
            setSelectedProductForExpress(null);
          }}
          productName={selectedProductForExpress.name}
          category={selectedProductForExpress.category}
        />
      )}

      {/* Product Detail Modal */}
      {showDetailModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-800">{selectedProduct.name}</h2>
                <button
                  onClick={closeDetailModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Product Image */}
                <div className="space-y-4">
                  <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={withHost(selectedProduct.imageUrl || selectedProduct.detailImageUrl)}
                      alt={selectedProduct.name}
                      className="w-full h-full object-cover"
                      onError={handleImageError}
                    />
                  </div>

                  {/* Additional Images if available */}
                  {selectedProduct.detailImageUrl && selectedProduct.detailImageUrl !== selectedProduct.imageUrl && (
                    <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={withHost(selectedProduct.detailImageUrl)}
                        alt={`${selectedProduct.name} detail`}
                        className="w-full h-full object-cover"
                        onError={handleImageError}
                      />
                    </div>
                  )}
                </div>

                {/* Product Details */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Product Information</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">Category:</span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {selectedProduct.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">Price:</span>
                        <span className="font-semibold text-green-600">{selectedProduct.price}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">Views:</span>
                        <span className="font-medium">{selectedProduct.viewCount}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Heart className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">Likes:</span>
                        <span className="font-medium">{selectedProduct.interestCount}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">Created:</span>
                        <span className="text-sm">{new Date(selectedProduct.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Description</h3>
                    <p className="text-gray-700 leading-relaxed">{selectedProduct.description}</p>
                  </div>

                  {/* Features */}
                  {selectedProduct.features && selectedProduct.features.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">Features</h3>
                      <ul className="space-y-1">
                        {selectedProduct.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-green-500 mt-1">•</span>
                            <span className="text-gray-700">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 items-center">
                    <div className="flex-1">
                      <LikeButton
                        productId={selectedProduct._id}
                        productName={selectedProduct.name}
                        category={selectedProduct.category}
                        initialLikes={selectedProduct.interestCount || 0}
                        isLiked={likedProducts.has(selectedProduct._id)}
                        size="md"
                        showCount={false}
                        onLikeChange={(productId, isLiked, newCount) => {
                          // Update liked products set
                          const newLikedProducts = isLiked
                            ? new Set([...Array.from(likedProducts), productId])
                            : new Set(Array.from(likedProducts).filter(id => id !== productId));
                          setLikedProducts(newLikedProducts);
                          localStorage.setItem('productLikes', JSON.stringify(Array.from(newLikedProducts)));

                          // Update product interest count
                          const updatedCount = Math.max(0, newCount);
                          setSelectedProduct(prev => prev ? { ...prev, interestCount: updatedCount } : null);
                          setAllProducts(prev => prev.map(p =>
                            p._id === productId ? { ...p, interestCount: updatedCount } : p
                          ));
                        }}
                      />
                    </div>

                    {selectedProduct.pitchDeckUrl && (
                      <a
                        href={selectedProduct.pitchDeckUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors duration-200"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Pitch Deck
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDisplay; 