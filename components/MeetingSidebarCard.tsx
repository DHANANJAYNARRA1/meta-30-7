import React, { useState, useEffect } from 'react';
import { Calendar, Send, Video, Clock, User, Copy, ExternalLink, Users, CheckCircle, X } from 'lucide-react';

interface Meeting {
  _id: string;
  meetingId: string;
  topic: string;
  startTime: string;
  joinUrl: string;
  status: string;
  createdAt: string;
  participants: string[];
}

interface MeetingHistory {
  _id: string;
  meetingId: string;
  topic: string;
  createdBy: {
    name: string;
    email: string;
  };
  sentTo: Array<{
    userId: string;
    email: string;
    joined: boolean;
    joinedAt?: string;
  }>;
  joinUrl: string;
  createdAt: string;
}

interface MeetingSidebarCardProps {
  userType: string;
}

const MeetingSidebarCard: React.FC<MeetingSidebarCardProps> = ({ userType }) => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [meetingHistory, setMeetingHistory] = useState<MeetingHistory[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  
  const [meetingData, setMeetingData] = useState({
    topic: '',
    date: '',
    time: '',
    participants: [] as string[]
  });

  useEffect(() => {
    fetchMeetings();
    fetchUsers();
    fetchMeetingHistory();
  }, []);

  const fetchMeetings = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const response = await fetch('/api/meetings', {
        headers: { 'Authorization': `Bearer ${userInfo.token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMeetings(data.meetings || []);
      }
    } catch (error) {
      console.error('Error fetching meetings:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const targetType = userType === 'Founder' ? 'Investor' : 
                        userType === 'Investor' ? 'Founder' : 
                        'Founder,Investor';
      
      const response = await fetch(`/api/users?userType=${targetType}`, {
        headers: { 'Authorization': `Bearer ${userInfo.token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchMeetingHistory = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const response = await fetch('/api/meetings/history', {
        headers: { 'Authorization': `Bearer ${userInfo.token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMeetingHistory(data.history || []);
      }
    } catch (error) {
      console.error('Error fetching meeting history:', error);
    }
  };

  const scheduleMeeting = async () => {
    if (!meetingData.topic || !meetingData.date || !meetingData.time) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const response = await fetch('/api/meetings/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userInfo.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: meetingData.topic,
          date: meetingData.date,
          time: meetingData.time,
          participants: []
        })
      });

      if (response.ok) {
        const data = await response.json();
        const newMeeting: Meeting = {
          _id: data._id,
          meetingId: data.meetingId,
          topic: data.topic,
          startTime: data.startTime,
          joinUrl: data.joinUrl,
          status: data.status,
          createdAt: data.createdAt,
          participants: []
        };
        
        setMeetings(prev => [newMeeting, ...prev]);
        setSelectedMeeting(newMeeting);
        setShowUserModal(true);
        
        // Reset form
        setMeetingData({
          topic: '',
          date: '',
          time: '',
          participants: []
        });
        
        fetchMeetingHistory();
      }
    } catch (error) {
      console.error('Error scheduling meeting:', error);
      alert('Error scheduling meeting');
    } finally {
      setLoading(false);
    }
  };

  const sendMeetingLink = async () => {
    if (!selectedMeeting || selectedUsers.length === 0) return;
    
    setLoading(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const selectedUserEmails = users
        .filter(user => selectedUsers.includes(user._id))
        .map(user => user.email);

      const response = await fetch(`/api/meetings/${selectedMeeting._id}/send-link`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userInfo.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: selectedUserEmails[0] // Send to first selected user for now
        })
      });

      if (response.ok) {
        setShowUserModal(false);
        setSelectedUsers([]);
        fetchMeetingHistory();
        alert('Meeting link sent successfully!');
      }
    } catch (error) {
      console.error('Error sending meeting link:', error);
      alert('Error sending meeting link');
    } finally {
      setLoading(false);
    }
  };

  const copyMeetingLink = (link: string) => {
    navigator.clipboard.writeText(link);
    alert('Meeting link copied to clipboard!');
  };

  const joinMeeting = (meeting: Meeting) => {
    window.open(meeting.joinUrl, '_blank');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-4 space-y-4">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Video size={20} />
        Meeting Management
      </h3>

      {/* Meeting Action Buttons */}
      <div className="grid grid-cols-1 gap-3">
        <button
          onClick={scheduleMeeting}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Calendar size={18} />
          Schedule Meeting
        </button>
        
        <button
          onClick={() => {
            if (meetings.length > 0) {
              setSelectedMeeting(meetings[0]);
              setShowUserModal(true);
            } else {
              alert('Please schedule a meeting first');
            }
          }}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Send size={18} />
          Create & Send Link
        </button>
      </div>

      {/* Quick Meeting Form */}
      <div className="space-y-3 p-3 bg-slate-700 rounded-lg">
        <input
          type="text"
          placeholder="Meeting Topic"
          value={meetingData.topic}
          onChange={(e) => setMeetingData({ ...meetingData, topic: e.target.value })}
          className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded text-white placeholder-gray-400"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            value={meetingData.date}
            onChange={(e) => setMeetingData({ ...meetingData, date: e.target.value })}
            className="px-3 py-2 bg-slate-600 border border-slate-500 rounded text-white"
          />
          <input
            type="time"
            value={meetingData.time}
            onChange={(e) => setMeetingData({ ...meetingData, time: e.target.value })}
            className="px-3 py-2 bg-slate-600 border border-slate-500 rounded text-white"
          />
        </div>
      </div>

      {/* Recent Meetings */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-300">Recent Meetings</h4>
        {meetings.slice(0, 3).map((meeting) => (
          <div key={meeting._id} className="p-3 bg-slate-700 rounded border border-slate-600">
            <div className="flex justify-between items-start mb-2">
              <h5 className="text-sm font-medium text-white truncate">{meeting.topic}</h5>
              <span className="text-xs text-gray-400">{formatDateTime(meeting.createdAt)}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => copyMeetingLink(meeting.joinUrl)}
                className="flex-1 px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                <Copy size={12} className="inline mr-1" />
                Copy
              </button>
              <button
                onClick={() => joinMeeting(meeting)}
                className="flex-1 px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
              >
                <ExternalLink size={12} className="inline mr-1" />
                Join
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Meeting History */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-300">Meeting History</h4>
        {meetingHistory.slice(0, 5).map((history) => (
          <div key={history._id} className="p-2 bg-slate-700 rounded border border-slate-600">
            <div className="text-xs text-white">{history.topic}</div>
            <div className="text-xs text-gray-400">
              Created by: {history.createdBy?.name}
            </div>
            <div className="text-xs text-gray-400">
              Sent to: {history.sentTo?.length || 0} users
            </div>
            <div className="text-xs text-gray-400">
              Joined: {history.sentTo?.filter(u => u.joined).length || 0} users
            </div>
          </div>
        ))}
      </div>

      {/* User Selection Modal */}
      {showUserModal && selectedMeeting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Send Meeting Link</h3>
              <button
                onClick={() => setShowUserModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-4">
              <h4 className="font-medium text-gray-800 mb-2">{selectedMeeting.topic}</h4>
              <div className="p-2 bg-gray-50 rounded text-sm text-gray-700 break-all">
                {selectedMeeting.joinUrl}
              </div>
            </div>

            <div className="space-y-3">
              <h5 className="font-medium text-gray-700">Select Users to Invite:</h5>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {users.map((user) => (
                  <label key={user._id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded">
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user._id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers([...selectedUsers, user._id]);
                        } else {
                          setSelectedUsers(selectedUsers.filter(id => id !== user._id));
                        }
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setShowUserModal(false)}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={sendMeetingLink}
                disabled={loading || selectedUsers.length === 0}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Sending...' : `Send to ${selectedUsers.length} users`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeetingSidebarCard;