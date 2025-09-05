import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, X, CheckCircle, User } from 'lucide-react';
import axios from 'axios';

interface QueryFormProps {
  productId?: string;
  productName?: string;
  productDomain?: string;
  onSubmit: (queryData: QueryData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

interface QueryData {
  productId: string;
  primaryIntent: string;
  otherIntent?: string;
  areasOfInterest: string[];
  specificQuestions: string;
  interestCategory: string[];
}

interface Product {
  _id: string;
  name: string;
  category: string;
  pitchDeck?: {
    startupName: string;
  };
}

interface QueryErrors {
  productId?: string;
  primaryIntent?: string;
  otherIntent?: string;
  areasOfInterest?: string;
  specificQuestions?: string;
  interestCategory?: string;
}

const QueryForm: React.FC<QueryFormProps> = ({
  productId,
  productName = "Product",
  productDomain = "Domain",
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<QueryData>({
    productId: productId || '',
    primaryIntent: '',
    otherIntent: '',
    areasOfInterest: [],
    specificQuestions: '',
    interestCategory: []
  });

  const [errors, setErrors] = useState<QueryErrors>({});
  const [products, setProducts] = useState<Product[]>([]);
  const [userInfo, setUserInfo] = useState<any>(null);

  useEffect(() => {
    fetchProducts();
    fetchUserInfo();
  }, []);

  const fetchProducts = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      const response = await axios.get('/api/products', {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Handle both response.data and response.data.products formats
      const productsData = response.data.products || response.data;
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  const fetchUserInfo = () => {
    const storedUserInfo = localStorage.getItem('userInfo');
    if (storedUserInfo) {
      setUserInfo(JSON.parse(storedUserInfo));
    }
  };

  const primaryIntentOptions = [
    'Equity Investment',
    'Debt Funding',
    'Strategic Partnership',
    'Clinical Trials',
    'Technology Licensing',
    'Acquisition Interest',
    'Mentorship / Advisory',
    'Other'
  ];

  const areasOfInterestOptions = [
    'Financials & Valuation',
    'Market Opportunity & Size',
    'Team & Experience',
    'Technology & IP',
    'Product Roadmap',
    'Customer Acquisition',
    'Regulatory & Legal',
    'Exit Strategy',
    'Sustainability & ESG',
    'Partnerships & Channels',
    'Competitor Analysis'
  ];

  const interestCategories = [
    'Agritech', 'Healthtech', 'Fintech', 'Greentech',
    'Hardware', 'Medtech', 'Edutech', 'Software', 'Other'
  ];

  const handlePrimaryIntentChange = (intent: string) => {
    setFormData(prev => ({
      ...prev,
      primaryIntent: intent,
      otherIntent: intent === 'Other' ? prev.otherIntent : ''
    }));
    if (errors.primaryIntent) {
      setErrors(prev => ({ ...prev, primaryIntent: undefined }));
    }
  };

  const handleAreaOfInterestChange = (area: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      areasOfInterest: checked
        ? [...prev.areasOfInterest, area]
        : prev.areasOfInterest.filter(a => a !== area)
    }));
  };

  const handleInterestCategoryChange = (category: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      interestCategory: checked
        ? [...prev.interestCategory, category]
        : prev.interestCategory.filter(c => c !== category)
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: QueryErrors = {};

    if (!formData.productId) {
      newErrors.productId = 'Please select a product';
    }

    if (!formData.primaryIntent) {
      newErrors.primaryIntent = 'Please select a primary intent';
    }

    if (formData.primaryIntent === 'Other' && !formData.otherIntent?.trim()) {
      newErrors.otherIntent = 'Please specify your intent';
    }

    if (formData.areasOfInterest.length === 0) {
      newErrors.areasOfInterest = 'Please select at least one area of interest';
    }

    if (formData.interestCategory.length === 0) {
      newErrors.interestCategory = 'Please select at least one interest category';
    }

    if (!formData.specificQuestions?.trim()) {
      newErrors.specificQuestions = 'Please provide specific questions or requirements';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const selectedProduct = products.find(p => p._id === formData.productId);
      const storedUserInfo = localStorage.getItem('userInfo');
      if (!storedUserInfo) {
        throw new Error('User not authenticated');
      }
      
      const { token } = JSON.parse(storedUserInfo);
      
      // Complete data format for superadmin
      const queryData = {
        productId: formData.productId,
        subject: `${formData.primaryIntent} - ${selectedProduct?.pitchDeck?.startupName || selectedProduct?.name || 'Product Query'}`,
        message: `Primary Intent: ${formData.primaryIntent}${formData.otherIntent ? ` (${formData.otherIntent})` : ''}\n\nAreas of Interest: ${formData.areasOfInterest.join(', ')}\n\nInterest Categories: ${formData.interestCategory.join(', ')}\n\nSpecific Questions:\n${formData.specificQuestions}`,
        category: formData.interestCategory[0] || 'General',
        priority: formData.primaryIntent === 'Equity Investment' ? 'High' : 'Medium',
        productName: selectedProduct?.pitchDeck?.startupName || selectedProduct?.name,
        productDomain: selectedProduct?.category || 'Business',
        primaryIntent: formData.primaryIntent,
        areasOfInterest: formData.areasOfInterest,
        interestCategory: formData.interestCategory
      };
      
      const response = await fetch('/api/queries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(queryData)
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || `Failed to submit query: ${response.status}`);
      }
      
      // Show success message with more details
      alert(`Query submitted successfully to SuperAdmin!\n\nQuery ID: ${result.query?._id || 'Generated'}\nStatus: ${result.query?.status || 'New'}\nPriority: ${queryData.priority}`);
      
      // Reset form
      setFormData({
        productId: productId || '',
        primaryIntent: '',
        otherIntent: '',
        areasOfInterest: [],
        specificQuestions: '',
        interestCategory: []
      });
      
      onCancel(); // Close the form
    } catch (error: any) {
      console.error('Error submitting query:', error);
      alert(`Failed to submit query: ${error.message || 'Please try again.'}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Submit Detailed Queries & Investment Intent
              </h2>
              {userInfo && (
                <div className="flex items-center space-x-2 text-sm text-gray-600 mb-2">
                  <User className="w-4 h-4" />
                  <span>{userInfo.name} ({userInfo.email}) - {userInfo.userType}</span>
                </div>
              )}
              <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded-md">
                <MessageSquare className="w-3 h-3 inline mr-1" />
                This query will be sent directly to SuperAdmin for review and response.
              </div>
            </div>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Product Selection */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Select Product</h3>
              <select
                value={formData.productId}
                onChange={(e) => setFormData(prev => ({ ...prev, productId: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select a product...</option>
                {Array.isArray(products) && products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.pitchDeck?.startupName || product.name} ({product.category})
                  </option>
                ))}
              </select>
              {errors.productId && (
                <p className="text-red-500 text-sm mt-1">{errors.productId}</p>
              )}
            </div>

            {/* Interest Categories */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Interest Categories</h3>
              <p className="text-sm text-gray-600 mb-4">Select categories you're interested in:</p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {interestCategories.map((category) => (
                  <label key={category} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.interestCategory.includes(category)}
                      onChange={(e) => handleInterestCategoryChange(category, e.target.checked)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded"
                    />
                    <span className="text-gray-700 text-sm">{category}</span>
                  </label>
                ))}
              </div>
              
              {errors.interestCategory && (
                <p className="text-red-500 text-sm mt-2">{errors.interestCategory}</p>
              )}
            </div>

            {/* Section 1: Your Primary Intent */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Section 1: Your Primary Intent</h3>
              <p className="text-sm text-gray-600 mb-4">
                Please choose one option that best describes your interest in this product:
              </p>

              <div className="space-y-2">
                {primaryIntentOptions.map((option) => (
                  <label key={option} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="primaryIntent"
                      value={option}
                      checked={formData.primaryIntent === option}
                      onChange={(e) => handlePrimaryIntentChange(e.target.value)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-gray-700">{option}</span>
                  </label>
                ))}
              </div>

              {formData.primaryIntent === 'Other' && (
                <div className="mt-3">
                  <input
                    type="text"
                    value={formData.otherIntent}
                    onChange={(e) => setFormData(prev => ({ ...prev, otherIntent: e.target.value }))}
                    placeholder="Please specify..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors.otherIntent && (
                    <p className="text-red-500 text-sm mt-1">{errors.otherIntent}</p>
                  )}
                </div>
              )}

              {errors.primaryIntent && (
                <p className="text-red-500 text-sm mt-2">{errors.primaryIntent}</p>
              )}
            </div>

            {/* Section 2: Key Areas of Interest */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Section 2: Key Areas of Interest / Questions</h3>
              <p className="text-sm text-gray-600 mb-4">Select all that apply:</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {areasOfInterestOptions.map((area) => (
                  <label key={area} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.areasOfInterest.includes(area)}
                      onChange={(e) => handleAreaOfInterestChange(area, e.target.checked)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded"
                    />
                    <span className="text-gray-700 text-sm">{area}</span>
                  </label>
                ))}
              </div>

              {errors.areasOfInterest && (
                <p className="text-red-500 text-sm mt-2">{errors.areasOfInterest}</p>
              )}
            </div>

            {/* Section 3: Specific Questions / Requirements */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Section 3: Specific Questions / Requirements</h3>
              <p className="text-sm text-gray-600 mb-3">
                (Example: What are your financial projections for the next 3 years?)
              </p>

              <textarea
                value={formData.specificQuestions}
                onChange={(e) => setFormData(prev => ({ ...prev, specificQuestions: e.target.value }))}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Please provide your specific questions or requirements..."
              />

              {errors.specificQuestions && (
                <p className="text-red-500 text-sm mt-2">{errors.specificQuestions}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-4 border-t">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Submit Queries</span>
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

export default QueryForm;