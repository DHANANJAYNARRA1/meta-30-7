import express from 'express';
import { protect, admin } from '../middleware/authMiddleware.js';
import {
  submitContactForm,
  submitFeedbackForm,
  submitApplicationForm,
  getFormSubmissions,
  getFormSubmissionById,
  updateFormSubmissionStatus
} from '../controllers/formController.js';

const router = express.Router();

// @desc    Submit contact form
// @route   POST /api/forms/contact
// @access  Public
router.post('/contact', submitContactForm);

// @desc    Submit feedback form
// @route   POST /api/forms/feedback
// @access  Private
router.post('/feedback', protect, submitFeedbackForm);

// @desc    Submit application form (founder, investor, mentor, organization)
// @route   POST /api/forms/application/:type
// @access  Public
router.post('/application/:type', submitApplicationForm);

// @desc    Get all form submissions
// @route   GET /api/forms
// @access  Private/Admin
router.get('/', protect, admin, getFormSubmissions);

// @desc    Get form submission by ID
// @route   GET /api/forms/:id
// @access  Private/Admin
router.get('/:id', protect, admin, getFormSubmissionById);

// @desc    Update form submission status
// @route   PUT /api/forms/:id
// @access  Private/Admin
router.put('/:id', protect, admin, updateFormSubmissionStatus);

export default router;