import express from 'express';
import {
  logActivity,
  getUserActivity,
  getAllActivity,
  getActivityStats
} from '../controllers/userActivityController.js';
import { protect, admin, superAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Log user activity - accessible to authenticated users
router.post('/log', protect, logActivity);

// Get activity for a specific user - accessible to admins and super admins
router.get('/user/:userId', protect, admin, getUserActivity);

// Get all activity with filtering - accessible to super admin only
router.get('/', protect, superAdmin, getAllActivity);

// Get activity statistics - accessible to super admin only
router.get('/stats', protect, superAdmin, getActivityStats);

export default router;