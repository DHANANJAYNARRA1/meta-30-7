// server/routes/userRoutes.js

import express from 'express';
import {
  getUsers,
  createAdmin,
  deleteUser,
  updateUserStatus,
  getWebsiteAnalytics,
  updateUserPassword
} from '../controllers/userController.js';
import { protect, admin, superAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// ✅ Super Admin routes
router.route('/').get(protect, superAdmin, getUsers);
router.route('/create-admin').post(protect, superAdmin, createAdmin);
router.route('/:id').delete(protect, superAdmin, deleteUser);
router.route('/:id/status').put(protect, superAdmin, updateUserStatus);
router.route('/analytics/website').get(protect, superAdmin, getWebsiteAnalytics);

// ✅ General authenticated user routes
router.route('/update-password').put(protect, updateUserPassword);

export default router;
