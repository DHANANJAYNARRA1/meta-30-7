import React, { useState } from 'react';
import { Calendar, Clock, Users, Video, Send } from 'lucide-react';
import { useApi } from '../hooks/useApi';

interface ZoomMeetingSchedulerProps {
  userType?: string;
}

const ZoomMeetingScheduler: React.FC<ZoomMeetingSchedulerProps> = ({ userType = 'SuperAdmin' }) => {
  const [formData, setFormData] = useState({
    topic: '',
    date: '',
    time: '',
    duration: 60,
    attendees: '',
    userEmail: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const api = useApi();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const meetingData = {
        topic: formData.topic || 'Video Meeting',
        start_time: `${formData.date}T${formData.time}`,
        duration: formData.duration,
        attendees: formData.attendees ? formData.attendees.split(',').map(email => email.trim()) : [],
        userEmail: formData.userEmail || undefined
      };

      const response = await api('/api/meetings/create-room', {
        method: 'POST',
        body: JSON.stringify(meetingData)
      });

      if (response.data) {
        setSuccess(true);
        setFormData({
          topic: '',
          date: '',
          time: '',
          duration: 60,
          attendees: '',
          userEmail: ''
        });
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err: any) {
      console.error('Error creating meeting:', err);
      setError(err.message || 'Failed to create meeting');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <Video size={24} className="text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-800">Schedule Zoom Meeting</h2>
      </div>

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <Video size={20} className="text-green-600" />
            <span className="text-green-800 font-medium">Meeting created successfully!</span>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <span className="text-red-800">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Meeting Topic *
          </label>
          <input
            type="text"
            name="topic"
            value={formData.topic}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter meeting topic"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time *
            </label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duration (minutes)
          </label>
          <select
            name="duration"
            value={formData.duration}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value={30}>30 minutes</option>
            <option value={60}>1 hour</option>
            <option value={90}>1.5 hours</option>
            <option value={120}>2 hours</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Attendee Emails (comma-separated)
          </label>
          <textarea
            name="attendees"
            value={formData.attendees}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="user1@example.com, user2@example.com"
          />
        </div>

        {userType === 'SuperAdmin' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Specific User Email (optional)
            </label>
            <input
              type="email"
              name="userEmail"
              value={formData.userEmail}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Send meeting link to specific user"
            />
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            type="button"
            onClick={() => setFormData({
              topic: '',
              date: '',
              time: '',
              duration: 60,
              attendees: '',
              userEmail: ''
            })}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Clear Form
          </button>
          <button
            type="submit"
            disabled={loading || !formData.topic.trim() || !formData.date || !formData.time}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {loading ? (
              <>
                <Video size={16} className="animate-pulse" />
                Creating...
              </>
            ) : (
              <>
                <Send size={16} />
                Create Meeting
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ZoomMeetingScheduler;