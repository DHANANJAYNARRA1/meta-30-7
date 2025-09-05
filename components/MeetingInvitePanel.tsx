import React, { useState, useEffect } from 'react';
import { Video, Calendar, User, Mail, X } from 'lucide-react';

interface MeetingInvite {
  _id: string;
  meeting_id: string;
  topic: string;
  host: string;
  start_time: string;
  duration: number;
  join_url: string;
  status: string;
}

export default function MeetingInvitePanel() {
  const [invites, setInvites] = useState<MeetingInvite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvites();
    const interval = setInterval(fetchInvites, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchInvites = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;
      
      const { token } = JSON.parse(userInfo);
      const response = await fetch('/api/invites/my-invites', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setInvites(data.invites || []);
      }
    } catch (error) {
      console.error('Error fetching invites:', error);
    } finally {
      setLoading(false);
    }
  };

  const joinMeeting = (joinUrl: string, inviteId: string) => {
    // Accept the invite
    acceptInvite(inviteId);
    // Open meeting in new tab
    window.open(joinUrl, '_blank');
  };

  const acceptInvite = async (inviteId: string) => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;
      
      const { token } = JSON.parse(userInfo);
      await fetch(`/api/invites/accept/${inviteId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // Remove from local state
      setInvites(prev => prev.filter(invite => invite._id !== inviteId));
    } catch (error) {
      console.error('Error accepting invite:', error);
    }
  };

  const dismissInvite = (inviteId: string) => {
    setInvites(prev => prev.filter(invite => invite._id !== inviteId));
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (invites.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
          <Video size={18} className="text-blue-600" />
          Meeting Invitations
        </h3>
        <p className="text-gray-500 text-sm">No pending meeting invitations</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Video size={18} className="text-blue-600" />
        Meeting Invitations ({invites.length})
      </h3>
      
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {invites.map((invite) => (
          <div key={invite._id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium text-gray-800 text-sm">{invite.topic}</h4>
              <button
                onClick={() => dismissInvite(invite._id)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            </div>
            
            <div className="space-y-1 text-xs text-gray-600 mb-3">
              <div className="flex items-center gap-1">
                <User size={12} />
                Host: {invite.host}
              </div>
              <div className="flex items-center gap-1">
                <Calendar size={12} />
                {new Date(invite.start_time).toLocaleString()}
              </div>
              <div className="flex items-center gap-1">
                <Video size={12} />
                Duration: {invite.duration} minutes
              </div>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => joinMeeting(invite.join_url, invite._id)}
                className="flex-1 px-3 py-2 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
              >
                Join Meeting
              </button>
              <button
                onClick={() => dismissInvite(invite._id)}
                className="px-3 py-2 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300 transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}