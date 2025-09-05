import Meeting from '../models/Meeting.js';
import User from '../models/User.js';
import MeetingInvite from '../models/MeetingInvite.js';
import { sendMeetingInvite } from '../services/emailService.js';
import mongoose from 'mongoose';

// Generate meeting room ID
const generateRoomId = () => {
  return Math.random().toString(36).substr(2, 12).toUpperCase();
};

// Create meeting room
export const createMeetingRoom = async (req, res) => {
  try {
    console.log('Creating meeting room with data:', req.body);
    console.log('User:', req.user);
    
    const { topic, start_time, duration, attendees } = req.body;
    const hostId = req.user?.id || req.user?._id;
    
    if (!hostId) {
      return res.status(401).json({ error: 'User authentication required' });
    }
    
    const roomId = generateRoomId();
    const joinUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/#/meeting/${roomId}`;
    
    // Validate start_time if provided
    let startTime = new Date();
    if (start_time) {
      startTime = new Date(start_time);
      if (isNaN(startTime.getTime())) {
        return res.status(400).json({ error: 'Invalid start_time format' });
      }
    }
    
    const meeting = new Meeting({
      topic: topic || 'Video Meeting',
      start_time: startTime,
      duration: duration || 60,
      host_id: hostId,
      creator_id: hostId,
      attendees: attendees || [],
      join_url: joinUrl,
      meeting_id: roomId,
      status: 'scheduled'
    });
    
    await meeting.save();
    console.log('Meeting saved successfully:', meeting._id);
    
    // Create invites for attendees
    if (attendees?.length > 0) {
      try {
        const invitePromises = attendees.map(async (email) => {
          try {
            // Find user by email or create guest invite
            const user = await User.findOne({ email });
            const invite = new MeetingInvite({
              meeting_id: meeting._id,
              invitee_email: email,
              invitee_user_id: user ? user._id : null,
              invited_by: hostId
            });
            await invite.save();
            
            // Send real email invitation
            let emailSent = false;
            try {
              emailSent = await sendMeetingInvite(email, {
                topic: topic || 'Video Meeting',
                host: req.user.name || 'Host',
                start_time: startTime,
                duration: duration || 60,
                meeting_id: roomId,
                join_url: joinUrl
              });
            } catch (emailError) {
              console.error('Email sending failed:', emailError);
            }
            
            // Notify via WebSocket if user is online and registered
            if (global.io && user) {
              try {
                global.io.to(`user:${user._id}`).emit('meeting:invitation', {
                  meeting_id: roomId,
                  topic: topic || 'Video Meeting',
                  host: req.user.name || 'Host',
                  join_url: joinUrl,
                  start_time: startTime,
                  email_sent: emailSent,
                  timestamp: new Date().toISOString()
                });
              } catch (wsError) {
                console.error('WebSocket notification failed:', wsError);
              }
            }
            
            return { invite, email_sent: emailSent };
          } catch (inviteError) {
            console.error(`Error processing invite for ${email}:`, inviteError);
            return { error: inviteError.message, email };
          }
        });
        
        const results = await Promise.all(invitePromises);
        const emailResults = results.map(r => ({ 
          email: r.email || r.invite?.invitee_email, 
          sent: r.email_sent || false,
          error: r.error
        }));
        
        console.log('Email invitation results:', emailResults);
      } catch (inviteError) {
        console.error('Error processing invites:', inviteError);
      }
    }
    
    res.json({
      id: meeting.meeting_id,
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      join_url: meeting.join_url,
      room_id: roomId,
      status: meeting.status
    });
  } catch (error) {
    console.error('Error creating meeting room:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to create meeting room',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Join meeting room
export const joinMeetingRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { email } = req.query;
    const userId = req.user?.id;
    
    const meeting = await Meeting.findOne({ meeting_id: roomId })
      .populate('host_id', 'name email userType');
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    let user = null;
    let canJoin = false;
    
    if (userId) {
      // Authenticated user
      user = await User.findById(userId).select('name email userType');
      // Check if user is host or invited
      canJoin = meeting.host_id._id.toString() === userId;
      if (!canJoin) {
        const invite = await MeetingInvite.findOne({ 
          meeting_id: meeting._id,
          invitee_email: user.email 
        });
        canJoin = !!invite;
        if (invite) {
          invite.status = 'joined';
          invite.joined_at = new Date();
          await invite.save();
        }
      }
    } else if (email) {
      // Guest with email - check if email exists in system
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ 
          error: 'This email is registered. Please login to join the meeting.',
          requireLogin: true
        });
      }
      
      // Check invite for non-registered email
      const invite = await MeetingInvite.findOne({ 
        meeting_id: meeting._id,
        invitee_email: email 
      });
      if (invite) {
        canJoin = true;
        user = { name: email.split('@')[0], email: email, userType: 'Guest' };
        // Update invite status
        invite.status = 'joined';
        invite.joined_at = new Date();
        await invite.save();
      }
    }
    
    if (!canJoin) {
      return res.status(403).json({ error: 'Not authorized to join this meeting. Please check your email invitation.' });
    }
    
    res.json({
      meeting: {
        id: meeting.meeting_id,
        topic: meeting.topic,
        host: meeting.host_id,
        start_time: meeting.start_time,
        duration: meeting.duration
      },
      user: user || { name: 'Guest', userType: 'Guest' },
      room_id: roomId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get meeting participants
export const getMeetingParticipants = async (req, res) => {
  try {
    const { roomId } = req.params;
    
    const meeting = await Meeting.findOne({ meeting_id: roomId })
      .populate('host_id', 'name email userType');
    
    const invites = await MeetingInvite.find({ meeting_id: meeting._id });
    
    const participants = [
      {
        id: meeting.host_id._id,
        name: meeting.host_id.name,
        email: meeting.host_id.email,
        userType: meeting.host_id.userType,
        isHost: true,
        status: 'joined'
      },
      ...invites.map(invite => ({
        id: invite._id,
        name: invite.invitee_email.split('@')[0],
        email: invite.invitee_email,
        userType: 'Guest',
        isHost: false,
        status: invite.status
      }))
    ];
    
    res.json({ participants });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all meetings
export const getAllMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find()
      .populate('host_id', 'name email userType')
      .sort({ createdAt: -1 })
      .limit(50);
    
    const meetingsWithAttendees = await Promise.all(
      meetings.map(async (meeting) => {
        const invites = await MeetingInvite.find({ meeting_id: meeting._id });
        return {
          _id: meeting._id,
          topic: meeting.topic,
          start_time: meeting.start_time,
          duration: meeting.duration,
          join_url: meeting.join_url,
          meeting_id: meeting.meeting_id,
          invites: invites,
          status: meeting.status || 'scheduled',
          createdAt: meeting.createdAt,
          host: meeting.host_id
        };
      })
    );
    
    res.json({ meetings: meetingsWithAttendees });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Send meeting invites
export const sendMeetingInvites = async (req, res) => {
  try {
    const { meeting_id, attendees, meeting_link, topic } = req.body;
    const hostId = req.user.id;
    
    if (!meeting_id || !attendees || !Array.isArray(attendees)) {
      return res.status(400).json({ error: 'Meeting ID and attendees array are required' });
    }
    
    // Find the meeting
    const meeting = await Meeting.findOne({ meeting_id });
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    // Verify user is the host
    if (meeting.host_id.toString() !== hostId) {
      return res.status(403).json({ error: 'Only the meeting host can send invites' });
    }
    
    const inviteResults = [];
    
    for (const email of attendees) {
      try {
        // Check if invite already exists
        let invite = await MeetingInvite.findOne({
          meeting_id: meeting._id,
          invitee_email: email
        });
        
        if (!invite) {
          // Find user by email
          const user = await User.findOne({ email });
          
          // Create new invite
          invite = new MeetingInvite({
            meeting_id: meeting._id,
            invitee_email: email,
            invitee_user_id: user ? user._id : null,
            invited_by: hostId,
            status: 'pending'
          });
          
          await invite.save();
        }
        
        // Send email invitation
        const emailSent = await sendMeetingInvite(email, {
          topic: topic || meeting.topic,
          host: req.user.name,
          start_time: meeting.start_time,
          duration: meeting.duration,
          meeting_id: meeting.meeting_id,
          join_url: meeting_link || meeting.join_url
        });
        
        // Send real-time notification if user is registered and online
        if (invite.invitee_user_id && global.io) {
          global.io.to(`user:${invite.invitee_user_id}`).emit('meeting:invitation', {
            meeting_id: meeting.meeting_id,
            topic: meeting.topic,
            host: req.user.name,
            join_url: meeting.join_url,
            start_time: meeting.start_time,
            duration: meeting.duration,
            email_sent: emailSent,
            timestamp: new Date().toISOString()
          });
        }
        
        inviteResults.push({
          email,
          status: 'sent',
          email_sent: emailSent,
          invite_id: invite._id
        });
        
      } catch (error) {
        console.error(`Error sending invite to ${email}:`, error);
        inviteResults.push({
          email,
          status: 'failed',
          error: error.message
        });
      }
    }
    
    res.json({
      message: 'Meeting invites processed',
      results: inviteResults,
      meeting_id: meeting.meeting_id
    });
    
  } catch (error) {
    console.error('Error sending meeting invites:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get meeting invites for a user
export const getUserMeetingInvites = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Find invites by email or user ID
    const invites = await MeetingInvite.find({
      $or: [
        { invitee_email: user.email },
        { invitee_user_id: userId }
      ]
    })
    .populate({
      path: 'meeting_id',
      populate: {
        path: 'host_id',
        select: 'name email userType'
      }
    })
    .populate('invited_by', 'name email userType')
    .sort({ createdAt: -1 });
    
    res.json({ invites });
  } catch (error) {
    console.error('Error fetching user meeting invites:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update meeting invite status
export const updateMeetingInviteStatus = async (req, res) => {
  try {
    const { inviteId } = req.params;
    const { status } = req.body;
    const userId = req.user.id;
    
    if (!['accepted', 'declined', 'joined'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    const invite = await MeetingInvite.findById(inviteId)
      .populate('meeting_id')
      .populate('invited_by', 'name email');
      
    if (!invite) {
      return res.status(404).json({ error: 'Invite not found' });
    }
    
    // Verify user can update this invite
    const user = await User.findById(userId);
    if (invite.invitee_email !== user.email && invite.invitee_user_id?.toString() !== userId) {
      return res.status(403).json({ error: 'Unauthorized to update this invite' });
    }
    
    invite.status = status;
    invite.responded_at = new Date();
    
    if (status === 'joined') {
      invite.joined_at = new Date();
    }
    
    await invite.save();
    
    // Notify meeting host
    if (global.io && invite.invited_by) {
      global.io.to(`user:${invite.invited_by._id}`).emit('meeting:invite_response', {
        meeting_id: invite.meeting_id.meeting_id,
        invitee_email: invite.invitee_email,
        status: status,
        responder_name: user.name,
        timestamp: new Date().toISOString()
      });
    }
    
    res.json({
      message: 'Invite status updated successfully',
      invite
    });
  } catch (error) {
    console.error('Error updating invite status:', error);
    res.status(500).json({ error: error.message });
  }
};

// Create meeting (for SuperAdmin dashboard)
export const createMeeting = async (req, res) => {
  try {
    const { title, date, time, participants, userEmail } = req.body;
    const creatorId = req.user.id;
    
    // Validate required fields
    if (!title || !date || !time) {
      return res.status(400).json({ error: 'Title, date, and time are required' });
    }
    
    // Generate unique meeting ID
    const meetingId = Math.random().toString(36).substr(2, 12).toUpperCase();
    const joinUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/#/meeting/${meetingId}`;
    
    // Combine date and time
    const startTime = new Date(`${date}T${time}`);
    
    // Find participant users by email if provided
    let participantIds = [];
    let attendeeEmails = [];
    
    if (participants && Array.isArray(participants)) {
      for (const email of participants) {
        const user = await User.findOne({ email });
        if (user) {
          participantIds.push(user._id);
        }
        attendeeEmails.push(email);
      }
    }
    
    if (userEmail) {
      const user = await User.findOne({ email: userEmail });
      if (user) {
        participantIds.push(user._id);
      }
      attendeeEmails.push(userEmail);
    }
    
    const meeting = new Meeting({
      topic: title,
      start_time: startTime,
      duration: 60,
      host_id: creatorId,
      creator_id: creatorId,
      participant_ids: participantIds,
      attendees: attendeeEmails,
      join_url: joinUrl,
      meeting_id: meetingId,
      link: joinUrl,
      status: 'scheduled'
    });
    
    await meeting.save();
    
    // Send email invitations if participants provided
    if (attendeeEmails.length > 0) {
      const invitePromises = attendeeEmails.map(async (email) => {
        try {
          const user = await User.findOne({ email });
          const invite = new MeetingInvite({
            meeting_id: meeting._id,
            invitee_email: email,
            invitee_user_id: user ? user._id : null,
            invited_by: creatorId
          });
          await invite.save();
          
          // Send email invitation
          const emailSent = await sendMeetingInvite(email, {
            topic: title,
            host: req.user.name,
            start_time: startTime,
            duration: 60,
            meeting_id: meetingId,
            join_url: joinUrl
          });
          
          // Send real-time notification if user is registered and online
          if (user && global.io) {
            global.io.to(`user:${user._id}`).emit('meeting:link_received', {
              meeting_id: meetingId,
              topic: title,
              join_url: joinUrl,
              host: req.user.name,
              timestamp: new Date().toISOString()
            });
          }
          
          return { email, sent: emailSent };
        } catch (error) {
          console.error(`Error sending invite to ${email}:`, error);
          return { email, sent: false, error: error.message };
        }
      });
      
      await Promise.all(invitePromises);
    }
    
    res.json({
      _id: meeting._id,
      meetingId: meeting.meeting_id,
      topic: meeting.topic,
      startTime: meeting.start_time,
      joinUrl: meeting.join_url,
      link: meeting.join_url,
      status: meeting.status,
      createdAt: meeting.createdAt,
      participants: attendeeEmails
    });
  } catch (error) {
    console.error('Error creating meeting:', error);
    res.status(500).json({ error: error.message });
  }
};

// Send meeting link to specific user
export const sendMeetingLink = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { email } = req.body;
    const userId = req.user.id;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    // Validate ObjectId format - handle both ObjectId and string meeting IDs
    let meeting;
    if (mongoose.Types.ObjectId.isValid(meetingId)) {
      meeting = await Meeting.findById(meetingId).populate('creator_id', 'name email userType');
    } else {
      meeting = await Meeting.findOne({ meeting_id: meetingId }).populate('creator_id', 'name email userType');
    }
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    

    
    // Check if user has permission to send link
    if (meeting.creator_id._id.toString() !== userId && req.user.userType !== 'SuperAdmin') {
      return res.status(403).json({ error: 'Not authorized to send meeting link' });
    }
    
    try {
      // Find user by email
      const user = await User.findOne({ email });
      
      // Create or update invite
      let invite = await MeetingInvite.findOne({
        meeting_id: meeting._id,
        invitee_email: email
      });
      
      if (!invite) {
        invite = new MeetingInvite({
          meeting_id: meeting._id,
          invitee_email: email,
          invitee_user_id: user ? user._id : null,
          invited_by: userId
        });
        await invite.save();
      }
      
      // Send email invitation
      const emailSent = await sendMeetingInvite(email, {
        topic: meeting.topic,
        host: req.user.name,
        start_time: meeting.start_time,
        duration: meeting.duration,
        meeting_id: meeting.meeting_id,
        join_url: meeting.join_url
      });
      
      // Send real-time notification if user is registered and online
      if (user && global.io) {
        global.io.to(`user:${user._id}`).emit('meeting:invitation', {
          meeting_id: meeting.meeting_id,
          topic: meeting.topic,
          host: req.user.name,
          join_url: meeting.join_url,
          start_time: meeting.start_time,
          email_sent: emailSent,
          timestamp: new Date().toISOString()
        });
        
        // Also send to dashboard for real-time display
        global.io.to(`user:${user._id}`).emit('meeting:link_received', {
          meeting_id: meeting.meeting_id,
          topic: meeting.topic,
          join_url: meeting.join_url,
          host: req.user.name,
          timestamp: new Date().toISOString()
        });
      }
      
      res.json({
        message: 'Meeting link sent successfully',
        email,
        emailSent,
        meetingId: meeting.meeting_id,
        joinUrl: meeting.join_url
      });
    } catch (error) {
      console.error(`Error sending meeting link to ${email}:`, error);
      res.status(500).json({ error: `Failed to send meeting link: ${error.message}` });
    }
  } catch (error) {
    console.error('Error in sendMeetingLink:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get meeting history
export const getMeetingHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get meetings created by user
    const meetings = await Meeting.find({ creator_id: userId })
      .populate('creator_id', 'name email userType')
      .sort({ createdAt: -1 })
      .limit(50);
    
    const history = await Promise.all(
      meetings.map(async (meeting) => {
        const invites = await MeetingInvite.find({ meeting_id: meeting._id })
          .populate('invitee_user_id', 'name email');
        
        return {
          _id: meeting._id,
          meetingId: meeting.meeting_id,
          topic: meeting.topic,
          createdBy: {
            name: meeting.creator_id.name,
            email: meeting.creator_id.email
          },
          sentTo: invites.map(invite => ({
            userId: invite.invitee_user_id?._id || null,
            email: invite.invitee_email,
            joined: invite.status === 'joined',
            joinedAt: invite.joined_at
          })),
          joinUrl: meeting.join_url,
          createdAt: meeting.createdAt
        };
      })
    );
    
    res.json({ history });
  } catch (error) {
    console.error('Error fetching meeting history:', error);
    res.status(500).json({ error: error.message });
  }
};

// End meeting
export const endMeeting = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user.id;
    
    const meeting = await Meeting.findOne({ 
      meeting_id: roomId, 
      host_id: userId 
    });
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found or unauthorized' });
    }
    
    meeting.status = 'ended';
    await meeting.save();
    
    // Notify all participants via WebSocket
    if (global.io) {
      global.io.to(roomId).emit('meeting:ended', {
        message: 'Meeting has been ended by the host',
        meeting_id: roomId,
        timestamp: new Date().toISOString()
      });
    }
    
    res.json({ message: 'Meeting ended successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};