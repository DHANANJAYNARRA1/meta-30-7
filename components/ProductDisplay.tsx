import React, { useState, useEffect } from 'react';
import { Heart, Eye, MessageCircle, Share2 } from 'lucide-react';
import axios from 'axios';

interface Product {
  _id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  detailImageUrl: string;
  features: string[];
  price: string;
  viewCount: number;
  interestCount: number;
  isActive: boolean;
  createdAt: string;
}

interface ProductDisplayProps {
  title?: string;
  showLikes?: boolean;
  showActions?: boolean;
  products?: Product[];
  onProductLike?: (productId: string) => void;
  onProductView?: (productId: string) => void;
}

const ProductDisplay: React.FC<ProductDisplayProps> = ({
  title = "Browse Products",
  showLikes = true,
  showActions = true,
  products = [],
  onProductLike,
  onProductView
}) => {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [likedProducts, setLikedProducts] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/products');
        const fetchedProducts = response.data.products || [];
        setAllProducts(fetchedProducts);
        
        // Get user's liked products
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
          const { token } = JSON.parse(userInfo);
          const interestsResponse = await axios.get('/api/product-interest/my-interests', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const userInterests = interestsResponse.data.interests || [];
          const likedIds = new Set(userInterests.map((interest: any) => interest.product));
          setLikedProducts(likedIds);
        }
      } catch (err: any) {
        console.error('Error fetching products:', err);
        setError(err.message || 'Failed to fetch products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleLike = async (productId: string) => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) {
        alert('Please log in to like products');
        return;
      }

      const { token } = JSON.parse(userInfo);
      
      if (likedProducts.has(productId)) {
        // Unlike product
        await axios.delete(`/api/product-interest/${productId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLikedProducts(prev => {
          const newSet = new Set(prev);
          newSet.delete(productId);
          return newSet;
        });
      } else {
        // Like product
        await axios.post('/api/product-interest/log', {
          product: productId,
          category: allProducts.find(p => p._id === productId)?.category || 'Unknown',
          source: 'Platform'
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLikedProducts(prev => new Set(prev).add(productId));
      }

      // Call parent callback if provided
      if (onProductLike) {
        onProductLike(productId);
      }

      // Update product interest count
      setAllProducts(prev => prev.map(product => 
        product._id === productId 
          ? { ...product, interestCount: likedProducts.has(productId) ? product.interestCount - 1 : product.interestCount + 1 }
          : product
      ));
    } catch (err: any) {
      console.error('Error updating product interest:', err);
      alert('Failed to update product interest');
    }
  };

  const handleView = (productId: string) => {
    if (onProductView) {
      onProductView(productId);
    }
  };

  const displayProducts = products.length > 0 ? products : allProducts;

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
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>
      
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
                  src={product.imageUrl || product.detailImageUrl || '/images/placeholder.svg'}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/images/placeholder.svg';
                  }}
                />
                <div className="absolute top-2 right-2">
                  <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                    {product.category}
                  </span>
                </div>
              </div>
              
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{product.name}</h3>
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
                    {showLikes && (
                      <span className="flex items-center">
                        <Heart className="w-4 h-4 mr-1" />
                        {product.interestCount}
                      </span>
                    )}
                  </div>
                </div>

                {showActions && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleLike(product._id)}
                      className={`flex-1 flex items-center justify-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                        likedProducts.has(product._id)
                          ? 'bg-red-500 text-white hover:bg-red-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Heart className={`w-4 h-4 mr-1 ${likedProducts.has(product._id) ? 'fill-current' : ''}`} />
                      {likedProducts.has(product._id) ? 'Liked' : 'Like'}
                    </button>
                    
                    <button
                      onClick={() => handleView(product._id)}
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-500 text-white rounded-md text-sm font-medium hover:bg-blue-600 transition-colors duration-200"
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductDisplay; 