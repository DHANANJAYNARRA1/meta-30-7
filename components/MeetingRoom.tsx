import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Video, VideoOff, Mic, MicOff, Phone, Users, MessageSquare, Settings, Copy, ExternalLink } from 'lucide-react';

interface MeetingRoomProps {}

const MeetingRoom: React.FC<MeetingRoomProps> = () => {
  const { meetingId } = useParams<{ meetingId: string }>();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [participants, setParticipants] = useState([
    { id: 1, name: 'You', isHost: true, video: true, audio: true },
  ]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    if (meetingId) {
      fetchMeetingDetails();
    }
  }, [meetingId]);

  const fetchMeetingDetails = async () => {
    try {
      const response = await fetch(`/api/zoom/meetings/${meetingId}`);
      
      if (response.ok) {
        const data = await response.json();
        setMeeting(data);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Meeting not found');
      }
    } catch (error) {
      console.error('Error fetching meeting:', error);
      setError('Failed to load meeting');
    } finally {
      setLoading(false);
    }
  };

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    // Update participant video status
    setParticipants(prev => 
      prev.map(p => p.id === 1 ? { ...p, video: !isVideoOn } : p)
    );
  };

  const toggleAudio = () => {
    setIsAudioOn(!isAudioOn);
    // Update participant audio status
    setParticipants(prev => 
      prev.map(p => p.id === 1 ? { ...p, audio: !isAudioOn } : p)
    );
  };

  const leaveMeeting = () => {
    if (window.confirm('Are you sure you want to leave the meeting?')) {
      navigate('/');
    }
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: Date.now(),
        sender: 'You',
        message: newMessage,
        timestamp: new Date().toLocaleTimeString()
      };
      setChatMessages(prev => [...prev, message]);
      setNewMessage('');
    }
  };

  const copyMeetingLink = () => {
    if (meeting?.join_url) {
      navigator.clipboard.writeText(meeting.join_url);
      alert('Meeting link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-white">Loading meeting...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-900/20 text-red-300 p-6 rounded-lg max-w-md">
            <h2 className="text-xl font-bold mb-2">Meeting Error</h2>
            <p className="mb-4">{error}</p>
            <button
              onClick={() => navigate('/')}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700 p-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-white">{meeting?.topic}</h1>
            <p className="text-sm text-gray-400">Meeting ID: {meetingId}</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={copyMeetingLink}
              className="flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Copy size={16} className="mr-2" />
              Copy Link
            </button>
            <button
              onClick={() => setShowChat(!showChat)}
              className="flex items-center px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <MessageSquare size={16} className="mr-2" />
              Chat
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Main Video Area */}
        <div className="flex-1 p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full">
            {participants.map((participant) => (
              <div key={participant.id} className="bg-slate-800 rounded-lg overflow-hidden relative">
                <div className="aspect-video bg-slate-700 flex items-center justify-center">
                  {participant.video ? (
                    <div className="w-full h-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                      <Video size={48} className="text-white opacity-50" />
                    </div>
                  ) : (
                    <div className="w-full h-full bg-slate-600 flex items-center justify-center">
                      <VideoOff size={48} className="text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm flex items-center">
                  <span className="mr-2">{participant.name}</span>
                  {!participant.audio && <MicOff size={14} className="text-red-400" />}
                  {participant.isHost && <span className="ml-1 text-yellow-400">👑</span>}
                </div>
              </div>
            ))}
            
            {/* Placeholder for more participants */}
            <div className="bg-slate-800 rounded-lg border-2 border-dashed border-slate-600 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <Users size={32} className="mx-auto mb-2" />
                <p className="text-sm">Waiting for participants...</p>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        {showChat && (
          <div className="w-80 bg-slate-800 border-l border-slate-700 flex flex-col">
            <div className="p-4 border-b border-slate-700">
              <h3 className="text-lg font-semibold text-white">Meeting Chat</h3>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto">
              {chatMessages.length === 0 ? (
                <p className="text-gray-400 text-center">No messages yet</p>
              ) : (
                <div className="space-y-3">
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className="bg-slate-700 p-3 rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium text-white">{msg.sender}</span>
                        <span className="text-xs text-gray-400">{msg.timestamp}</span>
                      </div>
                      <p className="text-gray-300">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-slate-700">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none"
                />
                <button
                  onClick={sendMessage}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-slate-800 border-t border-slate-700 p-4">
        <div className="flex justify-center items-center space-x-4">
          <button
            onClick={toggleVideo}
            className={`p-3 rounded-full transition-colors ${
              isVideoOn ? 'bg-gray-600 hover:bg-gray-700' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {isVideoOn ? <Video size={20} className="text-white" /> : <VideoOff size={20} className="text-white" />}
          </button>
          
          <button
            onClick={toggleAudio}
            className={`p-3 rounded-full transition-colors ${
              isAudioOn ? 'bg-gray-600 hover:bg-gray-700' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {isAudioOn ? <Mic size={20} className="text-white" /> : <MicOff size={20} className="text-white" />}
          </button>
          
          <button
            onClick={leaveMeeting}
            className="p-3 rounded-full bg-red-600 hover:bg-red-700 transition-colors"
          >
            <Phone size={20} className="text-white" />
          </button>
          
          <button className="p-3 rounded-full bg-gray-600 hover:bg-gray-700 transition-colors">
            <Settings size={20} className="text-white" />
          </button>
        </div>
        
        <div className="text-center mt-3">
          <p className="text-sm text-gray-400">
            {participants.length} participant{participants.length !== 1 ? 's' : ''} • 
            Meeting started at {meeting?.start_time ? new Date(meeting.start_time).toLocaleTimeString() : 'now'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MeetingRoom;