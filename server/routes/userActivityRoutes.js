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

// Get all activity with filtering - accessible to admin and super admin
router.get('/', protect, admin, getAllActivity);

// Get activity statistics - accessible to admin and super admin
router.get('/stats', protect, admin, getActivityStats);

export default router;