import React, { useState, useEffect } from 'react';
import { Video, Calendar, Users, ExternalLink, Settings, Edit } from 'lucide-react';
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
  host?: {
    name: string;
    email: string;
    userType: string;
  };
}

export default function AdminMeetingsPanel() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreator, setShowCreator] = useState(false);

  const fetchMeetings = async () => {
    try {
      const response = await fetch('/api/meetings');
      if (response.ok) {
        const data = await response.json();
        setMeetings(data.meetings || []);
      }
    } catch (error) {
      console.error('Error fetching meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
    const interval = setInterval(fetchMeetings, 30000);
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

  const handleCreateMeeting = () => {
    setShowCreator(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Video className="text-blue-600" />
            Admin Meetings Panel
          </h2>
          <p className="text-gray-600">Manage all meetings across the platform</p>
        </div>
        <button
          onClick={handleCreateMeeting}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <Video size={18} />
          Create Meeting
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
        </div>
      ) : (
        <div className="grid gap-4">
          {meetings.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <Video size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No meetings yet</h3>
              <p className="text-gray-500 mb-4">Create the first meeting to get started</p>
              <button
                onClick={handleCreateMeeting}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Meeting
              </button>
            </div>
          ) : (
            meetings.map((meeting) => (
              <div key={meeting._id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{meeting.topic}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <div className="flex items-center gap-1">
                        <Calendar size={16} />
                        {formatDate(meeting.start_time)}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users size={16} />
                        {meeting.attendees?.length || 0} attendees
                      </div>
                    </div>
                    {meeting.host && (
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">Host:</span> {meeting.host.name} ({meeting.host.userType})
                      </div>
                    )}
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
                    <button className="flex items-center gap-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                      <Settings size={16} />
                      Manage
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
          )}
        </div>
      )}

      {showCreator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4">
            <QuickMeetingCreator 
              isModal={true} 
              onClose={() => {
                setShowCreator(false);
                fetchMeetings(); // Refresh meetings after creation
              }} 
            />
          </div>
        </div>
      )}
    </div>
  );
}