import React, { useState, useEffect } from 'react';
import { Video, Calendar, Users, Plus, ExternalLink } from 'lucide-react';
import QuickMeetingCreator from './QuickMeetingCreator';

interface Meeting {
  _id: string;
  topic: string;
  start_time: string;
  duration: number;
  join_url: string;
  meeting_id: string;
  attendees: string[];
  status: string;
  createdAt: string;
}

interface MeetingsPanelProps {
  showCreateButton?: boolean;
}

export default function MeetingsPanel({ showCreateButton = true }: MeetingsPanelProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [invites, setInvites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'meetings' | 'invites'>('meetings');

  const fetchMeetings = async () => {
    try {
      const response = await fetch('/api/meetings');
      if (response.ok) {
        const data = await response.json();
        setMeetings(data.meetings || []);
      }
    } catch (error) {
      console.error('Error fetching meetings:', error);
    }
  };

  const fetchInvites = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const token = userInfo.token;
      
      if (token) {
        const response = await fetch('/api/invites/my-invites', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setInvites(data.invites || []);
        }
      }
    } catch (error) {
      console.error('Error fetching invites:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchMeetings(), fetchInvites()]);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateString: string) => {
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

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Video className="text-blue-600" />
            Meetings
          </h2>
          <p className="text-gray-600">Manage and join your meetings</p>
        </div>
        {showCreateButton && <QuickMeetingCreator />}
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6">
        <button
          onClick={() => setActiveTab('meetings')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'meetings'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          My Meetings ({meetings.length})
        </button>
        <button
          onClick={() => setActiveTab('invites')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'invites'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Invitations ({invites.length})
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
        </div>
      ) : (
        <div className="grid gap-4">
          {activeTab === 'meetings' ? (
            meetings.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <Video size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings yet</h3>
                <p className="text-gray-500 mb-4">Create your first meeting to get started</p>
                {showCreateButton && <QuickMeetingCreator />}
              </div>
            ) : (
              meetings.map((meeting) => (
                <div key={meeting._id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{meeting.topic}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar size={16} />
                          {formatDate(meeting.start_time)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users size={16} />
                          {meeting.attendees?.length || 0} attendees
                        </div>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(meeting.status)}`}>
                      {meeting.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      <span className="font-medium">Meeting ID:</span> {meeting.meeting_id}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => window.open(meeting.join_url, '_blank')}
                        className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <ExternalLink size={16} />
                        Join Meeting
                      </button>
                    </div>
                  </div>

                  {meeting.attendees && meeting.attendees.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm font-medium text-gray-700 mb-2">Invited:</p>
                      <div className="flex flex-wrap gap-2">
                        {meeting.attendees.slice(0, 3).map((email, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                            {email}
                          </span>
                        ))}
                        {meeting.attendees.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                            +{meeting.attendees.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )
          ) : (
            invites.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow">
                <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No invitations</h3>
                <p className="text-gray-500">You have no pending meeting invitations</p>
              </div>
            ) : (
              invites.map((invite) => (
                <div key={invite.invite_id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow border-l-4 border-blue-500">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{invite.topic}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                        <div className="flex items-center gap-1">
                          <Calendar size={16} />
                          {formatDate(invite.start_time)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users size={16} />
                          Host: {invite.host}
                        </div>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      Invited
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      <span className="font-medium">Meeting ID:</span> {invite.meeting_id}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => window.open(invite.join_url, '_blank')}
                        className="flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <ExternalLink size={16} />
                        Join Meeting
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )
          )}
        </div>
      )}
    </div>
  );
}