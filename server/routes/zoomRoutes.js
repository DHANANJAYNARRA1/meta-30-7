import express from 'express';
import * as zoomController from '../controllers/zoomController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /users/{userId}/meetings - Create a meeting
router.post('/users/:userId/meetings', protect, zoomController.createUserMeeting);

// GET /meetings/{meetingId} - Get meeting details (public access)
router.get('/meetings/:meetingId', zoomController.getMeetingDetails);

// POST /meetings/{meetingId}/send-invites - Send additional invites
router.post('/meetings/:meetingId/send-invites', protect, zoomController.sendAdditionalInvites);

// POST /meetings/quick-create - Quick create meeting with email sending
router.post('/meetings/quick-create', zoomController.quickCreateMeeting);

// PATCH /meetings/{meetingId} - Update meeting
router.patch('/meetings/:meetingId', protect, zoomController.updateMeeting);

// DELETE /meetings/{meetingId} - Delete meeting
router.delete('/meetings/:meetingId', protect, zoomController.deleteMeeting);

// GET /users/{userId}/meetings - List user's meetings
router.get('/users/:userId/meetings', protect, zoomController.getUserMeetings);

// POST /meetings/invites/{inviteId}/respond - Respond to meeting invitation
router.post('/meetings/invites/:inviteId/respond', protect, zoomController.respondToInvitation);

// GET /meetings/join-by-id/{meetingId} - Join meeting by ID
router.get('/meetings/join-by-id/:meetingId', zoomController.joinMeetingById);

export default router;