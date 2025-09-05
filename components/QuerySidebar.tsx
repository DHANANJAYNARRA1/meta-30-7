import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, CheckCircle, X, Inbox, Clock } from 'lucide-react';
import QueryForm from './QueryForm';

interface Query {
  _id: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
    userType: string;
  };
  responses?: any[];
}

interface QuerySidebarProps {
  userType: 'Founder' | 'Investor';
  productName?: string;
  productDomain?: string;
  onQuerySubmit?: (queryData: any) => void;
}

const QuerySidebar: React.FC<QuerySidebarProps> = ({
  userType,
  productName = "Product",
  productDomain = "Domain",
  onQuerySubmit
}) => {
  const [showQueryForm, setShowQueryForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [receivedQueries, setReceivedQueries] = useState<Query[]>([]);
  const [loadingQueries, setLoadingQueries] = useState(false);
  const [showReceivedQueries, setShowReceivedQueries] = useState(false);

  const handleQuerySubmit = async (queryData: any) => {
    setIsSubmitting(true);
    try {
      // Call parent callback if provided
      if (onQuerySubmit) {
        await onQuerySubmit(queryData);
      }

      setSubmitSuccess(true);
      setShowQueryForm(false);

      // Reset success message after 3 seconds
      setTimeout(() => setSubmitSuccess(false), 3000);

    } catch (error) {
      console.error('Error submitting query:', error);
      alert('Failed to submit query. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatQueryMessage = (queryData: any): string => {
    let message = `Primary Intent: ${queryData.primaryIntent}`;

    if (queryData.primaryIntent === 'Other' && queryData.otherIntent) {
      message += ` (${queryData.otherIntent})`;
    }

    message += '\n\nAreas of Interest:';
    queryData.areasOfInterest.forEach((area: string) => {
      message += `\n• ${area}`;
    });

    message += '\n\nSpecific Questions/Requirements:';
    message += `\n${queryData.specificQuestions}`;

    return message;
  };

  // Fetch received queries
  const fetchReceivedQueries = async () => {
    try {
      setLoadingQueries(true);
      const endpoint = userType === 'Investor'
        ? '/api/queries/received/investor'
        : '/api/queries/received/founder';

      const response = await fetch(endpoint, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : ''}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setReceivedQueries(data);
      }
    } catch (error) {
      console.error('Error fetching received queries:', error);
    } finally {
      setLoadingQueries(false);
    }
  };

  useEffect(() => {
    if (showReceivedQueries) {
      fetchReceivedQueries();
    }
  }, [showReceivedQueries, userType]);

  const handleCancel = () => {
    setShowQueryForm(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-500/20 text-blue-300';
      case 'in-progress': return 'bg-yellow-500/20 text-yellow-300';
      case 'responded': return 'bg-green-500/20 text-green-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  return (
    <>
      {/* Submit Query Section */}
      <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <MessageSquare className="mr-2 text-blue-600" size={20} />
            Submit Queries
          </h3>
          {submitSuccess && (
            <div className="flex items-center text-green-600 text-sm">
              <CheckCircle size={16} className="mr-1" />
              Submitted!
            </div>
          )}
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Submit detailed queries and investment intent for <span className="font-semibold">{productName}</span>
        </p>

        <button
          onClick={() => setShowQueryForm(true)}
          className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Send className="mr-2" size={16} />
          Submit Query
        </button>
      </div>

      {/* Received Queries Section */}
      <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <Inbox className="mr-2 text-green-600" size={20} />
            Received Queries ({receivedQueries.length})
          </h3>
          <button
            onClick={() => setShowReceivedQueries(!showReceivedQueries)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            {showReceivedQueries ? 'Hide' : 'Show'}
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Queries sent to you by {userType === 'Investor' ? 'founders' : 'investors'}
        </p>

        {showReceivedQueries && (
          <div className="space-y-3">
            {loadingQueries ? (
              <div className="flex justify-center items-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : receivedQueries.length === 0 ? (
              <div className="text-center text-gray-500 py-4">
                <Inbox size={24} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">No queries received yet</p>
              </div>
            ) : (
              receivedQueries.slice(0, 3).map((query) => (
                <div key={query._id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 text-sm">{String(query.subject || 'No subject')}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(query.status)}`}>
                      {query.status}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">{String(query.message || '')}</p>

                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>From: {String(query.user?.name || 'Unknown')} ({String(query.user?.userType || 'User')})</span>
                    <span>{new Date(query.createdAt).toLocaleDateString()}</span>
                  </div>

                  {query.responses && query.responses.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <p className="text-xs text-green-600 font-medium">Response received</p>
                    </div>
                  )}
                </div>
              ))
            )}

            {receivedQueries.length > 3 && (
              <div className="text-center pt-2">
                <button className="text-sm text-blue-600 hover:text-blue-800">
                  View all {receivedQueries.length} queries
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Query Form Modal */}
      {showQueryForm && (
        <QueryForm
          productName={productName}
          productDomain={productDomain}
          onSubmit={handleQuerySubmit}
          onCancel={handleCancel}
          isLoading={isSubmitting}
        />
      )}
    </>
  );
};

export default QuerySidebar;