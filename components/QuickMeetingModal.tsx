import React, { useState } from 'react';
import { X, Video, Mail, Clock, Calendar } from 'lucide-react';

interface QuickMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onMeetingCreated?: (meetingData: any) => void;
}

const QuickMeetingModal: React.FC<QuickMeetingModalProps> = ({ isOpen, onClose, onMeetingCreated }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    topic: '',
    emails: [''],
    start_time: '',
    duration: 60,
    description: ''
  });

  const addEmailField = () => {
    setFormData(prev => ({
      ...prev,
      emails: [...prev.emails, '']
    }));
  };

  const removeEmailField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      emails: prev.emails.filter((_, i) => i !== index)
    }));
  };

  const updateEmail = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      emails: prev.emails.map((email, i) => i === index ? value : email)
    }));
  };

  const createQuickMeeting = async () => {
    setLoading(true);
    try {
      const validEmails = formData.emails.filter(email => email.trim() !== '');
      
      if (validEmails.length === 0) {
        alert('Please add at least one email address');
        return;
      }

      const response = await fetch('/api/zoom/meetings/quick-create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          topic: formData.topic || 'Quick Meeting',
          emails: validEmails,
          start_time: formData.start_time || new Date(Date.now() + 5 * 60 * 1000).toISOString(),
          duration: formData.duration,
          description: formData.description
        })
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Meeting created successfully! Meeting ID: ${data.meeting.id}`);
        
        if (onMeetingCreated) {
          onMeetingCreated(data.meeting);
        }
        
        // Reset form
        setFormData({
          topic: '',
          emails: [''],
          start_time: '',
          duration: 60,
          description: ''
        });
        
        onClose();
      } else {
        const error = await response.json();
        alert(`Error creating meeting: ${error.error}`);
      }
    } catch (error) {
      console.error('Error creating meeting:', error);
      alert('Error creating meeting');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-slate-800 p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-white flex items-center">
            <Video size={20} className="mr-2" />
            Quick Meeting
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Meeting Topic
            </label>
            <input
              type="text"
              value={formData.topic}
              onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
              placeholder="Enter meeting topic (optional)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
              placeholder="Meeting description (optional)"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                <Calendar size={14} className="inline mr-1" />
                Start Time
              </label>
              <input
                type="datetime-local"
                value={formData.start_time}
                onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
                className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none text-sm"
              />
              <p className="text-xs text-gray-400 mt-1">Leave empty for immediate start</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                <Clock size={14} className="inline mr-1" />
                Duration (min)
              </label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
                min="15"
                max="480"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              <Mail size={14} className="inline mr-1" />
              Invite Participants
            </label>
            {formData.emails.map((email, index) => (
              <div key={index} className="flex items-center space-x-2 mb-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => updateEmail(index, e.target.value)}
                  className="flex-1 px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
                  placeholder="participant@example.com"
                />
                {formData.emails.length > 1 && (
                  <button
                    onClick={() => removeEmailField(index)}
                    className="text-red-400 hover:text-red-300"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={addEmailField}
              className="text-purple-400 hover:text-purple-300 text-sm"
            >
              + Add another participant
            </button>
          </div>

          <div className="bg-blue-900/20 p-3 rounded-lg border border-blue-700">
            <p className="text-blue-300 text-sm">
              <strong>📧 Email Invitations:</strong> All participants will receive email invitations with meeting details and join links.
            </p>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={createQuickMeeting}
              disabled={loading}
              className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Video size={16} className="mr-2" />
              )}
              {loading ? 'Creating...' : 'Create & Send Invites'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickMeetingModal;