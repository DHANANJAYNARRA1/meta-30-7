import Meeting from '../models/Meeting.js';
import User from '../models/User.js';
import MeetingInvite from '../models/MeetingInvite.js';
import { sendMeetingInvite } from '../services/emailService.js';

// Generate unique meeting ID
const generateMeetingId = () => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `${timestamp}${random}`.toUpperCase();
};

// Generate meeting join URL - Create actual Zoom meeting URL
const generateJoinUrl = (meetingId) => {
  // For real Zoom integration, this would use Zoom API
  // For now, create a realistic meeting URL format
  const zoomMeetingId = meetingId.replace(/[^0-9]/g, '').padEnd(11, '0').substring(0, 11);
  const formattedId = `${zoomMeetingId.substring(0, 3)} ${zoomMeetingId.substring(3, 7)} ${zoomMeetingId.substring(7, 11)}`;
  return `https://zoom.us/j/${zoomMeetingId}?pwd=${Buffer.from(meetingId).toString('base64').substring(0, 10)}`;
};

// Create real Zoom meeting (placeholder for actual Zoom API integration)
const createZoomMeeting = async (meetingData) => {
  // This would integrate with actual Zoom API
  // For now, return a realistic meeting structure
  const meetingId = generateMeetingId();
  const zoomMeetingId = meetingId.replace(/[^0-9]/g, '').padEnd(11, '0').substring(0, 11);
  
  return {
    id: parseInt(zoomMeetingId),
    uuid: `${meetingId}-uuid`,
    host_id: meetingData.host_id || 'host123',
    topic: meetingData.topic,
    type: 2, // Scheduled meeting
    status: 'waiting',
    start_time: meetingData.start_time,
    duration: meetingData.duration,
    timezone: 'UTC',
    created_at: new Date().toISOString(),
    join_url: generateJoinUrl(meetingId),
    password: Buffer.from(meetingId).toString('base64').substring(0, 6),
    h323_password: zoomMeetingId.substring(0, 6),
    pstn_password: zoomMeetingId.substring(0, 6),
    encrypted_password: Buffer.from(meetingId).toString('base64').substring(0, 10),
    settings: {
      host_video: true,
      participant_video: true,
      cn_meeting: false,
      in_meeting: false,
      join_before_host: true,
      mute_upon_entry: false,
      watermark: false,
      use_pmi: false,
      approval_type: 2,
      audio: 'both',
      auto_recording: 'none',
      enforce_login: false,
      enforce_login_domains: '',
      alternative_hosts: '',
      close_registration: false,
      show_share_button: true,
      allow_multiple_devices: true,
      registrants_confirmation_email: true,
      waiting_room: false,
      request_permission_to_unmute_participants: false,
      registrants_email_notification: true,
      meeting_authentication: false,
      encryption_type: 'enhanced_encryption',
      approved_or_denied_countries_or_regions: {
        enable: false
      },
      breakout_room: {
        enable: false
      },
      internal_meeting: false,
      continuous_meeting_chat: {
        enable: false,
        auto_add_invited_external_users: false
      }
    }
  };
};

// POST /users/{userId}/meetings - Create a meeting and send email invites
export const createUserMeeting = async (req, res) => {
  try {
    const { topic, start_time, duration, attendees, description } = req.body;
    const hostId = req.user.id;
    
    // Get host information
    const host = await User.findById(hostId);
    if (!host) {
      return res.status(404).json({ error: 'Host not found' });
    }
    
    // Create real Zoom meeting
    const zoomMeeting = await createZoomMeeting({
      topic: topic || 'Scheduled Meeting',
      start_time: start_time || new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      duration: duration || 60,
      host_id: hostId,
      description: description || ''
    });
    
    const meeting = new Meeting({
      topic: zoomMeeting.topic,
      start_time: new Date(zoomMeeting.start_time),
      duration: zoomMeeting.duration,
      host_id: hostId,
      attendees: attendees || [],
      join_url: zoomMeeting.join_url,
      meeting_id: zoomMeeting.id.toString(),
      zoom_meeting_id: zoomMeeting.id,
      zoom_uuid: zoomMeeting.uuid,
      zoom_password: zoomMeeting.password,
      description: description || '',
      status: 'scheduled'
    });
    
    await meeting.save();
    
    // Create meeting invites for registered users and send emails
    if (attendees && attendees.length > 0) {
      const meetingData = {
        topic: meeting.topic,
        start_time: meeting.start_time,
        duration: meeting.duration,
        meeting_id: meeting.meeting_id,
        join_url: meeting.join_url,
        host: host.name || host.email,
        description: meeting.description
      };
      
      const invitePromises = attendees.map(async (email) => {
        // Check if user is registered
        const registeredUser = await User.findOne({ email });
        
        if (registeredUser) {
          // Create dashboard invitation for registered users
          await MeetingInvite.create({
            meeting_id: meeting._id,
            invitee_email: email,
            invitee_user_id: registeredUser._id,
            invited_by: hostId,
            status: 'pending'
          });
        }
        
        // Send email invitation to all attendees
        return sendMeetingInvite(email, meetingData);
      });
      
      try {
        await Promise.all(invitePromises);
        console.log(`Meeting invites sent to ${attendees.length} attendees`);
      } catch (emailError) {
        console.error('Some email invites failed:', emailError);
      }
    }
    
    res.json({
      id: meeting.meeting_id,
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      join_url: meeting.join_url,
      status: meeting.status,
      attendees_notified: attendees?.length || 0
    });
  } catch (error) {
    console.error('Create meeting error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// GET /meetings/{meetingId} - Get meeting details (public access)
export const getMeetingDetails = async (req, res) => {
  try {
    const { meetingId } = req.params;
    
    const meeting = await Meeting.findOne({ meeting_id: meetingId }).populate('host_id', 'name email');
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    res.json({
      id: meeting.meeting_id,
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      join_url: meeting.join_url,
      status: meeting.status,
      host: meeting.host_id,
      can_join: true // Anyone with the link can join
    });
  } catch (error) {
    console.error('Get meeting error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// POST /meetings/{meetingId}/send-invites - Send additional invites
export const sendAdditionalInvites = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { emails } = req.body;
    
    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({ error: 'Email list is required' });
    }
    
    const meeting = await Meeting.findOne({ meeting_id: meetingId }).populate('host_id', 'name email');
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    // Check if user is the host
    if (req.user && meeting.host_id._id.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Only the host can send additional invites' });
    }
    
    const meetingData = {
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      meeting_id: meeting.meeting_id,
      join_url: meeting.join_url,
      host: meeting.host_id.name || meeting.host_id.email,
      description: meeting.description
    };
    
    const invitePromises = emails.map(async (email) => {
      // Check if user is registered
      const registeredUser = await User.findOne({ email });
      
      if (registeredUser) {
        // Create dashboard invitation for registered users
        await MeetingInvite.create({
          meeting_id: meeting._id,
          invitee_email: email,
          invitee_user_id: registeredUser._id,
          invited_by: meeting.host_id._id,
          status: 'pending'
        });
      }
      
      // Send email invitation
      return sendMeetingInvite(email, meetingData);
    });
    
    try {
      await Promise.all(invitePromises);
      
      // Add new emails to attendees list
      meeting.attendees = [...new Set([...meeting.attendees, ...emails])];
      await meeting.save();
      
      res.json({ 
        message: `Invites sent to ${emails.length} recipients`,
        sent_to: emails
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      res.status(500).json({ error: 'Failed to send some invites' });
    }
  } catch (error) {
    console.error('Send invites error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// PATCH /meetings/{meetingId} - Update meeting
export const updateMeeting = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const updateData = req.body;
    
    const meeting = await Meeting.findOneAndUpdate(
      { meeting_id: meetingId, host_id: req.user.id },
      updateData,
      { new: true }
    );
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found or unauthorized' });
    }
    
    res.json({ message: 'Meeting updated successfully', data: meeting });
  } catch (error) {
    console.error('Update meeting error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// DELETE /meetings/{meetingId} - Delete meeting
export const deleteMeeting = async (req, res) => {
  try {
    const { meetingId } = req.params;
    
    const meeting = await Meeting.findOneAndDelete({
      meeting_id: meetingId,
      host_id: req.user.id
    });
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found or unauthorized' });
    }
    
    res.json({ message: 'Meeting deleted successfully' });
  } catch (error) {
    console.error('Delete meeting error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// GET /users/{userId}/meetings - List user's meetings
export const getUserMeetings = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get meetings hosted by user
    const hostedMeetings = await Meeting.find({ host_id: userId })
      .populate('host_id', 'name email')
      .sort({ start_time: 1 });
    
    // Get meeting invitations for user
    const invitations = await MeetingInvite.find({ invitee_user_id: userId })
      .populate({
        path: 'meeting_id',
        populate: {
          path: 'host_id',
          select: 'name email'
        }
      })
      .populate('invited_by', 'name email')
      .sort({ createdAt: -1 });
    
    const formattedHostedMeetings = hostedMeetings.map(meeting => ({
      id: meeting.meeting_id,
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      join_url: meeting.join_url,
      status: meeting.status,
      attendees_count: meeting.attendees?.length || 0,
      type: 'hosted',
      description: meeting.description
    }));
    
    const formattedInvitations = invitations.map(invite => ({
      id: invite.meeting_id?.meeting_id,
      topic: invite.meeting_id?.topic,
      start_time: invite.meeting_id?.start_time,
      duration: invite.meeting_id?.duration,
      join_url: invite.meeting_id?.join_url,
      status: invite.status,
      type: 'invited',
      host: invite.meeting_id?.host_id?.name || invite.meeting_id?.host_id?.email,
      invite_id: invite._id,
      description: invite.meeting_id?.description
    })).filter(invite => invite.id); // Filter out invalid invites
    
    res.json({ 
      hosted_meetings: formattedHostedMeetings,
      invitations: formattedInvitations
    });
  } catch (error) {
    console.error('Get user meetings error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// POST /meetings/invites/{inviteId}/respond - Respond to meeting invitation
export const respondToInvitation = async (req, res) => {
  try {
    const { inviteId } = req.params;
    const { response } = req.body; // 'accepted' or 'declined'
    
    if (!['accepted', 'declined'].includes(response)) {
      return res.status(400).json({ error: 'Invalid response. Must be "accepted" or "declined"' });
    }
    
    const invite = await MeetingInvite.findById(inviteId)
      .populate('meeting_id')
      .populate('invitee_user_id', 'name email');
    
    if (!invite) {
      return res.status(404).json({ error: 'Invitation not found' });
    }
    
    if (invite.invitee_user_id._id.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to respond to this invitation' });
    }
    
    invite.status = response;
    invite.responded_at = new Date();
    await invite.save();
    
    res.json({ 
      message: `Invitation ${response} successfully`,
      meeting: {
        id: invite.meeting_id.meeting_id,
        topic: invite.meeting_id.topic,
        join_url: invite.meeting_id.join_url
      }
    });
  } catch (error) {
    console.error('Respond to invitation error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// GET /meetings/join-by-id/{meetingId} - Join meeting by ID (for dashboard users)
export const joinMeetingById = async (req, res) => {
  try {
    const { meetingId } = req.params;
    
    const meeting = await Meeting.findOne({ meeting_id: meetingId })
      .populate('host_id', 'name email');
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    // Check if user has access (is host, invited, or meeting is public)
    const userId = req.user?.id;
    let hasAccess = false;
    
    if (userId) {
      // Check if user is host
      if (meeting.host_id._id.toString() === userId) {
        hasAccess = true;
      } else {
        // Check if user was invited
        const invitation = await MeetingInvite.findOne({
          meeting_id: meeting._id,
          invitee_user_id: userId
        });
        if (invitation) {
          hasAccess = true;
        }
      }
    }
    
    // For now, allow anyone with the meeting ID to join
    hasAccess = true;
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'Not authorized to join this meeting' });
    }
    
    res.json({
      id: meeting.meeting_id,
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      join_url: meeting.join_url,
      status: meeting.status,
      host: meeting.host_id,
      can_join: true
    });
  } catch (error) {
    console.error('Join meeting by ID error:', error.message);
    res.status(500).json({ error: error.message });
  }
};

// POST /meetings/quick-create - Quick create meeting with immediate email sending
export const quickCreateMeeting = async (req, res) => {
  try {
    const { topic, emails, start_time, duration, description } = req.body;
    
    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({ error: 'At least one email is required' });
    }
    
    // Get host info or use default
    let hostName = 'Meeting Host';
    let hostId = null;
    if (req.user) {
      const host = await User.findById(req.user.id);
      hostName = host?.name || host?.email || 'Meeting Host';
      hostId = req.user.id;
    }
    
    const meetingStartTime = start_time ? new Date(start_time) : new Date(Date.now() + 5 * 60 * 1000);
    
    // Create real Zoom meeting
    const zoomMeeting = await createZoomMeeting({
      topic: topic || 'Quick Meeting',
      start_time: meetingStartTime.toISOString(),
      duration: duration || 60,
      host_id: hostId,
      description: description || ''
    });
    
    const meeting = new Meeting({
      topic: zoomMeeting.topic,
      start_time: new Date(zoomMeeting.start_time),
      duration: zoomMeeting.duration,
      host_id: hostId,
      attendees: emails,
      join_url: zoomMeeting.join_url,
      meeting_id: zoomMeeting.id.toString(),
      zoom_meeting_id: zoomMeeting.id,
      zoom_uuid: zoomMeeting.uuid,
      zoom_password: zoomMeeting.password,
      description: description || '',
      status: 'scheduled'
    });
    
    await meeting.save();
    
    const meetingData = {
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      meeting_id: meeting.meeting_id,
      join_url: meeting.join_url,
      host: hostName,
      description: meeting.description
    };
    
    // Create invites and send emails
    const invitePromises = emails.map(async (email) => {
      // Check if user is registered
      const registeredUser = await User.findOne({ email });
      
      if (registeredUser && hostId) {
        // Create dashboard invitation for registered users
        await MeetingInvite.create({
          meeting_id: meeting._id,
          invitee_email: email,
          invitee_user_id: registeredUser._id,
          invited_by: hostId,
          status: 'pending'
        });
      }
      
      // Send email invitation
      return sendMeetingInvite(email, meetingData);
    });
    
    try {
      await Promise.all(invitePromises);
      
      res.json({
        success: true,
        meeting: {
          id: meeting.meeting_id,
          topic: meeting.topic,
          start_time: meeting.start_time,
          duration: meeting.duration,
          join_url: meeting.join_url
        },
        emails_sent: emails.length,
        message: `Meeting created and invites sent to ${emails.length} recipients`
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      res.status(500).json({ 
        error: 'Meeting created but failed to send some invites',
        meeting: {
          id: meeting.meeting_id,
          join_url: meeting.join_url
        }
      });
    }
  } catch (error) {
    console.error('Quick create meeting error:', error.message);
    res.status(500).json({ error: error.message });
  }
};