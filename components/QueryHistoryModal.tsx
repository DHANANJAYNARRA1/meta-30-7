import React, { useState, useEffect } from 'react';
import { X, Clock, Send, CheckCircle, XCircle, MessageSquare, User, Calendar } from 'lucide-react';
import axios from 'axios';

interface QueryHistoryItem {
  _id: string;
  subject: string;
  message: string;
  status: string;
  userType: string;
  targetUserType?: string;
  createdAt: string;
  updatedAt: string;
  user: {
    name: string;
    email: string;
    userType: string;
  };
  product?: {
    name: string;
    category: string;
  };
  responses?: Array<{
    response: string;
    respondedBy: {
      name: string;
      userType: string;
    };
    respondedAt: string;
  }>;
}

interface QueryHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userType: 'Founder' | 'Investor';
}

const QueryHistoryModal: React.FC<QueryHistoryModalProps> = ({ isOpen, onClose, userType }) => {
  const [queries, setQueries] = useState<QueryHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'sent' | 'received'>('sent');

  useEffect(() => {
    if (isOpen) {
      fetchQueryHistory();
    }
  }, [isOpen, activeTab]);

  const fetchQueryHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      
      let endpoint = '/api/queries/user';
      if (activeTab === 'received') {
        endpoint = userType === 'Founder' 
          ? '/api/queries/received/founder' 
          : '/api/queries/received/investor';
      }

      const response = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setQueries(response.data);
    } catch (err: any) {
      console.error('Error fetching query history:', err);
      setError('Failed to load query history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'responded': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new': return <Clock className="w-4 h-4" />;
      case 'in-progress': return <MessageSquare className="w-4 h-4" />;
      case 'responded': return <CheckCircle className="w-4 h-4" />;
      case 'closed': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="absolute right-0 top-0 h-full w-full max-w-4xl bg-white shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Query History</h2>
              <p className="text-gray-600">View your sent and received queries</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('sent')}
              className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'sent'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Send className="w-4 h-4 inline mr-2" />
              Sent Queries
            </button>
            <button
              onClick={() => setActiveTab('received')}
              className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
                activeTab === 'received'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Received Queries
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : error ? (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                <p>{error}</p>
              </div>
            ) : queries.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                <p>No {activeTab} queries found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {queries.map((query) => (
                  <div key={query._id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    {/* Query Header */}
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{query.subject}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <User className="w-4 h-4" />
                            <span>{activeTab === 'sent' ? 'To' : 'From'}: {query.user.name} ({query.user.userType})</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(query.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(query.status)}`}>
                          {getStatusIcon(query.status)}
                          <span>{query.status}</span>
                        </span>
                      </div>
                    </div>

                    {/* Product Info */}
                    {query.product && (
                      <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded">
                        <p className="text-sm text-blue-800">
                          <strong>Product:</strong> {query.product.name} ({query.product.category})
                        </p>
                      </div>
                    )}

                    {/* Query Message */}
                    <div className="mb-3">
                      <p className="text-gray-700 text-sm">{query.message}</p>
                    </div>

                    {/* Route Information */}
                    {query.targetUserType && (
                      <div className="mb-3 text-xs text-gray-500">
                        <span className="font-medium">Route:</span> {query.userType} → {query.targetUserType}
                      </div>
                    )}

                    {/* Responses */}
                    {query.responses && query.responses.length > 0 && (
                      <div className="border-t pt-3">
                        <h4 className="text-sm font-medium text-gray-800 mb-2">Responses:</h4>
                        <div className="space-y-2">
                          {query.responses.map((response, index) => (
                            <div key={index} className="bg-gray-50 p-3 rounded">
                              <p className="text-sm text-gray-700 mb-1">{response.response}</p>
                              <div className="text-xs text-gray-500">
                                By {response.respondedBy.name} ({response.respondedBy.userType}) • {new Date(response.respondedAt).toLocaleString()}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Timeline */}
                    <div className="border-t pt-3 mt-3">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Created: {new Date(query.createdAt).toLocaleString()}</span>
                        <span>Updated: {new Date(query.updatedAt).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t p-4">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                Total {activeTab} queries: {queries.length}
              </div>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QueryHistoryModal;