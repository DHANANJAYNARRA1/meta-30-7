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
  getUserProfile,
  getUserStats,
  getLikedProducts,
  getUserById
} from '../controllers/userController.js';
import { protect, admin, superAdmin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// ✅ Public stats route for homepage impact section
router.route('/stats').get(getUserStats);

// ✅ General authenticated user routes
router.route('/profile').get(protect, getUserProfile);
router.route('/update-password').put(protect, updateUserPassword);
router.route('/update-profile-image').put(protect, upload.single('profileImage'), updateProfileImage);
router.route('/liked-products').get(protect, getLikedProducts);

// ✅ Admin and Super Admin routes
router.route('/').get(protect, admin, getUsers);
router.route('/create-admin').post(protect, superAdmin, upload.single('profileImage'), createAdmin);
router.route('/analytics/website').get(protect, admin, getWebsiteAnalytics);

// ✅ User profile by ID (must come after specific routes)
router.route('/:id').get(protect, getUserById);
router.route('/:id').delete(protect, admin, deleteUser);
router.route('/:id/status').put(protect, admin, updateUserStatus);

export default router;
