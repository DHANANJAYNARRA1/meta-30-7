import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle, XCircle, Eye, MessageSquare, User, Calendar, AlertTriangle, X, Send, Edit, Save, RefreshCw, History, ArrowRight, ArrowLeft, Clock, Check, AlertCircle } from 'lucide-react';
import WebSocketClient from '../websocketClient';

interface Query {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    userType: string;
    uniqueId?: string;
  };
  userType: string;
  subject: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
  responses?: any[];
  queryType?: string;
  targetUserType?: string;
  // Product reference
  product?: {
    _id: string;
    name: string;
    category: string;
    pitchDeck?: {
      startupName: string;
    };
  };
  // Enhanced fields for the new form
  primaryIntent?: string;
  otherIntent?: string;
  areasOfInterest?: string[];
  interestCategories?: string[];
  originalQuestion?: string;
  adminApprovedText?: string;
  topicsSelected?: string[];
  // History tracking
  history?: QueryHistoryItem[];
  sentTo?: string;
  sentAt?: string;
  sentBy?: string;
}

interface QueryHistoryItem {
  _id: string;
  action: string;
  timestamp: string;
  details: string;
  performedBy: string;
  status?: string;
}

interface AdminQueryManagementProps {
  onQueryUpdate?: () => void;
}

const AdminQueryManagement: React.FC<AdminQueryManagementProps> = ({ onQueryUpdate }) => {
   const [queries, setQueries] = useState<Query[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
   const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
   const [showModal, setShowModal] = useState(false);
   const [adminResponse, setAdminResponse] = useState('');
   const [processingAction, setProcessingAction] = useState<string | null>(null);
   const [activeTab, setActiveTab] = useState<'investor' | 'founder'>('investor');

   // Enhanced form state for editing
   const [editingQuery, setEditingQuery] = useState<Query | null>(null);
   const [editFormData, setEditFormData] = useState<any>({});

   // History and tracking state
   const [queryHistory, setQueryHistory] = useState<QueryHistoryItem[]>([]);
   const [showHistory, setShowHistory] = useState(false);
   const [historyFilter, setHistoryFilter] = useState<'all' | 'received' | 'sent'>('all');

   // WebSocket state
   const [isConnected, setIsConnected] = useState(false);
   const [socketRef, setSocketRef] = useState<any>(null);

   // Notification state
   const [notifications, setNotifications] = useState<any[]>([]);

   // Add notification function
   const addNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
     const notification = {
       id: Date.now(),
       message,
       type,
       timestamp: new Date()
     };
     setNotifications(prev => [notification, ...prev.slice(0, 4)]); // Keep only last 5 notifications

     // Auto-remove notification after 5 seconds
     setTimeout(() => {
       setNotifications(prev => prev.filter(n => n.id !== notification.id));
     }, 5000);
   };

   // Initialize WebSocket connection
   useEffect(() => {
     const initializeWebSocket = async () => {
       try {
         const token = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : '';
         if (token) {
           const wsClient = WebSocketClient;
           setSocketRef(wsClient);

           // Connect WebSocket if not already connected
           if (!wsClient.isConnected()) {
             console.log('Initializing AdminQueryManagement WebSocket connection...');
             await wsClient.connect(token);
             console.log('AdminQueryManagement WebSocket connection established successfully');
             setIsConnected(true);
           } else {
             console.log('AdminQueryManagement WebSocket already connected');
             setIsConnected(true);
           }

           // Listen for real-time query updates
           wsClient.on('query:updated', (data: any) => {
             console.log('Real-time query update received:', data);
             if (data.query) {
               setQueries(prevQueries =>
                 prevQueries.map(q => q._id === data.query._id ? data.query : q)
               );
               fetchQueryHistory(); // Refresh history
             }
           });

           wsClient.on('query:new', (data: any) => {
             console.log('New query received:', data);
             if (data.query) {
               setQueries(prevQueries => [data.query, ...prevQueries]);
               fetchQueryHistory(); // Refresh history
             }
           });

           wsClient.on('query:approved', (data: any) => {
             console.log('Query approved:', data);
             if (data.query) {
               setQueries(prevQueries =>
                 prevQueries.map(q => q._id === data.query._id ? data.query : q)
               );
               fetchQueryHistory(); // Refresh history
             }
           });

           wsClient.on('query:rejected', (data: any) => {
             console.log('Query rejected:', data);
             if (data.query) {
               setQueries(prevQueries =>
                 prevQueries.map(q => q._id === data.query._id ? data.query : q)
               );
               fetchQueryHistory(); // Refresh history
             }
           });

           wsClient.on('query:sent', (data: any) => {
             console.log('Query sent:', data);
             if (data.query) {
               setQueries(prevQueries =>
                 prevQueries.map(q => q._id === data.query._id ? data.query : q)
               );
               fetchQueryHistory(); // Refresh history
             }
           });
         }
       } catch (error) {
         console.error('Failed to initialize AdminQueryManagement WebSocket:', error);
         setIsConnected(false);
       }
     };

     fetchQueries();
     fetchQueryHistory();
     initializeWebSocket();

     // Cleanup WebSocket on unmount
     return () => {
       if (socketRef) {
         console.log('Cleaning up AdminQueryManagement WebSocket connection');
         socketRef.disconnect();
       }
     };
   }, []);

  const fetchQueries = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/queries/all', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : ''}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch queries');
      }

      const data = await response.json();
      setQueries(data.queries || []);
    } catch (err: any) {
      console.error('Error fetching queries:', err);
      setError(err.message || 'Failed to fetch queries');
    } finally {
      setLoading(false);
    }
  };

  const fetchQueryHistory = async () => {
    try {
      const response = await fetch('/api/queries/history', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : ''}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setQueryHistory(data.history || []);
      }
    } catch (err: any) {
      console.error('Error fetching query history:', err);
    }
  };

  const handleApproveQuery = async (queryId: string, queryType: 'investor' | 'founder') => {
    setProcessingAction(queryId);
    try {
      // Update query status
      const response = await fetch(`/api/queries/${queryId}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : ''}`
        },
        body: JSON.stringify({
          queryType
        })
      });

      if (!response.ok) {
        throw new Error('Failed to approve query');
      }

      // Refresh queries and history
      await fetchQueries();
      await fetchQueryHistory();

      if (onQueryUpdate) {
        onQueryUpdate();
      }

      addNotification(`Query approved and sent to ${queryType === 'investor' ? 'founder' : 'investor'} successfully!`, 'success');
    } catch (err: any) {
      console.error('Error approving query:', err);
      addNotification('Failed to approve query. Please try again.', 'error');
    } finally {
      setProcessingAction(null);
    }
  };

  const handleRejectQuery = async (queryId: string, queryType: 'investor' | 'founder') => {
    setProcessingAction(queryId);
    try {
      // Update query status
      const response = await fetch(`/api/queries/${queryId}/reject`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : ''}`
        },
        body: JSON.stringify({
          queryType
        })
      });

      if (!response.ok) {
        throw new Error('Failed to reject query');
      }

      // Refresh queries and history
      await fetchQueries();
      await fetchQueryHistory();

      if (onQueryUpdate) {
        onQueryUpdate();
      }

      addNotification(`Query rejected successfully!`, 'success');
    } catch (err: any) {
      console.error('Error rejecting query:', err);
      addNotification('Failed to reject query. Please try again.', 'error');
    } finally {
      setProcessingAction(null);
    }
  };

  const handleSendToUser = async (queryId: string, targetUserType: string) => {
    setProcessingAction(queryId);
    try {
      const response = await fetch(`/api/queries/${queryId}/send-to-user`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : ''}`
        },
        body: JSON.stringify({ targetUserType })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(errorData.message || 'Failed to send query to user');
      }

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || 'Failed to send query to user');
      }

      await fetchQueries();
      await fetchQueryHistory();
      addNotification(`Query sent to ${targetUserType} successfully!`, 'success');
    } catch (err: any) {
      console.error('Error sending query to user:', err);
      addNotification(`Failed to send query to user: ${err.message}`, 'error');
    } finally {
      setProcessingAction(null);
    }
  };

  const handleViewQuery = (query: Query) => {
    setSelectedQuery(query);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedQuery(null);
    setAdminResponse('');
    setEditingQuery(null);
    setEditFormData({});
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-500/20 text-blue-300';
      case 'in-progress': return 'bg-yellow-500/20 text-yellow-300';
      case 'responded': return 'bg-green-500/20 text-green-300';
      case 'closed': return 'bg-gray-500/20 text-gray-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-400';
      case 'Medium': return 'text-yellow-400';
      case 'Low': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  // Enhanced functions for the new form
  const handleEditQuery = (query: Query) => {
    setEditingQuery(query);
    setEditFormData({
      primaryIntent: query.primaryIntent || '',
      areasOfInterest: query.areasOfInterest || [],
      originalQuestion: query.originalQuestion || query.message,
      adminApprovedText: query.adminApprovedText || '',
      topicsSelected: query.topicsSelected || [],
      otherIntent: ''
    });
  };

  const handleSaveEdit = async () => {
    if (!editingQuery) return;

    try {
      // Validate required fields
      if (!editFormData.adminApprovedText || editFormData.adminApprovedText.trim() === '') {
        addNotification('Admin-approved text is required', 'error');
        return;
      }

      const response = await fetch(`/api/queries/${editingQuery._id}/details`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : ''}`
        },
        body: JSON.stringify({
          ...editFormData,
          // Ensure we're sending the correct data structure
          primaryIntent: editFormData.primaryIntent || editingQuery.primaryIntent,
          areasOfInterest: editFormData.areasOfInterest || editingQuery.areasOfInterest || [],
          originalQuestion: editFormData.originalQuestion || editingQuery.originalQuestion || editingQuery.message,
          adminApprovedText: editFormData.adminApprovedText,
          topicsSelected: editFormData.topicsSelected || editingQuery.topicsSelected || []
        })
      });

      const result = await response.json();
      
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update query');
      }

      // Update the local state immediately
      setQueries(prevQueries => 
        prevQueries.map(q => 
          q._id === editingQuery._id 
            ? { ...q, ...editFormData, ...result.query }
            : q
        )
      );

      await fetchQueries();
      await fetchQueryHistory();
      setEditingQuery(null);
      setEditFormData({});
      addNotification('Query updated and saved successfully!', 'success');
    } catch (err: any) {
      console.error('Error updating query:', err);
      addNotification(`Failed to save changes: ${err.message}`, 'error');
    }
  };

  // Check for contact info in text
  const detectContactInfo = (text: string): boolean => {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?(\d{3})\)?[-.\s]?(\d{3})[-.\s]?(\d{4})/;
    const urlRegex = /https?:\/\/[^\s]+/;

    return emailRegex.test(text) || phoneRegex.test(text) || urlRegex.test(text);
  };

  // Filter queries by user type
  const investorQueries = queries.filter(q => q.userType === 'Investor' || q.userType === 'Knowledge Investor' || q.userType === 'Finance Investor');
  const founderQueries = queries.filter(q => q.userType === 'Founder');

  // Filter history
  const filteredHistory = queryHistory.filter(item => {
    if (historyFilter === 'all') return true;
    if (historyFilter === 'received') return item.action.includes('received') || item.action.includes('submitted');
    if (historyFilter === 'sent') return item.action.includes('sent') || item.action.includes('approved');
    return true;
  });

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
        <button
          onClick={fetchQueries}
          className="mt-2 bg-red-200 hover:bg-red-300 text-red-800 font-bold py-1 px-4 rounded text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header Section */}
      <div className="border-b border-gray-200 pb-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold text-gray-800">Review & Approve Queries</h2>
            {/* Connection Status Indicator */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
              <span className={`text-sm font-medium ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                {isConnected ? 'Real-time Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
          <button
            onClick={fetchQueries}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="fixed top-4 right-4 z-50 space-y-2">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 rounded-lg shadow-lg max-w-sm animate-in slide-in-from-right ${
                  notification.type === 'success'
                    ? 'bg-green-500 text-white'
                    : notification.type === 'error'
                    ? 'bg-red-500 text-white'
                    : 'bg-blue-500 text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  {notification.type === 'success' && <CheckCircle size={16} />}
                  {notification.type === 'error' && <XCircle size={16} />}
                  {notification.type === 'info' && <AlertCircle size={16} />}
                  <span className="text-sm font-medium">{notification.message}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Query Details */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <span className="font-semibold">Query ID:</span>
            <span>{selectedQuery?._id || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">Product:</span>
            <span>{selectedQuery?.product?.pitchDeck?.startupName || selectedQuery?.product?.name || selectedQuery?.category || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">User Email:</span>
            <span>{selectedQuery?.user?.email || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">Current Status:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedQuery?.status || 'new')}`}>
              {selectedQuery?.status || 'New'}
            </span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab('investor')}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'investor'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Investor's Submitted Queries ({investorQueries.length})
        </button>
        <button
          onClick={() => setActiveTab('founder')}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === 'founder'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Founder's Submitted Questions ({founderQueries.length})
        </button>
      </div>

      {/* Investor Queries Section */}
      {activeTab === 'investor' && (
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-gray-800">Investor's Submitted Queries</h3>

          {investorQueries.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
              <p>No investor queries to review at this time.</p>
            </div>
          ) : (
            investorQueries.map((query) => (
              <div key={query._id} className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors">
                {/* Query Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{query.subject}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(query.status)}`}>
                      {query.status}
                    </span>
                    <span className={`text-xs font-medium ${getPriorityColor(query.priority)}`}>
                      {query.priority}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <User size={14} />
                    <span>{query.user.name} ({query.userType})</span>
                    <Calendar size={14} />
                    <span>{new Date(query.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Product Information */}
                {query.product && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                    <h5 className="font-medium text-blue-800 mb-1">Product Information</h5>
                    <p className="text-sm text-blue-700">
                      <strong>Product:</strong> {query.product.pitchDeck?.startupName || query.product.name}
                    </p>
                    <p className="text-sm text-blue-700">
                      <strong>Category:</strong> {query.product.category}
                    </p>
                  </div>
                )}

                {/* Interest Categories */}
                {query.interestCategories && query.interestCategories.length > 0 && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Interest Categories</label>
                    <div className="flex flex-wrap gap-2">
                      {query.interestCategories.map((category, index) => (
                        <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          {category}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Primary Intent Radio Buttons */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Primary Intent</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Equity Investment', 'Debt Funding', 'Strategic Partnership', 'Clinical Trials', 'Technology Licensing', 'Acquisition Interest', 'Mentorship / Advisory', 'Other'].map((intent) => (
                      <label key={intent} className="flex items-center">
                        <input
                          type="radio"
                          name={`primaryIntent-${query._id}`}
                          value={intent}
                          checked={editingQuery?._id === query._id ? editFormData.primaryIntent === intent : query.primaryIntent === intent}
                          onChange={(e) => {
                            if (editingQuery?._id === query._id) {
                              setEditFormData({...editFormData, primaryIntent: e.target.value});
                            }
                          }}
                          disabled={editingQuery?._id !== query._id}
                          className="mr-2"
                        />
                        <span className="text-sm">{intent}</span>
                      </label>
                    ))}
                  </div>
                  {editingQuery?._id === query._id && editFormData.primaryIntent === 'Other' && (
                    <input
                      type="text"
                      placeholder="Specify other intent"
                      value={editFormData.otherIntent || ''}
                      onChange={(e) => setEditFormData({...editFormData, otherIntent: e.target.value})}
                      className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                  )}
                  {query.otherIntent && (
                    <div className="mt-2 p-2 bg-gray-100 rounded-md">
                      <span className="text-sm text-gray-700"><strong>Other Intent:</strong> {query.otherIntent}</span>
                    </div>
                  )}
                </div>

                {/* Areas of Interest Checkboxes */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Areas of Interest</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Financials & Valuation', 'Market Opportunity & Size', 'Team & Experience', 'Technology & IP', 'Product Roadmap', 'Customer Acquisition', 'Regulatory & Legal', 'Exit Strategy', 'Sustainability & ESG', 'Partnerships & Channels', 'Competitor Analysis'].map((area) => (
                      <label key={area} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={editingQuery?._id === query._id
                            ? editFormData.areasOfInterest?.includes(area) || false
                            : query.areasOfInterest?.includes(area) || false
                          }
                          onChange={(e) => {
                            if (editingQuery?._id === query._id) {
                              const current = editFormData.areasOfInterest || [];
                              const updated = e.target.checked
                                ? [...current, area]
                                : current.filter((a: string) => a !== area);
                              setEditFormData({...editFormData, areasOfInterest: updated});
                            }
                          }}
                          disabled={editingQuery?._id !== query._id}
                          className="mr-2"
                        />
                        <span className="text-sm">{area}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Original Question */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Original Question</label>
                  <textarea
                    value={editingQuery?._id === query._id ? editFormData.originalQuestion : (query.originalQuestion || query.message)}
                    onChange={(e) => setEditFormData({...editFormData, originalQuestion: e.target.value})}
                    disabled={editingQuery?._id !== query._id}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>

                {/* Admin-Approved Text */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Admin-Approved Text</label>
                  <textarea
                    value={editingQuery?._id === query._id ? editFormData.adminApprovedText : (query.adminApprovedText || '')}
                    onChange={(e) => setEditFormData({...editFormData, adminApprovedText: e.target.value})}
                    disabled={editingQuery?._id !== query._id}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    placeholder="Enter approved response text..."
                  />
                </div>

                {/* Warning Message */}
                {detectContactInfo(query.message) && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={16} className="text-red-500" />
                      <span className="text-red-700 font-medium text-sm">
                        DANGER: Potential contact info detected! Please remove before approving.
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 justify-end flex-wrap">
                  {editingQuery?._id === query._id ? (
                    <>
                      <button
                        onClick={handleSaveEdit}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
                      >
                        <Save size={16} />
                        Save Changes
                      </button>
                      <button
                        onClick={() => setEditingQuery(null)}
                        className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEditQuery(query)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                      >
                        <Edit size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleViewQuery(query)}
                        className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors flex items-center gap-2"
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                      <button
                        onClick={() => handleSendToUser(query._id, 'Founder')}
                        disabled={processingAction === query._id}
                        className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                      >
                        <Send size={16} />
                        Send to Founder
                      </button>
                      <button
                        onClick={() => handleApproveQuery(query._id, 'investor')}
                        disabled={processingAction === query._id}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                      >
                        <CheckCircle size={16} />
                        Approve & Send to Founder
                      </button>
                      <button
                        onClick={() => handleRejectQuery(query._id, 'investor')}
                        disabled={processingAction === query._id}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                      >
                        <XCircle size={16} />
                        Reject / Request Revision
                      </button>
                    </>
                  )}
                </div>

                {/* Processing Indicator */}
                {processingAction === query._id && (
                  <div className="flex items-center gap-2 text-sm text-blue-600 mt-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500"></div>
                    Processing...
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Founder Queries Section */}
      {activeTab === 'founder' && (
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-gray-800">Founder's Submitted Questions</h3>

          {founderQueries.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
              <p>No founder questions to review at this time.</p>
            </div>
          ) : (
            founderQueries.map((query) => (
              <div key={query._id} className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors">
                {/* Query Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{query.subject}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(query.status)}`}>
                      {query.status}
                    </span>
                    <span className={`text-xs font-medium ${getPriorityColor(query.priority)}`}>
                      {query.priority}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <User size={14} />
                    <span>{query.user.name} ({query.userType})</span>
                    <Calendar size={14} />
                    <span>{new Date(query.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Topics Selected Radio Buttons */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Topics Selected</label>
                  <div className="flex gap-4">
                    {['Investment Criteria', 'Next Steps', 'Funding Strategy', 'Other'].map((topic) => (
                      <label key={topic} className="flex items-center">
                        <input
                          type="radio"
                          name={`topicsSelected-${query._id}`}
                          value={topic}
                          checked={editingQuery?._id === query._id
                            ? editFormData.topicsSelected?.includes(topic) || false
                            : query.topicsSelected?.includes(topic) || false
                          }
                          onChange={(e) => {
                            if (editingQuery?._id === query._id) {
                              setEditFormData({...editFormData, topicsSelected: [e.target.value]});
                            }
                          }}
                          disabled={editingQuery?._id !== query._id}
                          className="mr-2"
                        />
                        <span className="text-sm">{topic}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Original Question */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Original Question</label>
                  <textarea
                    value={editingQuery?._id === query._id ? editFormData.originalQuestion : (query.originalQuestion || query.message)}
                    onChange={(e) => setEditFormData({...editFormData, originalQuestion: e.target.value})}
                    disabled={editingQuery?._id !== query._id}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>

                {/* Admin-Approved Text */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Admin-Approved Text</label>
                  <textarea
                    value={editingQuery?._id === query._id ? editFormData.adminApprovedText : (query.adminApprovedText || '')}
                    onChange={(e) => setEditFormData({...editFormData, adminApprovedText: e.target.value})}
                    disabled={editingQuery?._id !== query._id}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    placeholder="Enter approved response text..."
                  />
                </div>

                {/* Warning Message */}
                {detectContactInfo(query.message) && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={16} className="text-red-500" />
                      <span className="text-red-700 font-medium text-sm">
                        DANGER: Potential contact info detected! Please remove before approving.
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 justify-end flex-wrap">
                  {editingQuery?._id === query._id ? (
                    <>
                      <button
                        onClick={handleSaveEdit}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
                      >
                        <Save size={16} />
                        Save Changes
                      </button>
                      <button
                        onClick={() => setEditingQuery(null)}
                        className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEditQuery(query)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                      >
                        <Edit size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleViewQuery(query)}
                        className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors flex items-center gap-2"
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                      <button
                        onClick={() => handleSendToUser(query._id, 'Investor')}
                        disabled={processingAction === query._id}
                        className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                      >
                        <Send size={16} />
                        Send to Investor
                      </button>
                      <button
                        onClick={() => handleApproveQuery(query._id, 'founder')}
                        disabled={processingAction === query._id}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                      >
                        <CheckCircle size={16} />
                        Approve & Send to Investor
                      </button>
                      <button
                        onClick={() => handleRejectQuery(query._id, 'founder')}
                        disabled={processingAction === query._id}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                      >
                        <XCircle size={16} />
                        Reject / Request Revision
                      </button>
                    </>
                  )}
                </div>

                {/* Processing Indicator */}
                {processingAction === query._id && (
                  <div className="flex items-center gap-2 text-sm text-blue-600 mt-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500"></div>
                    Processing...
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Query History Section */}
      <div className="border-t border-gray-200 pt-6 mt-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <History size={20} />
            Query History & Tracking
          </h3>
          <div className="flex gap-2">
            <select
              value={historyFilter}
              onChange={(e) => setHistoryFilter(e.target.value as 'all' | 'received' | 'sent')}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            >
              <option value="all">All History</option>
              <option value="received">Received Queries</option>
              <option value="sent">Sent Queries</option>
            </select>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            >
              {showHistory ? 'Hide History' : 'Show History'}
            </button>
          </div>
        </div>

        {showHistory && (
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredHistory.length === 0 ? (
                <div className="text-center text-gray-500 py-4">
                  <Clock size={24} className="mx-auto mb-2 opacity-50" />
                  <p>No history records found</p>
                </div>
              ) : (
                filteredHistory.map((item) => (
                  <div key={item._id} className="flex items-start gap-3 p-3 bg-white rounded-md border border-gray-200">
                    <div className="flex-shrink-0 mt-1">
                      {item.action === 'approved' && <CheckCircle size={16} className="text-green-500" />}
                      {item.action === 'rejected' && <XCircle size={16} className="text-red-500" />}
                      {item.action === 'sent' && <Send size={16} className="text-blue-500" />}
                      {item.action === 'edited' && <Edit size={16} className="text-purple-500" />}
                      {item.action === 'received' && <ArrowLeft size={16} className="text-orange-500" />}
                      {!['approved', 'rejected', 'sent', 'edited', 'received'].includes(item.action) && <AlertCircle size={16} className="text-gray-500" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-gray-900 capitalize">{item.action} Query</p>
                          <p className="text-sm text-gray-600">{item.details}</p>
                        </div>
                        <div className="text-right text-xs text-gray-500">
                          <p>{item.performedBy}</p>
                          <p>{new Date(item.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Section */}
      <div className="border-t border-gray-200 pt-6 mt-6">
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-600">
            <p>Total Queries: <span className="font-semibold">{queries.length}</span></p>
            <p>Investor Queries: <span className="font-semibold text-blue-600">{investorQueries.length}</span> | Founder Queries: <span className="font-semibold text-green-600">{founderQueries.length}</span></p>
          </div>
          <div className="flex justify-end">
            <button
              onClick={closeModal}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close Modal
            </button>
          </div>
        </div>
      </div>

      {/* Query Detail Modal */}
      {showModal && selectedQuery && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedQuery.subject}</h2>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>From: {selectedQuery.user.name} ({selectedQuery.userType})</span>
                    <span>{new Date(selectedQuery.createdAt).toLocaleDateString()}</span>
                    {selectedQuery.queryType && selectedQuery.targetUserType && (
                      <span className="text-blue-600 font-medium">
                        Route: {selectedQuery.queryType === 'investor_to_founder' ? 'Investor → Founder' : 'Founder → Investor'}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">Query Details</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedQuery.message}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedQuery.status)}`}>
                    Status: {selectedQuery.status}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedQuery.priority)}`}>
                    Priority: {selectedQuery.priority}
                  </span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                    Category: {selectedQuery.category}
                  </span>
                </div>

                {/* Query History for this specific query */}
                {selectedQuery.history && selectedQuery.history.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Query Timeline</h3>
                    <div className="space-y-2">
                      {selectedQuery.history.map((historyItem: QueryHistoryItem, index: number) => (
                        <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 rounded-md">
                          <div className="flex-shrink-0">
                            {historyItem.action === 'approved' && <CheckCircle size={14} className="text-green-500" />}
                            {historyItem.action === 'rejected' && <XCircle size={14} className="text-red-500" />}
                            {historyItem.action === 'sent' && <Send size={14} className="text-blue-500" />}
                            {historyItem.action === 'edited' && <Edit size={14} className="text-purple-500" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-700">{historyItem.details}</p>
                            <p className="text-xs text-gray-500">
                              {historyItem.performedBy} • {new Date(historyItem.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedQuery.responses && selectedQuery.responses.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Previous Responses</h3>
                    <div className="space-y-2">
                      {selectedQuery.responses.map((response: any, index: number) => (
                        <div key={index} className="bg-blue-50 p-3 rounded-lg">
                          <p className="text-sm text-gray-700">{response.response}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            Responded: {new Date(response.respondedAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                <button
                  onClick={() => handleRejectQuery(selectedQuery._id, selectedQuery.userType.toLowerCase() as 'investor' | 'founder')}
                  className="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Reject Query
                </button>
                <button
                  onClick={() => handleApproveQuery(selectedQuery._id, selectedQuery.userType.toLowerCase() as 'investor' | 'founder')}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Approve Query
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminQueryManagement;