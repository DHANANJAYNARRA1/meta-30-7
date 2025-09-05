import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Video, Users, Clock } from 'lucide-react';
import VideoMeeting from './VideoMeeting';

export default function MeetingJoinPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inMeeting, setInMeeting] = useState(false);

  useEffect(() => {
    if (roomId) {
      joinMeeting();
    }
  }, [roomId]);

  const joinMeeting = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      const headers: any = {};
      const params = new URLSearchParams();
      
      if (userInfo) {
        const { token } = JSON.parse(userInfo);
        headers['Authorization'] = `Bearer ${token}`;
      } else {
        // For guests, prompt for email
        const email = prompt('Enter your email to join the meeting:');
        if (!email) {
          throw new Error('Email is required to join the meeting');
        }
        if (!email.includes('@')) {
          throw new Error('Please enter a valid email address');
        }
        params.append('email', email);
      }

      const url = `/api/meetings/join/${roomId}${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url, { headers });
      
      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.requireLogin) {
          const shouldLogin = confirm(errorData.error + ' Would you like to go to the login page?');
          if (shouldLogin) {
            window.location.href = '/#/auth';
            return;
          }
        }
        throw new Error(errorData.error || 'Failed to join meeting');
      }
      
      const data = await response.json();
      setMeeting(data.meeting);
      setUser(data.user);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const startMeeting = () => {
    setInMeeting(true);
  };

  const leaveMeeting = () => {
    setInMeeting(false);
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading meeting...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
          <div className="text-red-500 mb-4">
            <Video size={48} className="mx-auto" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Meeting Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (inMeeting && roomId) {
    return <VideoMeeting roomId={roomId} onLeave={leaveMeeting} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <div className="text-center mb-6">
          <Video size={48} className="mx-auto text-blue-600 mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Join Meeting</h2>
          <p className="text-gray-600">Room ID: {roomId}</p>
        </div>

        {meeting && (
          <div className="space-y-4 mb-6">
            <div className="bg-gray-50 p-4 rounded">
              <h3 className="font-medium text-gray-800 mb-2">{meeting.topic}</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <div className="flex items-center gap-2">
                  <Users size={14} />
                  Host: {meeting.host?.name} ({meeting.host?.userType})
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={14} />
                  Duration: {meeting.duration} minutes
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded">
              <p className="text-sm text-blue-800">
                <strong>Joining as:</strong> {user?.name} ({user?.userType})
              </p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={startMeeting}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
          >
            <Video size={20} />
            Join Video Meeting
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="w-full px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}