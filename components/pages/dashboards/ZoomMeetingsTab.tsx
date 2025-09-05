import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Video, X, Users, Calendar, ExternalLink, Send, MessageCircle, Trash2, Clock } from 'lucide-react';

interface Meeting {
  _id: string;
  topic: string;
  meetingId: string;
  status: string;
  createdAt: string;
  joinUrl: string;
  host?: {
    name: string;
    email: string;
  };
}

interface NewMeeting {
  topic: string;
  startTime: string;
  duration: number;
  userEmail: string;
}

const ZoomMeetingsTab: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateMeeting, setShowCreateMeeting] = useState(false);
  const [newMeeting, setNewMeeting] = useState<NewMeeting>({
    topic: '',
    startTime: '',
    duration: 60,
    userEmail: ''
  });

  const api = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const token = userInfo.token;
    
    if (!token) {
      throw new Error('Authentication token not found. Please log in again.');
    }
    
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
      }
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('userInfo');
        window.location.href = '/auth';
        throw new Error('Session expired. Please log in again.');
      }
      
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Request failed with status ${response.status}`);
    }
    
    return response.json();
  }, []);

  const fetchMeetings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api('/api/meetings');
      setMeetings(data.meetings || []);
    } catch (err: any) {
      console.error('Error fetching meetings:', err);
      setError(err.message || 'Failed to fetch meetings');
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchMeetings();
    const interval = setInterval(fetchMeetings, 30000);
    return () => clearInterval(interval);
  }, [fetchMeetings]);

  const createMeeting = async () => {
    if (!newMeeting.topic || !newMeeting.startTime) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const meetingData = {
        topic: newMeeting.topic,
        start_time: new Date(newMeeting.startTime).toISOString(),
        duration: newMeeting.duration,
        userEmail: newMeeting.userEmail || undefined
      };

      await api('/api/meetings/create', {
        method: 'POST',
        body: JSON.stringify(meetingData)
      });

      alert('Meeting created successfully!');
      setNewMeeting({ topic: '', startTime: '', duration: 60, userEmail: '' });
      setShowCreateMeeting(false);
      fetchMeetings();
    } catch (err: any) {
      console.error('Error creating meeting:', err);
      alert(`Failed to create meeting: ${err.message}`);
    }
  };

  const sendMeetingLink = async (meetingId: string, email: string) => {
    try {
      await api(`/api/meetings/${meetingId}/send-link`, {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      alert('Meeting link sent successfully!');
    } catch (err: any) {
      console.error('Error sending meeting link:', err);
      alert(`Failed to send meeting link: ${err.message}`);
    }
  };

  const scheduleMeeting = async () => {
    if (!newMeeting.topic || !newMeeting.startTime) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      const meetingData = {
        topic: newMeeting.topic,
        start_time: new Date(newMeeting.startTime).toISOString(),
        duration: newMeeting.duration,
        userEmail: newMeeting.userEmail || undefined,
        type: 'scheduled'
      };

      const response = await api('/api/meetings/schedule', {
        method: 'POST',
        body: JSON.stringify(meetingData)
      });

      alert(`Meeting scheduled successfully! Meeting ID: ${response.meetingId}`);
      setNewMeeting({ topic: '', startTime: '', duration: 60, userEmail: '' });
      setShowCreateMeeting(false);
      fetchMeetings();
    } catch (err: any) {
      console.error('Error scheduling meeting:', err);
      alert(`Failed to schedule meeting: ${err.message}`);
    }
  };

  const joinMeeting = (meetingId: string, joinUrl?: string) => {
    if (joinUrl) {
      window.open(joinUrl, '_blank');
    } else {
      // Generate Zoom join URL if not provided
      const zoomUrl = `https://zoom.us/j/${meetingId}`;
      window.open(zoomUrl, '_blank');
    }
  };

  const sendInvites = async (meetingId: string) => {
    const emails = prompt('Enter email addresses (comma-separated):');
    if (!emails) return;

    const emailList = emails.split(',').map(email => email.trim()).filter(email => email);
    
    try {
      await api(`/api/meetings/${meetingId}/invite`, {
        method: 'POST',
        body: JSON.stringify({ emails: emailList })
      });
      alert(`Invites sent to ${emailList.length} recipients!`);
    } catch (err: any) {
      console.error('Error sending invites:', err);
      alert(`Failed to send invites: ${err.message}`);
    }
  };

  const deleteMeeting = async (meetingId: string) => {
    if (!confirm('Are you sure you want to delete this meeting?')) return;

    try {
      await api(`/api/meetings/${meetingId}`, {
        method: 'DELETE'
      });
      alert('Meeting deleted successfully!');
      fetchMeetings();
    } catch (err: any) {
      console.error('Error deleting meeting:', err);
      alert(`Failed to delete meeting: ${err.message}`);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-white">Zoom Meetings Management</h3>
        <div className="flex items-center gap-4">
          <button
            onClick={fetchMeetings}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition"
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            onClick={() => setShowCreateMeeting(!showCreateMeeting)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition"
          >
            {showCreateMeeting ? <X size={18}/> : <Video size={18}/>} 
            {showCreateMeeting ? 'Cancel' : 'Create Meeting'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-6">
          <p>Error: {error}</p>
        </div>
      )}

      {showCreateMeeting && (
        <div className="bg-slate-800 rounded-lg p-6 mb-6 border border-slate-700">
          <h4 className="text-lg font-semibold text-white mb-4">Create New Meeting</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Meeting Topic *"
              value={newMeeting.topic}
              onChange={(e) => setNewMeeting({...newMeeting, topic: e.target.value})}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
            />
            <input
              type="datetime-local"
              value={newMeeting.startTime}
              onChange={(e) => setNewMeeting({...newMeeting, startTime: e.target.value})}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
            />
            <input
              type="number"
              placeholder="Duration (minutes)"
              value={newMeeting.duration}
              onChange={(e) => setNewMeeting({...newMeeting, duration: parseInt(e.target.value) || 60})}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
            />
            <input
              type="email"
              placeholder="User Email (optional)"
              value={newMeeting.userEmail}
              onChange={(e) => setNewMeeting({...newMeeting, userEmail: e.target.value})}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
            />
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={createMeeting}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Video size={16} /> Create Instant Meeting
            </button>
            <button
              onClick={scheduleMeeting}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <Clock size={16} /> Schedule Meeting
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-2">Total Meetings</h3>
          <p className="text-3xl font-bold text-indigo-400">{meetings.length}</p>
        </div>
        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-2">Active</h3>
          <p className="text-3xl font-bold text-green-400">
            {meetings.filter(m => m.status === 'waiting' || m.status === 'started').length}
          </p>
        </div>
        <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-2">Completed</h3>
          <p className="text-3xl font-bold text-gray-400">
            {meetings.filter(m => m.status === 'ended').length}
          </p>
        </div>
      </div>

      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
        <div className="p-4 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-white">Recent Meetings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Topic</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Meeting ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {meetings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                    No meetings found
                  </td>
                </tr>
              ) : (
                meetings.map((meeting) => (
                  <tr key={meeting._id} className="hover:bg-slate-700/50">
                    <td className="px-6 py-4 text-white">
                      {meeting.topic || 'Untitled Meeting'}
                    </td>
                    <td className="px-6 py-4 text-gray-300 font-mono text-sm">
                      {meeting.meetingId}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        meeting.status === 'waiting' ? 'bg-yellow-500/20 text-yellow-300' :
                        meeting.status === 'started' ? 'bg-green-500/20 text-green-300' :
                        meeting.status === 'ended' ? 'bg-gray-500/20 text-gray-300' :
                        'bg-blue-500/20 text-blue-300'
                      }`}>
                        {meeting.status || 'unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-300 text-sm">
                      {new Date(meeting.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => joinMeeting(meeting.meetingId, meeting.joinUrl)}
                          className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 flex items-center gap-1"
                        >
                          <Video size={12} /> Join
                        </button>
                        <button
                          onClick={() => sendInvites(meeting._id)}
                          className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 flex items-center gap-1"
                        >
                          <Send size={12} /> Send Invites
                        </button>
                        <button
                          onClick={() => {
                            const email = prompt('Enter email to send meeting link:');
                            if (email) sendMeetingLink(meeting._id, email);
                          }}
                          className="px-3 py-1 bg-purple-600 text-white text-xs rounded hover:bg-purple-700 flex items-center gap-1"
                        >
                          <MessageCircle size={12} /> Send Link
                        </button>
                        <button
                          onClick={() => deleteMeeting(meeting._id)}
                          className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 flex items-center gap-1"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ZoomMeetingsTab;