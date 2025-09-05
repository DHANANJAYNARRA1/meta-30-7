import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Video, Mail, Plus, X, Check, ExternalLink } from 'lucide-react';

interface Meeting {
  id: string;
  topic: string;
  start_time: string;
  duration: number;
  join_url: string;
  status: string;
  type: 'hosted' | 'invited';
  host?: string;
  invite_id?: string;
  description?: string;
  attendees_count?: number;
}

interface MeetingManagementProps {
  userInfo: any;
}

const MeetingManagement: React.FC<MeetingManagementProps> = ({ userInfo }) => {
  const [meetings, setMeetings] = useState<{ hosted_meetings: Meeting[]; invitations: Meeting[] }>({
    hosted_meetings: [],
    invitations: []
  });
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [joinMeetingId, setJoinMeetingId] = useState('');
  const [createForm, setCreateForm] = useState({
    topic: '',
    description: '',
    start_time: '',
    duration: 60,
    attendees: ['']
  });

  const fetchMeetings = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
      const response = await fetch(`/api/zoom/users/${userInfo.id}/meetings`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setMeetings(data);
      }
    } catch (error) {
      console.error('Error fetching meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const createMeeting = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
      const attendeeEmails = createForm.attendees.filter(email => email.trim() !== '');
      
      const response = await fetch(`/api/zoom/users/${userInfo.id}/meetings`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          topic: createForm.topic,
          description: createForm.description,
          start_time: createForm.start_time,
          duration: createForm.duration,
          attendees: attendeeEmails
        })
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Meeting created successfully! Meeting ID: ${data.id}`);
        setShowCreateForm(false);
        setCreateForm({
          topic: '',
          description: '',
          start_time: '',
          duration: 60,
          attendees: ['']
        });
        fetchMeetings();
      } else {
        const error = await response.json();
        alert(`Error creating meeting: ${error.error}`);
      }
    } catch (error) {
      console.error('Error creating meeting:', error);
      alert('Error creating meeting');
    }
  };

  const joinMeetingById = async () => {
    try {
      const response = await fetch(`/api/zoom/meetings/join-by-id/${joinMeetingId}`);
      
      if (response.ok) {
        const data = await response.json();
        window.open(`/#/meeting-room/${joinMeetingId}`, '_blank');
        setShowJoinForm(false);
        setJoinMeetingId('');
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error joining meeting:', error);
      alert('Error joining meeting');
    }
  };

  const respondToInvitation = async (inviteId: string, response: 'accepted' | 'declined') => {
    try {
      const token = JSON.parse(localStorage.getItem('userInfo') || '{}').token;
      const res = await fetch(`/api/zoom/meetings/invites/${inviteId}/respond`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ response })
      });

      if (res.ok) {
        alert(`Invitation ${response} successfully!`);
        fetchMeetings();
      } else {
        const error = await res.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error responding to invitation:', error);
      alert('Error responding to invitation');
    }
  };

  const addAttendeeField = () => {
    setCreateForm(prev => ({
      ...prev,
      attendees: [...prev.attendees, '']
    }));
  };

  const removeAttendeeField = (index: number) => {
    setCreateForm(prev => ({
      ...prev,
      attendees: prev.attendees.filter((_, i) => i !== index)
    }));
  };

  const updateAttendee = (index: number, value: string) => {
    setCreateForm(prev => ({
      ...prev,
      attendees: prev.attendees.map((email, i) => i === index ? value : email)
    }));
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Meeting Management</h2>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowJoinForm(true)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ExternalLink size={16} className="mr-2" />
            Join by ID
          </button>
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Plus size={16} className="mr-2" />
            Create Meeting
          </button>
        </div>
      </div>

      {/* Create Meeting Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white">Create New Meeting</h3>
              <button
                onClick={() => setShowCreateForm(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Topic</label>
                <input
                  type="text"
                  value={createForm.topic}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, topic: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
                  placeholder="Meeting topic"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea
                  value={createForm.description}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
                  placeholder="Meeting description (optional)"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Start Time</label>
                <input
                  type="datetime-local"
                  value={createForm.start_time}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, start_time: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  value={createForm.duration}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
                  min="15"
                  max="480"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Attendee Emails</label>
                {createForm.attendees.map((email, index) => (
                  <div key={index} className="flex items-center space-x-2 mb-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => updateAttendee(index, e.target.value)}
                      className="flex-1 px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
                      placeholder="attendee@example.com"
                    />
                    {createForm.attendees.length > 1 && (
                      <button
                        onClick={() => removeAttendeeField(index)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={addAttendeeField}
                  className="text-purple-400 hover:text-purple-300 text-sm"
                >
                  + Add another attendee
                </button>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={createMeeting}
                  className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Create Meeting
                </button>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Join Meeting Modal */}
      {showJoinForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-lg w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white">Join Meeting by ID</h3>
              <button
                onClick={() => setShowJoinForm(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Meeting ID</label>
                <input
                  type="text"
                  value={joinMeetingId}
                  onChange={(e) => setJoinMeetingId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
                  placeholder="Enter meeting ID"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={joinMeetingById}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Join Meeting
                </button>
                <button
                  onClick={() => setShowJoinForm(false)}
                  className="flex-1 bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hosted Meetings */}
      <div className="bg-slate-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Video size={20} className="mr-2" />
          My Meetings ({meetings.hosted_meetings.length})
        </h3>
        
        {meetings.hosted_meetings.length === 0 ? (
          <p className="text-gray-400">No meetings created yet.</p>
        ) : (
          <div className="space-y-3">
            {meetings.hosted_meetings.map((meeting) => (
              <div key={meeting.id} className="bg-slate-700 p-4 rounded-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-white">{meeting.topic}</h4>
                    {meeting.description && (
                      <p className="text-sm text-gray-400 mt-1">{meeting.description}</p>
                    )}
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-300">
                      <span className="flex items-center">
                        <Calendar size={14} className="mr-1" />
                        {new Date(meeting.start_time).toLocaleDateString()}
                      </span>
                      <span className="flex items-center">
                        <Clock size={14} className="mr-1" />
                        {new Date(meeting.start_time).toLocaleTimeString()}
                      </span>
                      <span className="flex items-center">
                        <Users size={14} className="mr-1" />
                        {meeting.attendees_count} attendees
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => window.open(`/#/meeting-room/${meeting.id}`, '_blank')}
                      className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                    >
                      Join
                    </button>
                    <button
                      onClick={() => navigator.clipboard.writeText(meeting.join_url)}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                    >
                      Copy Link
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Meeting Invitations */}
      <div className="bg-slate-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Mail size={20} className="mr-2" />
          Meeting Invitations ({meetings.invitations.length})
        </h3>
        
        {meetings.invitations.length === 0 ? (
          <p className="text-gray-400">No meeting invitations.</p>
        ) : (
          <div className="space-y-3">
            {meetings.invitations.map((meeting) => (
              <div key={meeting.invite_id} className="bg-slate-700 p-4 rounded-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-white">{meeting.topic}</h4>
                    <p className="text-sm text-gray-400">Host: {meeting.host}</p>
                    {meeting.description && (
                      <p className="text-sm text-gray-400 mt-1">{meeting.description}</p>
                    )}
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-300">
                      <span className="flex items-center">
                        <Calendar size={14} className="mr-1" />
                        {new Date(meeting.start_time).toLocaleDateString()}
                      </span>
                      <span className="flex items-center">
                        <Clock size={14} className="mr-1" />
                        {new Date(meeting.start_time).toLocaleTimeString()}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        meeting.status === 'accepted' ? 'bg-green-600' :
                        meeting.status === 'declined' ? 'bg-red-600' :
                        'bg-yellow-600'
                      }`}>
                        {meeting.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {meeting.status === 'pending' && (
                      <>
                        <button
                          onClick={() => respondToInvitation(meeting.invite_id!, 'accepted')}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors flex items-center"
                        >
                          <Check size={14} className="mr-1" />
                          Accept
                        </button>
                        <button
                          onClick={() => respondToInvitation(meeting.invite_id!, 'declined')}
                          className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors flex items-center"
                        >
                          <X size={14} className="mr-1" />
                          Decline
                        </button>
                      </>
                    )}
                    {meeting.status === 'accepted' && (
                      <button
                        onClick={() => window.open(`/#/meeting-room/${meeting.id}`, '_blank')}
                        className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                      >
                        Join Meeting
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingManagement;