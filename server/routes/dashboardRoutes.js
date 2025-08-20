// server/routes/dashboardRoutes.js

import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getKnowledgeInvestorStats,
  getMentorStats,
  getOrganizationStats,
  getSuperAdminKnowledgeInvestorStats,
  getFinanceInvestorStats,
  getSuperAdminFinanceInvestorStats,
  getStartupMatches
} from '../controllers/dashboardController.js';

const router = express.Router();

// Knowledge Investor Dashboard Stats
router.get('/knowledge-investor/stats', protect, getKnowledgeInvestorStats);

// Mentor Dashboard Stats
router.get('/mentor/stats', protect, getMentorStats);

// Organization Dashboard Stats
router.get('/organization/stats', protect, getOrganizationStats);

// Finance Investor Dashboard Stats
router.get('/finance-investor/stats', protect, getFinanceInvestorStats);

// Super Admin Knowledge Investor Dashboard Stats
router.get('/super-admin/knowledge-investor/stats', protect, getSuperAdminKnowledgeInvestorStats);

// Super Admin Finance Investor Dashboard Stats
router.get('/super-admin/finance-investor/stats', protect, getSuperAdminFinanceInvestorStats);

// Startup Matches
router.get('/startups/matches', protect, getStartupMatches);

export default router;