import React, { useState, useEffect } from 'react';
import { Send, MessageSquare, User, Building, Target, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import axios from 'axios';

interface Product {
  _id: string;
  name: string;
  category: string;
  pitchDeck?: {
    startupName: string;
  };
}

interface MutualQuerySystemProps {
  userType: 'Founder' | 'Investor';
  selectedProduct?: Product;
  onQuerySubmitted?: () => void;
}

const MutualQuerySystem: React.FC<MutualQuerySystemProps> = ({ 
  userType, 
  selectedProduct, 
  onQuerySubmitted 
}) => {
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    priority: 'Medium',
    category: 'General',
    // Investor-specific fields
    primaryIntent: '',
    otherIntent: '',
    areasOfInterest: [] as string[],
    interestCategories: [] as string[],
    originalQuestion: '',
    // Founder-specific fields
    topicsSelected: [] as string[]
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form options
  const primaryIntents = [
    'Equity Investment',
    'Debt Funding', 
    'Strategic Partnership',
    'Clinical Trials',
    'Technology Licensing',
    'Acquisition Interest',
    'Mentorship / Advisory',
    'Other'
  ];

  const areasOfInterest = [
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

  const founderTopics = [
    'Investment Criteria',
    'Next Steps',
    'Funding Strategy',
    'Other'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCheckboxChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field as keyof typeof prev].includes(value)
        ? (prev[field as keyof typeof prev] as string[]).filter(item => item !== value)
        : [...(prev[field as keyof typeof prev] as string[]), value]
    }));
  };

  const handleRadioChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: [value]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) {
        throw new Error('You must be logged in to submit a query');
      }

      const { token } = JSON.parse(userInfo);

      const queryData = {
        subject: formData.subject,
        message: formData.originalQuestion || formData.message,
        priority: formData.priority,
        category: formData.category,
        queryType: userType === 'Investor' ? 'investor_to_founder' : 'founder_to_investor',
        targetUserType: userType === 'Investor' ? 'Founder' : 'Investor',
        productId: selectedProduct?._id,
        // Enhanced fields
        primaryIntent: formData.primaryIntent,
        otherIntent: formData.otherIntent,
        areasOfInterest: formData.areasOfInterest,
        interestCategories: formData.interestCategories,
        originalQuestion: formData.originalQuestion || formData.message,
        topicsSelected: formData.topicsSelected
      };

      await axios.post('/api/queries', queryData, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      setSuccess(true);
      setFormData({
        subject: '',
        message: '',
        priority: 'Medium',
        category: 'General',
        primaryIntent: '',
        otherIntent: '',
        areasOfInterest: [],
        interestCategories: [],
        originalQuestion: '',
        topicsSelected: []
      });

      if (onQuerySubmitted) {
        onQuerySubmitted();
      }

      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error submitting query:', err);
      setError(err.response?.data?.message || 'Failed to submit query');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="text-center py-8">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Query Submitted Successfully!</h2>
          <p className="text-gray-600 mb-4">
            Your query has been submitted for admin review and will be forwarded to the {userType === 'Investor' ? 'founder' : 'investor'} upon approval.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 text-blue-800">
              <Clock className="w-5 h-5" />
              <span className="font-medium">Next Steps:</span>
            </div>
            <ul className="text-sm text-blue-700 mt-2 space-y-1">
              <li>• Admin will review your query for compliance</li>
              <li>• Approved queries will be sent to the {userType === 'Investor' ? 'founder' : 'investor'}</li>
              <li>• You'll receive notifications about the status</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Submit Query to {userType === 'Investor' ? 'Founder' : 'Investor'}
        </h2>
        <p className="text-gray-600">
          Send a query that will be reviewed by admin before being forwarded to the {userType === 'Investor' ? 'founder' : 'investor'}.
        </p>
        
        {selectedProduct && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-2 text-blue-800">
              <Building className="w-4 h-4" />
              <span className="font-medium">Selected Product:</span>
            </div>
            <p className="text-blue-700 mt-1">
              {selectedProduct.pitchDeck?.startupName || selectedProduct.name} ({selectedProduct.category})
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
              Subject *
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Brief subject of your query"
            />
          </div>

          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        {/* Investor-specific fields */}
        {userType === 'Investor' && (
          <>
            {/* Interest Categories */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Interest Categories
              </label>
              <div className="grid grid-cols-3 gap-2">
                {interestCategories.map((category) => (
                  <label key={category} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.interestCategories.includes(category)}
                      onChange={() => handleCheckboxChange('interestCategories', category)}
                      className="mr-2"
                    />
                    <span className="text-sm">{category}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Primary Intent */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Primary Intent *
              </label>
              <div className="grid grid-cols-2 gap-2">
                {primaryIntents.map((intent) => (
                  <label key={intent} className="flex items-center">
                    <input
                      type="radio"
                      name="primaryIntent"
                      value={intent}
                      checked={formData.primaryIntent === intent}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span className="text-sm">{intent}</span>
                  </label>
                ))}
              </div>
              {formData.primaryIntent === 'Other' && (
                <input
                  type="text"
                  name="otherIntent"
                  value={formData.otherIntent}
                  onChange={handleInputChange}
                  placeholder="Specify other intent"
                  className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>

            {/* Areas of Interest */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Areas of Interest
              </label>
              <div className="grid grid-cols-2 gap-2">
                {areasOfInterest.map((area) => (
                  <label key={area} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.areasOfInterest.includes(area)}
                      onChange={() => handleCheckboxChange('areasOfInterest', area)}
                      className="mr-2"
                    />
                    <span className="text-sm">{area}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Founder-specific fields */}
        {userType === 'Founder' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Topics Selected
            </label>
            <div className="flex gap-4">
              {founderTopics.map((topic) => (
                <label key={topic} className="flex items-center">
                  <input
                    type="radio"
                    name="topicsSelected"
                    value={topic}
                    checked={formData.topicsSelected.includes(topic)}
                    onChange={() => handleRadioChange('topicsSelected', topic)}
                    className="mr-2"
                  />
                  <span className="text-sm">{topic}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Original Question */}
        <div>
          <label htmlFor="originalQuestion" className="block text-sm font-medium text-gray-700 mb-1">
            Your Question *
          </label>
          <textarea
            id="originalQuestion"
            name="originalQuestion"
            value={formData.originalQuestion}
            onChange={handleInputChange}
            required
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Describe your question or inquiry in detail..."
          />
        </div>

        {/* Warning */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div className="text-yellow-800">
              <p className="font-medium">Important Notice:</p>
              <ul className="text-sm mt-1 space-y-1">
                <li>• Do not include personal contact information (email, phone, etc.)</li>
                <li>• Your query will be reviewed by admin before being sent</li>
                <li>• Approved queries will be forwarded to the {userType === 'Investor' ? 'founder' : 'investor'}</li>
                <li>• You'll receive notifications about the status and any responses</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-2 rounded-md text-white font-medium transition-colors flex items-center space-x-2 ${
              loading 
                ? 'bg-blue-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Submitting...' : 'Submit Query'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default MutualQuerySystem;