import React, { useState } from 'react';
import { Send, User, MessageSquare } from 'lucide-react';

interface SuperAdminQueryFormProps {
  onQuerySubmitted?: () => void;
}

const SuperAdminQueryForm: React.FC<SuperAdminQueryFormProps> = ({ onQuerySubmitted }) => {
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    targetUserType: 'Founder' as 'Founder' | 'Investor',
    priority: 'Medium' as 'High' | 'Medium' | 'Low',
    category: 'General'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      
      const response = await fetch('/api/queries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert('Query sent successfully!');
        setFormData({
          subject: '',
          message: '',
          targetUserType: 'Founder',
          priority: 'Medium',
          category: 'General'
        });
        if (onQuerySubmitted) {
          onQuerySubmitted();
        }
      } else {
        alert('Failed to send query');
      }
    } catch (error) {
      console.error('Error sending query:', error);
      alert('Failed to send query');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <MessageSquare className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">Send Query</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target User Type
            </label>
            <select
              value={formData.targetUserType}
              onChange={(e) => setFormData({...formData, targetUserType: e.target.value as 'Founder' | 'Investor'})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Founder">Founder</option>
              <option value="Investor">Investor</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({...formData, priority: e.target.value as 'High' | 'Medium' | 'Low'})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subject
          </label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData({...formData, subject: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter query subject..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message
          </label>
          <textarea
            value={formData.message}
            onChange={(e) => setFormData({...formData, message: e.target.value})}
            rows={6}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your message..."
            required
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            <Send size={16} />
            {loading ? 'Sending...' : 'Send Query'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SuperAdminQueryForm;