import React, { useState } from 'react';
import { Mail, Video, Calendar, User, Search } from 'lucide-react';

export default function EmailInviteChecker() {
  const [email, setEmail] = useState('');
  const [invites, setInvites] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showResults, setShowResults] = useState(false);

  const checkInvites = async () => {
    if (!email || !email.includes('@')) {
      setMessage('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const response = await fetch(`/api/public/invites/${encodeURIComponent(email)}`);
      const data = await response.json();
      
      if (response.ok) {
        setInvites(data.invites || []);
        setMessage(data.message);
        setShowResults(true);
      } else {
        setMessage(data.error || 'Error checking invitations');
        setInvites([]);
      }
    } catch (error) {
      setMessage('Error connecting to server');
      setInvites([]);
    } finally {
      setLoading(false);
    }
  };

  const joinMeeting = async (meetingId: string, joinUrl: string) => {
    try {
      // Accept the invitation
      const response = await fetch(`/api/public/invites/${encodeURIComponent(email)}/accept/${meetingId}`, {
        method: 'POST'
      });
      
      if (response.ok) {
        // Open meeting
        window.open(joinUrl, '_blank');
        // Remove from local list
        setInvites(prev => prev.filter(invite => invite.meeting_id !== meetingId));
      }
    } catch (error) {
      console.error('Error joining meeting:', error);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="text-center mb-6">
        <Mail size={48} className="mx-auto text-blue-600 mb-4" />
        <h2 className="text-xl font-semibold text-gray-800">Check Meeting Invitations</h2>
        <p className="text-gray-600 text-sm">Enter your email to see pending meeting invites</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your-email@example.com"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && checkInvites()}
            />
            <button
              onClick={checkInvites}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Search size={16} />
              )}
            </button>
          </div>
        </div>

        {message && (
          <div className={`p-3 rounded-md text-sm ${
            invites.length > 0 ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'
          }`}>
            {message}
          </div>
        )}

        {showResults && invites.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-medium text-gray-800">Your Meeting Invitations:</h3>
            {invites.map((invite) => (
              <div key={invite.meeting_id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50">
                <h4 className="font-medium text-gray-800 mb-2">{invite.topic}</h4>
                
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
                
                <button
                  onClick={() => joinMeeting(invite.meeting_id, invite.join_url)}
                  className="w-full px-3 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                >
                  Join Meeting
                </button>
              </div>
            ))}
          </div>
        )}

        {showResults && invites.length === 0 && (
          <div className="text-center py-6 text-gray-500">
            <Video size={48} className="mx-auto mb-2 opacity-50" />
            <p>No pending meeting invitations found</p>
            <p className="text-xs mt-1">Check your email for meeting links</p>
          </div>
        )}
      </div>
    </div>
  );
}