import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import * as meetingController from '../controllers/meetingController.js';

const router = express.Router();

// Get all meetings
router.get('/', protect, meetingController.getAllMeetings);

// Create meeting room
router.post('/create-room', protect, meetingController.createMeetingRoom);

// Create meeting (new endpoint for SuperAdmin dashboard)
router.post('/create', protect, meetingController.createMeeting);

// Send meeting invites
router.post('/send-invites', protect, meetingController.sendMeetingInvites);

// Send meeting link to specific user
router.post('/:meetingId/send-link', protect, meetingController.sendMeetingLink);

// Get user's meeting invites
router.get('/invites', protect, meetingController.getUserMeetingInvites);

// Update meeting invite status
router.put('/invites/:inviteId', protect, meetingController.updateMeetingInviteStatus);

// Join meeting room (optional auth for guests)
router.get('/join/:roomId', (req, res, next) => {
  // Optional authentication - allow guests
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    protect(req, res, next);
  } else {
    next();
  }
}, meetingController.joinMeetingRoom);

// Get meeting participants
router.get('/:roomId/participants', meetingController.getMeetingParticipants);

// End meeting
router.post('/:roomId/end', protect, meetingController.endMeeting);

// Get meeting history
router.get('/history', protect, meetingController.getMeetingHistory);

export default router;