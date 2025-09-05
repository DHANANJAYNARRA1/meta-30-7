import express from 'express';
import MeetingInvite from '../models/MeetingInvite.js';
import Meeting from '../models/Meeting.js';

const router = express.Router();

// Get meeting invites by email (for non-registered users)
router.get('/invites/:email', async (req, res) => {
  try {
    const { email } = req.params;
    
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email required' });
    }
    
    const invites = await MeetingInvite.find({ 
      email: email.toLowerCase(),
      status: 'pending'
    });
    
    const meetingPromises = invites.map(async (invite) => {
      const meeting = await Meeting.findOne({ meeting_id: invite.meeting_id })
        .populate('host_id', 'name email userType');
      
      if (!meeting) return null;
      
      return {
        invite_id: invite._id,
        meeting_id: meeting.meeting_id,
        topic: meeting.topic,
        host: meeting.host_id.name,
        start_time: meeting.start_time,
        duration: meeting.duration,
        join_url: meeting.join_url,
        status: invite.status
      };
    });
    
    const meetings = (await Promise.all(meetingPromises)).filter(m => m !== null);
    
    res.json({ 
      email,
      invites: meetings,
      message: meetings.length > 0 ? 
        `Found ${meetings.length} meeting invitation(s)` : 
        'No pending meeting invitations found'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Accept invite by email (for non-registered users)
router.post('/invites/:email/accept/:meetingId', async (req, res) => {
  try {
    const { email, meetingId } = req.params;
    
    const invite = await MeetingInvite.findOne({
      email: email.toLowerCase(),
      meeting_id: meetingId
    });
    
    if (!invite) {
      return res.status(404).json({ error: 'Invitation not found' });
    }
    
    invite.status = 'joined';
    invite.joined_at = new Date();
    await invite.save();
    
    const meeting = await Meeting.findOne({ meeting_id: meetingId });
    
    res.json({ 
      message: 'Invitation accepted',
      join_url: meeting?.join_url,
      meeting_id: meetingId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;