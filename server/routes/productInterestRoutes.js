import express from 'express';
import {
  logProductInterest,
  getUserProductInterests,
  getAllProductInterests,
  updateProductInterestStatus,
  getProductInterestStats,
  deleteProductInterest
} from '../controllers/productInterestController.js';
import { protect, admin, superAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Route for logging product interest (any authenticated user)
router.post('/log', protect, logProductInterest);

// Route for users to get their own product interests
router.get('/my-interests', protect, getUserProductInterests);

// Route for users to unlike a product
router.delete('/:productId', protect, deleteProductInterest);

// Routes for admin/superadmin access
router.get('/user/:userId', protect, admin, getUserProductInterests);
router.put('/:id', protect, admin, updateProductInterestStatus);

// Routes for superadmin only
router.get('/', protect, superAdmin, getAllProductInterests);
router.get('/stats', protect, superAdmin, getProductInterestStats);

export default router;