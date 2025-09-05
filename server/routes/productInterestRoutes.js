import express from 'express';
import {
  logProductInterest,
  getUserProductInterests,
  getAllProductInterests,
  updateProductInterestStatus,
  getProductInterestStats,
  deleteProductInterest,
  approveProductInterest,
  rejectProductInterest,
  sendToInvestor,
  sendToFounder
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

// Query approval workflow routes (SuperAdmin only)
router.put('/:id/approve', protect, superAdmin, approveProductInterest);
router.put('/:id/reject', protect, superAdmin, rejectProductInterest);
router.post('/:id/send-to-investor', protect, superAdmin, sendToInvestor);
router.post('/:id/send-to-founder', protect, superAdmin, sendToFounder);

export default router;