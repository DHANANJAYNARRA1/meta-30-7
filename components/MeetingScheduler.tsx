import React, { useState, useEffect } from 'react';
import { Video, Calendar, Send, Users, Copy, ExternalLink, Clock, User, CheckCircle, X } from 'lucide-react';


interface MeetingSchedulerProps {
  userType: string;
}

interface Meeting {
  _id: string;
  meeting_id: string;
  topic: string;
  start_time: string;
  duration: number;
  join_url: string;
  host: {
    _id: string;
    name: string;
    email: string;
  };
  invites: Array<{
    _id: string;
    invitee_email: string;
    invitee_user_id?: string;
    status: string;
    joined_at?: string;
  }>;
  status: string;
  createdAt: string;
}

const MeetingScheduler: React.FC<MeetingSchedulerProps> = ({ userType }) => {
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  
  // Form states
  const [meetingData, setMeetingData] = useState({
    topic: '',
    start_time: '',
    duration: 60,
    attendees: [] as string[]
  });

  useEffect(() => {
    fetchMeetings();
    fetchUsers();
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
      const targetType = userType === 'Founder' ? 'Investor' : 'Founder';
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

  const scheduleMeeting = async () => {
    setLoading(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const response = await fetch('/api/meetings/create-room', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userInfo.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          topic: meetingData.topic || `${userType} Meeting`,
          start_time: meetingData.start_time || new Date().toISOString(),
          duration: meetingData.duration,
          attendees: []
        })
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedMeeting({
          _id: data.id,
          meeting_id: data.room_id,
          topic: data.topic,
          start_time: data.start_time,
          duration: data.duration,
          join_url: data.join_url,
          host: {
            _id: userInfo._id,
            name: userInfo.name,
            email: userInfo.email
          },
          invites: [],
          status: 'scheduled',
          createdAt: new Date().toISOString()
        });
        
        setShowScheduleModal(false);
        setShowSendModal(true);
        fetchMeetings();
        
        // Reset form
        setMeetingData({
          topic: '',
          start_time: '',
          duration: 60,
          attendees: []
        });
      }
    } catch (error) {
      console.error('Error scheduling meeting:', error);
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

      const response = await fetch('/api/meetings/send-invites', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userInfo.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          meeting_id: selectedMeeting.meeting_id,
          attendees: selectedUserEmails,
          meeting_link: selectedMeeting.join_url,
          topic: selectedMeeting.topic
        })
      });

      if (response.ok) {
        setShowSendModal(false);
        setSelectedUsers([]);
        fetchMeetings();
      }
    } catch (error) {
      console.error('Error sending meeting link:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyMeetingLink = (link: string) => {
    navigator.clipboard.writeText(link);
  };

  const joinMeeting = (meeting: Meeting) => {
    window.open(meeting.join_url, '_blank');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'started': return 'bg-green-100 text-green-800';
      case 'ended': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getInviteStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600';
      case 'accepted': return 'text-blue-600';
      case 'joined': return 'text-green-600';
      case 'declined': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Meeting Actions Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Meeting Management</h3>

        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setShowScheduleModal(true)}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Calendar size={20} />
            Schedule Meeting
          </button>
          <button
            onClick={() => {
              if (meetings.length > 0) {
                setSelectedMeeting(meetings[0]);
                setShowSendModal(true);
              }
            }}
            disabled={meetings.length === 0}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={20} />
            Create & Send Link
          </button>
        </div>
      </div>

      {/* Meeting History */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Meeting History</h3>
        
        {meetings.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Video size={48} className="mx-auto mb-4 opacity-50" />
            <p>No meetings scheduled yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {meetings.map((meeting) => (
              <div key={meeting._id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{meeting.topic}</h4>
                    <p className="text-sm text-gray-600">
                      <Clock size={14} className="inline mr-1" />
                      {formatDateTime(meeting.start_time)} • {meeting.duration} minutes
                    </p>
                    <p className="text-sm text-gray-600">
                      <User size={14} className="inline mr-1" />
                      Host: {meeting.host?.name || 'Unknown'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
                      {meeting.status}
                    </span>
                  </div>
                </div>

                {/* Meeting Link */}
                <div className="mb-3">
                  <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                    <input
                      type="text"
                      value={meeting.join_url}
                      readOnly
                      className="flex-1 bg-transparent text-sm text-gray-700"
                    />
                    <button
                      onClick={() => copyMeetingLink(meeting.join_url)}
                      className="p-1 text-gray-500 hover:text-gray-700"
                      title="Copy link"
                    >
                      <Copy size={16} />
                    </button>
                    <button
                      onClick={() => joinMeeting(meeting)}
                      className="p-1 text-blue-500 hover:text-blue-700"
                      title="Join meeting"
                    >
                      <ExternalLink size={16} />
                    </button>
                  </div>
                </div>

                {/* Invitees */}
                {meeting.invites && meeting.invites.length > 0 && (
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">
                      Invitees ({meeting.invites.length})
                    </h5>
                    <div className="space-y-1">
                      {meeting.invites.map((invite) => (
                        <div key={invite._id} className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">{invite.invitee_email}</span>
                          <div className="flex items-center gap-2">
                            <span className={`font-medium ${getInviteStatusColor(invite.status)}`}>
                              {invite.status}
                            </span>
                            {invite.status === 'joined' && invite.joined_at && (
                              <span className="text-xs text-gray-500">
                                {formatDateTime(invite.joined_at)}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-3 pt-3 border-t">
                  <button
                    onClick={() => {
                      setSelectedMeeting(meeting);
                      setShowSendModal(true);
                    }}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Send Invites
                  </button>
                  <button
                    onClick={() => joinMeeting(meeting)}
                    className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Join Meeting
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Schedule Meeting Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Schedule Meeting</h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Meeting Topic
                </label>
                <input
                  type="text"
                  value={meetingData.topic}
                  onChange={(e) => setMeetingData({ ...meetingData, topic: e.target.value })}
                  placeholder="Enter meeting topic"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Time
                </label>
                <input
                  type="datetime-local"
                  value={meetingData.start_time}
                  onChange={(e) => setMeetingData({ ...meetingData, start_time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (minutes)
                </label>
                <select
                  value={meetingData.duration}
                  onChange={(e) => setMeetingData({ ...meetingData, duration: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={90}>1.5 hours</option>
                  <option value={120}>2 hours</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={scheduleMeeting}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Meeting'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Send Invites Modal */}
      {showSendModal && selectedMeeting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Send Meeting Invites</h3>
              <button
                onClick={() => setShowSendModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-4">
              <h4 className="font-medium text-gray-800 mb-2">{selectedMeeting.topic}</h4>
              <p className="text-sm text-gray-600">
                {formatDateTime(selectedMeeting.start_time)} • {selectedMeeting.duration} minutes
              </p>
              <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-700">
                {selectedMeeting.join_url}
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
                onClick={() => setShowSendModal(false)}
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

export default MeetingScheduler;