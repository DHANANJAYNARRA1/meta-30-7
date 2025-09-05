import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import MeetingInvite from '../models/MeetingInvite.js';
import Meeting from '../models/Meeting.js';

const router = express.Router();

// Get user's meeting invites
router.get('/my-invites', protect, async (req, res) => {
  try {
    const userEmail = req.user.email;
    
    const invites = await MeetingInvite.find({ 
      email: userEmail,
      status: 'pending'
    });
    
    const formattedInvites = await Promise.all(
      invites.map(async (invite) => {
        const meeting = await Meeting.findOne({ meeting_id: invite.meeting_id })
          .populate('host_id', 'name email userType');
        
        if (!meeting) {
          return null;
        }
        
        return {
          invite_id: invite._id,
          meeting_id: meeting.meeting_id,
          topic: meeting.topic,
          host: meeting.host_id?.name || 'Unknown',
          start_time: meeting.start_time,
          duration: meeting.duration,
          join_url: meeting.join_url,
          status: invite.status
        };
      })
    );
    
    // Filter out null results
    const validInvites = formattedInvites.filter(invite => invite !== null);
    
    res.json({ invites: validInvites });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Accept meeting invite
router.post('/accept/:inviteId', protect, async (req, res) => {
  try {
    const { inviteId } = req.params;
    
    const invite = await MeetingInvite.findById(inviteId);
    if (!invite) {
      return res.status(404).json({ error: 'Invite not found' });
    }
    
    if (invite.email !== req.user.email) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    invite.status = 'joined';
    invite.joined_at = new Date();
    await invite.save();
    
    res.json({ message: 'Invite accepted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;