import React, { useState, useEffect } from 'react';
import { User, MapPin, DollarSign, Building, Target, Star, Mail, Phone } from 'lucide-react';
import axios from 'axios';

interface InvestorProfile {
  _id: string;
  name: string;
  email: string;
  userType: string;
  profileImage?: string;
  categories: string[];
  interests: string[];
  industryFocus?: string;
  fundingStage?: string;
  investmentRange?: string;
  location?: string;
  bio?: string;
  company?: string;
  website?: string;
  linkedIn?: string;
  experience?: string;
  portfolioCompanies?: string[];
}

interface InvestorProfileDisplayProps {
  investorId: string;
  onClose?: () => void;
}

const InvestorProfileDisplay: React.FC<InvestorProfileDisplayProps> = ({ investorId, onClose }) => {
  const [investor, setInvestor] = useState<InvestorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInvestorProfile();
  }, [investorId]);

  const fetchInvestorProfile = async () => {
    try {
      setLoading(true);
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      const response = await axios.get(`/api/users/${investorId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setInvestor(response.data);
    } catch (err: any) {
      console.error('Error fetching investor profile:', err);
      setError('Failed to load investor profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !investor) {
    return (
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded">
        <p>{error || 'Investor not found'}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-start space-x-4 mb-6">
        <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-2xl overflow-hidden">
          {investor.profileImage ? (
            <img src={investor.profileImage} alt={investor.name} className="w-full h-full object-cover" />
          ) : (
            String(investor.name || 'I').charAt(0).toUpperCase()
          )}
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-800">{String(investor.name || 'Unknown')}</h2>
          <p className="text-blue-600 font-medium">{String(investor.userType || 'Investor')}</p>
          {investor.company && (
            <div className="flex items-center space-x-1 text-gray-600 mt-1">
              <Building className="w-4 h-4" />
              <span>{String(investor.company)}</span>
            </div>
          )}
          {investor.location && (
            <div className="flex items-center space-x-1 text-gray-600 mt-1">
              <MapPin className="w-4 h-4" />
              <span>{String(investor.location)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bio */}
      {investor.bio && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">About</h3>
          <p className="text-gray-600">{String(investor.bio)}</p>
        </div>
      )}

      {/* Investment Focus */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Industry Focus */}
        {investor.industryFocus && (
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Industry Focus
            </h3>
            <p className="text-gray-600">{String(investor.industryFocus)}</p>
          </div>
        )}

        {/* Funding Stage */}
        {investor.fundingStage && (
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Funding Stage
            </h3>
            <p className="text-gray-600">{String(investor.fundingStage)}</p>
          </div>
        )}
      </div>

      {/* Categories & Interests */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Investment Categories</h3>
        <div className="flex flex-wrap gap-2">
          {investor.categories.map((category, index) => (
            <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
              {String(category)}
            </span>
          ))}
        </div>
      </div>

      {/* Interests */}
      {investor.interests && investor.interests.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Areas of Interest</h3>
          <div className="flex flex-wrap gap-2">
            {investor.interests.map((interest, index) => (
              <span key={index} className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                {String(interest)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Portfolio Companies */}
      {investor.portfolioCompanies && investor.portfolioCompanies.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
            <Star className="w-5 h-5 mr-2" />
            Portfolio Companies
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {investor.portfolioCompanies.map((company, index) => (
              <div key={index} className="p-2 bg-gray-50 rounded text-sm text-gray-700">
                {String(company)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact Information */}
      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Contact Information</h3>
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-gray-600">
            <Mail className="w-4 h-4" />
            <span>{String(investor.email)}</span>
          </div>
          {investor.website && (
            <div className="flex items-center space-x-2 text-gray-600">
              <Building className="w-4 h-4" />
              <a href={investor.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                {String(investor.website)}
              </a>
            </div>
          )}
          {investor.linkedIn && (
            <div className="flex items-center space-x-2 text-gray-600">
              <User className="w-4 h-4" />
              <a href={investor.linkedIn} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                LinkedIn Profile
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Close Button */}
      {onClose && (
        <div className="flex justify-end mt-6 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
};

export default InvestorProfileDisplay;