import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, X, Video, RefreshCw } from 'lucide-react';

interface Meeting {
  id: string;
  topic: string;
  start_time: string;
  duration: number;
  join_url: string;
}

interface MeetingSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MeetingSidebar({ isOpen, onClose }: MeetingSidebarProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    topic: '',
    start_time: '',
    duration: 60,
    attendees: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetchMeetings();
      // Set up real-time updates every 30 seconds
      const interval = setInterval(fetchMeetings, 30000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const fetchMeetings = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;
      const { token } = JSON.parse(userInfo);
      
      const userId = 'me';
      const response = await fetch(`/api/zoom/users/${userId}/meetings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setMeetings(data.meetings || []);
    } catch (error) {
      console.error('Error fetching meetings:', error);
    }
  };

  const createMeeting = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;
      const { token } = JSON.parse(userInfo);
      
      const attendeeEmails = formData.attendees.split(',').map(email => email.trim()).filter(email => email);
      const userId = 'me';
      
      const response = await fetch('/api/meetings/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          topic: formData.topic,
          start_time: formData.start_time,
          duration: formData.duration,
          attendees: attendeeEmails
        })
      });
      
      if (response.ok) {
        setShowCreateForm(false);
        setFormData({ topic: '', start_time: '', duration: 60, attendees: '' });
        fetchMeetings();
      } else {
        const errorData = await response.json();
        console.error('Meeting creation failed:', errorData);
      }
    } catch (error) {
      console.error('Error creating meeting:', error);
    }
  };

  const deleteMeeting = async (meetingId: string) => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;
      const { token } = JSON.parse(userInfo);
      
      const response = await fetch(`/api/zoom/meetings/${meetingId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        fetchMeetings();
      }
    } catch (error) {
      console.error('Error deleting meeting:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-xl z-50 border-l">
      <div className="p-4 border-b flex justify-between items-center bg-blue-50">
        <h3 className="font-semibold text-blue-800 flex items-center gap-2">
          <Video size={20} />
          Zoom Meetings
        </h3>
        <button onClick={onClose} className="p-1 hover:bg-blue-100 rounded">
          <X size={20} />
        </button>
      </div>
      
      <div className="p-4">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex-1 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Schedule Meeting
          </button>
          <button
            onClick={fetchMeetings}
            className="px-3 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            <RefreshCw size={16} />
          </button>
        </div>
        
        {showCreateForm && (
          <div className="mb-6 p-4 border rounded bg-gray-50">
            <input
              type="text"
              placeholder="Meeting Topic"
              value={formData.topic}
              onChange={(e) => setFormData({...formData, topic: e.target.value})}
              className="w-full mb-3 px-3 py-2 border rounded"
            />
            <input
              type="datetime-local"
              value={formData.start_time}
              onChange={(e) => setFormData({...formData, start_time: e.target.value})}
              className="w-full mb-3 px-3 py-2 border rounded"
            />
            <input
              type="number"
              placeholder="Duration (minutes)"
              value={formData.duration}
              onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
              className="w-full mb-3 px-3 py-2 border rounded"
            />
            <textarea
              placeholder="Attendee emails: founder@example.com, investor@example.com"
              value={formData.attendees}
              onChange={(e) => setFormData({...formData, attendees: e.target.value})}
              className="w-full mb-3 px-3 py-2 border rounded h-20"
            />
            <div className="text-xs text-gray-500 mb-3">
              Tip: Add founders, investors, admins, or superadmins
            </div>
            <div className="flex gap-2">
              <button
                onClick={createMeeting}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Create
              </button>
              <button
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
        
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {meetings.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <Video size={48} className="mx-auto mb-2 opacity-50" />
              <p>No meetings scheduled</p>
            </div>
          ) : (
            meetings.map(meeting => (
              <div key={meeting.id} className="p-3 border rounded hover:bg-gray-50 transition-colors">
                <h4 className="font-medium text-gray-800">{meeting.topic}</h4>
                <div className="text-sm text-gray-600 mt-1 space-y-1">
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    {new Date(meeting.start_time).toLocaleDateString()} at {new Date(meeting.start_time).toLocaleTimeString()}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    {meeting.duration} minutes
                  </div>
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => window.open(meeting.join_url, '_blank')}
                    className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
                  >
                    Join Meeting
                  </button>
                  <button
                    onClick={() => deleteMeeting(meeting.id)}
                    className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}