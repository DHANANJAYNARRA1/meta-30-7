// server/routes/userRoutes.js

import express from 'express';
import {
  getUsers,
  createAdmin,
  deleteUser,
  updateUserStatus,
  getWebsiteAnalytics,
  updateUserPassword,
  updateProfileImage,
  getUserProfile
} from '../controllers/userController.js';
import { protect, admin, superAdmin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// ✅ Super Admin routes
router.route('/').get(protect, superAdmin, getUsers);
router.route('/create-admin').post(protect, superAdmin, upload.single('profileImage'), createAdmin);
router.route('/:id').delete(protect, superAdmin, deleteUser);
router.route('/:id/status').put(protect, superAdmin, updateUserStatus);
router.route('/analytics/website').get(protect, superAdmin, getWebsiteAnalytics);

// ✅ General authenticated user routes
router.route('/profile').get(protect, getUserProfile);
router.route('/update-password').put(protect, updateUserPassword);
router.route('/update-profile-image').put(protect, upload.single('profileImage'), updateProfileImage);

export default router;
