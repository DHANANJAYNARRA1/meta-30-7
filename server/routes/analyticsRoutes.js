import express from 'express';
import { getSuperAdminAnalytics, getUserAnalytics, getProductAnalytics } from '../controllers/analyticsController.js';
import { protect, admin, superAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// SuperAdmin analytics routes
router.get('/superadmin', protect, superAdmin, getSuperAdminAnalytics);
router.get('/user/:userId', protect, getUserAnalytics);
router.get('/product/:productId', protect, getProductAnalytics);

export default router; 