import React, { useState, useEffect } from 'react';
import { X, Send, User, Calendar, Package, MessageSquare, CheckCircle, XCircle, AlertTriangle, Edit } from 'lucide-react';

interface Query {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    userType: string;
  };
  subject: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
  product?: {
    _id: string;
    name: string;
    category: string;
  };
  primaryIntent?: string;
  areasOfInterest?: string[];
  interestCategories?: string[];
  adminApprovedText?: string;
}

interface QueryManagementModalProps {
  query: Query | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (queryId: string, targetUserType: string) => Promise<void>;
  onReject: (queryId: string) => Promise<void>;
  onSendToUser: (queryId: string, targetUserType: string) => Promise<void>;
  onEdit?: (queryId: string, editData: any) => Promise<void>;
}

const QueryManagementModal: React.FC<QueryManagementModalProps> = ({
  query,
  isOpen,
  onClose,
  onApprove,
  onReject,
  onSendToUser,
  onEdit
}) => {
  const [processing, setProcessing] = useState(false);
  const [responseText, setResponseText] = useState('');
  const [targetUserType, setTargetUserType] = useState<'Founder' | 'Investor'>('Founder');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    subject: '',
    message: '',
    adminApprovedText: '',
    primaryIntent: '',
    areasOfInterest: [] as string[]
  });

  useEffect(() => {
    if (query) {
      // Auto-determine target user type based on query sender
      if (query.user.userType === 'Investor' || query.user.userType === 'Knowledge Investor' || query.user.userType === 'Finance Investor') {
        setTargetUserType('Founder');
      } else if (query.user.userType === 'Founder') {
        setTargetUserType('Investor');
      }
      
      // Initialize edit data
      setEditData({
        subject: query.subject || '',
        message: query.message || '',
        adminApprovedText: query.adminApprovedText || '',
        primaryIntent: query.primaryIntent || '',
        areasOfInterest: query.areasOfInterest || []
      });
    }
  }, [query]);

  if (!isOpen || !query) return null;

  const handleApprove = async () => {
    setProcessing(true);
    try {
      await onApprove(query._id, targetUserType);
      onClose();
    } catch (error) {
      console.error('Error approving query:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    setProcessing(true);
    try {
      await onReject(query._id);
      onClose();
    } catch (error) {
      console.error('Error rejecting query:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleSendToUser = async () => {
    setProcessing(true);
    try {
      await onSendToUser(query._id, targetUserType);
      onClose();
    } catch (error) {
      console.error('Error sending to user:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleEdit = async () => {
    if (!onEdit) return;
    
    setProcessing(true);
    try {
      await onEdit(query._id, editData);
      setIsEditing(false);
      onClose();
    } catch (error) {
      console.error('Error editing query:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Query Management</h2>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <User size={14} />
                  <span>{query.user.name} ({query.user.userType})</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  <span>{new Date(query.createdAt).toLocaleDateString()}</span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(query.status)}`}>
                  {query.status}
                </span>
                <span className={`text-xs font-medium ${getPriorityColor(query.priority)}`}>
                  {query.priority} Priority
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Query Details */}
            <div className="space-y-6">
              {/* Subject */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Subject</h3>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{query.subject}</p>
              </div>

              {/* Product Information */}
              {query.product && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
                    <Package size={18} />
                    Product Information
                  </h3>
                  <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
                    <p className="text-sm text-blue-700">
                      <strong>Product:</strong> {query.product.name}
                    </p>
                    <p className="text-sm text-blue-700">
                      <strong>Category:</strong> {query.product.category}
                    </p>
                  </div>
                </div>
              )}

              {/* Primary Intent */}
              {query.primaryIntent && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Primary Intent</h3>
                  <p className="text-gray-700 bg-green-50 border border-green-200 p-3 rounded-lg">
                    {query.primaryIntent}
                  </p>
                </div>
              )}

              {/* Interest Categories */}
              {query.interestCategories && query.interestCategories.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Interest Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {query.interestCategories.map((category, index) => (
                      <span key={index} className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Areas of Interest */}
              {query.areasOfInterest && query.areasOfInterest.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Areas of Interest</h3>
                  <div className="grid grid-cols-1 gap-2">
                    {query.areasOfInterest.map((area, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle size={14} className="text-green-500" />
                        <span className="text-sm text-gray-700">{area}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Original Message */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <MessageSquare size={18} />
                  Original Message
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <p className="text-gray-700 whitespace-pre-wrap">{query.message}</p>
                </div>
              </div>
            </div>

            {/* Right Column - Actions */}
            <div className="space-y-6">
              {/* Target User Selection */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Send To</h3>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="targetUserType"
                      value="Founder"
                      checked={targetUserType === 'Founder'}
                      onChange={(e) => setTargetUserType(e.target.value as 'Founder' | 'Investor')}
                      className="mr-2"
                    />
                    <span>Founder</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="targetUserType"
                      value="Investor"
                      checked={targetUserType === 'Investor'}
                      onChange={(e) => setTargetUserType(e.target.value as 'Founder' | 'Investor')}
                      className="mr-2"
                    />
                    <span>Investor</span>
                  </label>
                </div>
              </div>

              {/* Admin Approved Text */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Admin Approved Text</h3>
                <textarea
                  value={isEditing ? editData.adminApprovedText : (query.adminApprovedText || '')}
                  onChange={(e) => isEditing && setEditData({...editData, adminApprovedText: e.target.value})}
                  readOnly={!isEditing}
                  rows={4}
                  className={`w-full px-3 py-2 border border-gray-300 rounded-md ${isEditing ? 'bg-white' : 'bg-gray-50'}`}
                  placeholder="No admin approved text yet..."
                />
              </div>

              {/* Edit Fields - Only show when editing */}
              {isEditing && (
                <>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Subject</h3>
                    <input
                      type="text"
                      value={editData.subject}
                      onChange={(e) => setEditData({...editData, subject: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      placeholder="Enter subject..."
                    />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Message</h3>
                    <textarea
                      value={editData.message}
                      onChange={(e) => setEditData({...editData, message: e.target.value})}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      placeholder="Enter message..."
                    />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Primary Intent</h3>
                    <select
                      value={editData.primaryIntent}
                      onChange={(e) => setEditData({...editData, primaryIntent: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="">Select Intent</option>
                      <option value="Equity Investment">Equity Investment</option>
                      <option value="Debt Funding">Debt Funding</option>
                      <option value="Strategic Partnership">Strategic Partnership</option>
                      <option value="Clinical Trials">Clinical Trials</option>
                      <option value="Technology Licensing">Technology Licensing</option>
                      <option value="Acquisition Interest">Acquisition Interest</option>
                      <option value="Mentorship / Advisory">Mentorship / Advisory</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </>
              )}

              {/* Warning for Contact Info */}
              {(query.message.includes('@') || query.message.includes('phone') || query.message.includes('email')) && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={16} className="text-red-500" />
                    <span className="text-red-700 font-medium text-sm">
                      Warning: Potential contact information detected in message
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleEdit}
                      disabled={processing}
                      className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle size={16} />
                      Save Changes
                    </button>
                    <button
                      onClick={handleEditToggle}
                      disabled={processing}
                      className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <X size={16} />
                      Cancel Edit
                    </button>
                  </>
                ) : (
                  <>
                    {onEdit && (
                      <button
                        onClick={handleEditToggle}
                        disabled={processing}
                        className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                      >
                        <Edit size={16} />
                        Edit Query
                      </button>
                    )}
                    
                    <button
                      onClick={handleSendToUser}
                      disabled={processing}
                      className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <Send size={16} />
                      Send to {targetUserType}
                    </button>

                    <button
                      onClick={handleApprove}
                      disabled={processing}
                      className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle size={16} />
                      Approve & Send to {targetUserType}
                    </button>

                    <button
                      onClick={handleReject}
                      disabled={processing}
                      className="w-full px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <XCircle size={16} />
                      Reject Query
                    </button>
                  </>
                )}
              </div>

              {processing && (
                <div className="flex items-center justify-center gap-2 text-blue-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500"></div>
                  <span className="text-sm">Processing...</span>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <button
              onClick={onClose}
              className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QueryManagementModal;