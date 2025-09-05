import express from 'express';
const router = express.Router();
import {
  getUserQueries,
  getFounderQueries,
  getInvestorQueries,
  createQuery,
  getAllQueries,
  updateQueryStatus,
  updateQueryDetails,
  sendQueryToUser,
  approveQuery,
  rejectQuery,
  getQueryHistory,
  addQueryResponse,
  deleteQuery,
  getQueryStats,
  getReceivedQueriesForInvestor,
  getReceivedQueriesForFounder,
  getSentQueries,
  getReceivedQueries
} from '../controllers/queryController.js';
import { protect } from '../middleware/authMiddleware.js';

// User routes (for founders and investors to manage their own queries)
router.get('/user', protect, getUserQueries);
router.get('/my-queries', protect, getUserQueries);
router.post('/', protect, createQuery);
router.post('/submit', protect, createQuery);

// Founder specific routes
router.get('/founder', protect, getFounderQueries);

// Investor specific routes
router.get('/investor', protect, getInvestorQueries);
router.get('/received/investor', protect, getReceivedQueriesForInvestor);

// Founder specific routes
router.get('/received/founder', protect, getReceivedQueriesForFounder);

// Segregated query routes
router.get('/sent', protect, getSentQueries);
router.get('/received', protect, getReceivedQueries);

// Admin/SuperAdmin routes
router.get('/all', protect, getAllQueries);
router.put('/:id/status', protect, updateQueryStatus);
router.put('/:id/details', protect, updateQueryDetails);
router.put('/:id/send-to-user', protect, sendQueryToUser);
router.put('/:id/approve', protect, approveQuery);
router.put('/:id/reject', protect, rejectQuery);
router.get('/history', protect, getQueryHistory);
router.post('/:id/response', protect, addQueryResponse);
router.delete('/:id', protect, deleteQuery);
router.get('/stats/overview', protect, getQueryStats);

export default router;