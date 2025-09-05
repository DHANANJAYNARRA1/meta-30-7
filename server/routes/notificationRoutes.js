import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  createNotification,
  deleteNotification,
  getNotificationStats,
  createLikeNotification,
  createViewNotification
} from '../controllers/notificationController.js';

const router = express.Router();

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
router.get('/', protect, getNotifications);

// @desc    Get notification stats
// @route   GET /api/notifications/stats
// @access  Private
router.get('/stats', protect, getNotificationStats);

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
router.put('/mark-all-read', protect, markAllAsRead);

// @desc    Create notification
// @route   POST /api/notifications
// @access  Private
router.post('/', protect, createNotification);

// @desc    Create like notification
// @route   POST /api/notifications/like
// @access  Private
router.post('/like', protect, createLikeNotification);

// @desc    Create view notification
// @route   POST /api/notifications/view
// @access  Private
router.post('/view', protect, createViewNotification);

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
router.put('/:id/read', protect, markAsRead);

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
router.delete('/:id', protect, deleteNotification);

export default router;