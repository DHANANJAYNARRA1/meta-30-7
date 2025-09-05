import React, { useEffect, useState } from 'react';
import { Video, X, Calendar } from 'lucide-react';

interface MeetingInvite {
  meeting_id: string;
  topic: string;
  host: string;
  join_url: string;
  start_time: string;
}

export default function MeetingNotifications() {
  const [invites, setInvites] = useState<MeetingInvite[]>([]);

  useEffect(() => {
    // Listen for meeting invitations via WebSocket
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) return;

    const { _id: userId } = JSON.parse(userInfo);
    
    // Mock WebSocket connection (replace with actual WebSocket)
    const handleMeetingInvite = (data: MeetingInvite) => {
      setInvites(prev => [...prev, data]);
      
      // Show browser notification
      if (Notification.permission === 'granted') {
        new Notification(`Meeting Invitation: ${data.topic}`, {
          body: `${data.host} invited you to a meeting`,
          icon: '/favicon.ico'
        });
      }
    };

    // Request notification permission
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Simulate receiving invites (replace with real WebSocket)
    const interval = setInterval(() => {
      // This would be replaced by actual WebSocket listener
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const dismissInvite = (meetingId: string) => {
    setInvites(prev => prev.filter(invite => invite.meeting_id !== meetingId));
  };

  const joinMeeting = (joinUrl: string, meetingId: string) => {
    window.open(joinUrl, '_blank');
    dismissInvite(meetingId);
  };

  if (invites.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {invites.map((invite) => (
        <div key={invite.meeting_id} className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <Video size={20} className="text-blue-600" />
              <span className="font-semibold text-gray-800">Meeting Invitation</span>
            </div>
            <button
              onClick={() => dismissInvite(invite.meeting_id)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={16} />
            </button>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium text-gray-800">{invite.topic}</h4>
            <p className="text-sm text-gray-600">Host: {invite.host}</p>
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Calendar size={14} />
              {new Date(invite.start_time).toLocaleString()}
            </div>
          </div>
          
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => joinMeeting(invite.join_url, invite.meeting_id)}
              className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            >
              Join Now
            </button>
            <button
              onClick={() => dismissInvite(invite.meeting_id)}
              className="px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
            >
              Later
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}