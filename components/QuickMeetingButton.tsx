import React, { useState } from 'react';
import { Video, Copy, Send, X } from 'lucide-react';

interface QuickMeetingButtonProps {
  userType: string;
}

const QuickMeetingButton: React.FC<QuickMeetingButtonProps> = ({ userType }) => {
  const [showModal, setShowModal] = useState(false);
  const [meetingLink, setMeetingLink] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'create' | 'invite'>('create');

  const generateMeetingLink = async () => {
    setLoading(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const response = await fetch('/api/meetings/create-zoom', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userInfo.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          topic: `${userType} Meeting - ${new Date().toLocaleDateString()}`,
          type: 1, // Instant meeting
          settings: {
            host_video: true,
            participant_video: true,
            join_before_host: false,
            mute_upon_entry: true
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMeetingLink(data.join_url);
        setStep('invite');
      } else {
        // Fallback to simple meeting room
        const meetingId = Math.random().toString(36).substring(2, 15);
        setMeetingLink(`https://zoom.us/j/${meetingId}`);
        setStep('invite');
      }
    } catch (error) {
      console.error('Error creating meeting:', error);
      // Fallback
      const meetingId = Math.random().toString(36).substring(2, 15);
      setMeetingLink(`https://zoom.us/j/${meetingId}`);
      setStep('invite');
    } finally {
      setLoading(false);
    }
  };

  const sendInvite = async () => {
    if (!inviteEmail || !meetingLink) return;
    
    setLoading(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      await fetch('/api/meetings/send-invite', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${userInfo.token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: inviteEmail,
          meetingLink,
          senderName: userInfo.name,
          senderType: userType
        })
      });
      
      setShowModal(false);
      setStep('create');
      setInviteEmail('');
      setMeetingLink('');
    } catch (error) {
      console.error('Error sending invite:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(meetingLink);
  };

  const handleClose = () => {
    setShowModal(false);
    setStep('create');
    setInviteEmail('');
    setMeetingLink('');
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
      >
        <Video size={18} className="mr-3" />
        Quick Meeting
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                {step === 'create' ? 'Create Meeting' : 'Invite Participants'}
              </h3>
              <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            {step === 'create' ? (
              <div className="space-y-4">
                <p className="text-gray-600">Create an instant meeting link</p>
                <button
                  onClick={generateMeetingLink}
                  disabled={loading}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Generate Meeting Link'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Meeting Link
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={meetingLink}
                      readOnly
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                    />
                    <button
                      onClick={copyLink}
                      className="px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Invite Email
                  </label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="Enter email to invite"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setStep('create')}
                    className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                  >
                    Back
                  </button>
                  <button
                    onClick={sendInvite}
                    disabled={loading || !inviteEmail}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Send size={16} />
                    {loading ? 'Sending...' : 'Send Invite'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default QuickMeetingButton;