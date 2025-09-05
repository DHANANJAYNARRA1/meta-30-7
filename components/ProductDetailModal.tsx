import React, { useState, useEffect } from 'react';
import { X, Heart, Eye, User, MapPin, DollarSign, FileText, Download, ExternalLink } from 'lucide-react';
import axios from 'axios';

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
    contactInfo: string;
    problem: string;
    solution: string;
    marketOpportunity: string;
    businessModel: string;
    traction: string;
    competitiveLandscape: string;
    goToMarketStrategy: string;
    financials: string;
    team: string;
    fundingAsk: string;
    vision: string;
    roundType: string;
    documents: { [key: string]: string };
  };
  addedBy: {
    _id: string;
    name: string;
    email: string;
    userType: string;
    categories: string[];
    interests: string[];
    industryFocus?: string;
    fundingStage?: string;
    profileImage?: string;
  };
  createdAt: string;
}

interface ProductDetailModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onSubmitQuery: (productId: string) => void;
}

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  onSubmitQuery
}) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(product.likeCount);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (isOpen) {
      // Track view
      trackView();
      // Check if user has liked this product
      checkLikeStatus();
    }
  }, [isOpen, product._id]);

  const trackView = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      await axios.post(`/api/products/${product._id}/view`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.error('Error tracking view:', err);
    }
  };

  const checkLikeStatus = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      const response = await axios.get('/api/users/liked-products', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsLiked(response.data.likedProducts.includes(product._id));
    } catch (err) {
      console.error('Error checking like status:', err);
    }
  };

  const handleLike = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      await axios.post(`/api/products/${product._id}/like`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsLiked(!isLiked);
      setLikeCount(prev => prev + (isLiked ? -1 : 1));
    } catch (err) {
      console.error('Error liking product:', err);
    }
  };

  const pitchDeckSections = [
    { key: 'problem', label: 'Problem Statement', icon: '🎯' },
    { key: 'solution', label: 'Solution', icon: '💡' },
    { key: 'marketOpportunity', label: 'Market Opportunity', icon: '📈' },
    { key: 'businessModel', label: 'Business Model', icon: '💰' },
    { key: 'traction', label: 'Traction', icon: '🚀' },
    { key: 'competitiveLandscape', label: 'Competition', icon: '⚔️' },
    { key: 'goToMarketStrategy', label: 'Go-to-Market', icon: '🎯' },
    { key: 'financials', label: 'Financials', icon: '📊' },
    { key: 'team', label: 'Team', icon: '👥' },
    { key: 'fundingAsk', label: 'Funding Ask', icon: '💸' },
    { key: 'vision', label: 'Vision', icon: '🔮' }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <div className="flex items-center space-x-4">
            {product.logoUrl && (
              <img
                src={product.logoUrl}
                alt={product.pitchDeck?.startupName || product.name}
                className="w-12 h-12 rounded-lg object-cover"
              />
            )}
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {product.pitchDeck?.startupName || product.name}
              </h2>
              {product.pitchDeck?.tagline && (
                <p className="text-gray-600">{product.pitchDeck.tagline}</p>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b">
          <nav className="flex space-x-8 px-6">
            {['overview', 'pitch-deck', 'founder', 'documents'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1).replace('-', ' ')}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-lg mb-2">Basic Information</h3>
                  <div className="space-y-2 text-sm">
                    <div><strong>Category:</strong> {product.category}</div>
                    <div><strong>Round Type:</strong> {product.pitchDeck?.roundType || 'Not specified'}</div>
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4 text-gray-400" />
                        <span>{product.viewCount} views</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Heart className="w-4 h-4 text-gray-400" />
                        <span>{likeCount} likes</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-lg mb-2">Contact Information</h3>
                  <div className="text-sm text-gray-600">
                    {product.pitchDeck?.contactInfo || 'Contact information not provided'}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-2">Description</h3>
                <p className="text-gray-600">{product.description}</p>
              </div>

              {product.pitchDeck?.problem && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Problem Statement</h3>
                  <p className="text-gray-600">{product.pitchDeck.problem}</p>
                </div>
              )}

              {product.pitchDeck?.solution && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">Solution</h3>
                  <p className="text-gray-600">{product.pitchDeck.solution}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'pitch-deck' && (
            <div className="space-y-6">
              {product.pitchDeck ? (
                <>
                  {/* Company Header */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">{product.pitchDeck.startupName}</h2>
                    {product.pitchDeck.tagline && (
                      <p className="text-lg text-gray-600 mb-4">{product.pitchDeck.tagline}</p>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      {product.pitchDeck.roundType && (
                        <div>
                          <span className="font-medium text-gray-700">Round:</span>
                          <p className="text-gray-600">{product.pitchDeck.roundType}</p>
                        </div>
                      )}
                      {product.pitchDeck.fundingAsk && (
                        <div>
                          <span className="font-medium text-gray-700">Funding Ask:</span>
                          <p className="text-gray-600">{product.pitchDeck.fundingAsk}</p>
                        </div>
                      )}
                      {product.pitchDeck.contactInfo && (
                        <div>
                          <span className="font-medium text-gray-700">Contact:</span>
                          <p className="text-gray-600">{product.pitchDeck.contactInfo}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Pitch Deck Sections */}
                  {pitchDeckSections.map((section) => {
                    const content = product.pitchDeck?.[section.key as keyof typeof product.pitchDeck];
                    if (!content || typeof content !== 'string') return null;

                    return (
                      <div key={section.key} className="bg-white border border-gray-200 rounded-lg p-6">
                        <h3 className="font-semibold text-xl mb-4 flex items-center space-x-3 text-gray-800">
                          <span className="text-2xl">{section.icon}</span>
                          <span>{section.label}</span>
                        </h3>
                        <div className="prose max-w-none">
                          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{content}</p>
                        </div>
                      </div>
                    );
                  })}
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <FileText className="w-16 h-16 mx-auto" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-800 mb-2">No Pitch Deck Available</h3>
                  <p className="text-gray-600">This product doesn't have a detailed pitch deck yet.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'founder' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                {product.addedBy.profileImage ? (
                  <img
                    src={product.addedBy.profileImage}
                    alt={product.addedBy.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                    <User className="w-8 h-8 text-gray-400" />
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-lg">{product.addedBy.name}</h3>
                  <p className="text-gray-600">{product.addedBy.userType}</p>
                  <p className="text-sm text-gray-500">{product.addedBy.email}</p>
                </div>
              </div>

              {product.addedBy.categories && product.addedBy.categories.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Categories</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.addedBy.categories.map((category, index) => (
                      <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {product.addedBy.interests && product.addedBy.interests.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Interests</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.addedBy.interests.map((interest, index) => (
                      <span key={index} className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {product.addedBy.industryFocus && (
                <div>
                  <h4 className="font-medium mb-2">Industry Focus</h4>
                  <p className="text-gray-600">{product.addedBy.industryFocus}</p>
                </div>
              )}

              {product.addedBy.fundingStage && (
                <div>
                  <h4 className="font-medium mb-2">Funding Stage</h4>
                  <p className="text-gray-600">{product.addedBy.fundingStage}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="space-y-4">
              {product.pitchDeck?.documents && Object.keys(product.pitchDeck.documents).length > 0 ? (
                Object.entries(product.pitchDeck.documents).map(([fieldName, url]) => (
                  <div key={fieldName} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="w-6 h-6 text-gray-400" />
                      <div>
                        <h4 className="font-medium">{fieldName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</h4>
                        <p className="text-sm text-gray-500">Document</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-1 px-3 py-1 text-sm text-blue-600 hover:text-blue-800"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>View</span>
                      </a>
                      <a
                        href={url}
                        download
                        className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </a>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No documents available</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center p-6 border-t bg-gray-50">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                isLiked
                  ? 'bg-red-100 text-red-600 hover:bg-red-200'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              <span>{isLiked ? 'Liked' : 'Like'}</span>
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => onSubmitQuery(product._id)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Submit Query
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;