// Simple async handler replacement
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
import FormSubmission from '../models/FormSubmission.js';
import User from '../models/User.js';

// @desc    Submit a contact form
// @route   POST /api/forms/contact
// @access  Public
const submitContactForm = asyncHandler(async (req, res) => {
  const { name, email, message, subject } = req.body;
  
  // Validate required fields
  if (!name || !email || !message) {
    res.status(400);
    throw new Error('Please provide name, email, and message');
  }
  
  // Create form submission
  const formSubmission = await FormSubmission.create({
    formType: 'contact',
    data: {
      name,
      email,
      message,
      subject: subject || 'General Inquiry'
    },
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });
  
  // Notify admin via WebSocket if available
  const websocketServer = req.app.get('websocketServer');
  if (websocketServer) {
    websocketServer.broadcastToAdmins('form_submission', {
      type: 'contact',
      id: formSubmission._id,
      name,
      email,
      subject: subject || 'General Inquiry',
      createdAt: formSubmission.createdAt
    });
  }
  
  res.status(201).json({
    success: true,
    message: 'Your message has been sent. We will get back to you soon!'
  });
});

// @desc    Submit feedback form
// @route   POST /api/forms/feedback
// @access  Private
const submitFeedbackForm = asyncHandler(async (req, res) => {
  const { rating, comments, category } = req.body;
  const user = req.user;
  
  // Validate required fields
  if (!rating || !comments || !category) {
    res.status(400);
    throw new Error('Please provide rating, comments, and category');
  }
  
  // Create form submission
  const formSubmission = await FormSubmission.create({
    formType: 'feedback',
    data: {
      rating,
      comments,
      category
    },
    submittedBy: user._id,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });
  
  // Notify admin via WebSocket if available
  const websocketServer = req.app.get('websocketServer');
  if (websocketServer) {
    websocketServer.broadcastToAdmins('form_submission', {
      type: 'feedback',
      id: formSubmission._id,
      userName: user.name,
      userEmail: user.email,
      rating,
      category,
      createdAt: formSubmission.createdAt
    });
  }
  
  res.status(201).json({
    success: true,
    message: 'Thank you for your feedback!'
  });
});

// @desc    Submit application form (founder, investor, mentor)
// @route   POST /api/forms/application/:type
// @access  Public
const submitApplicationForm = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const { name, email, phone, company, message, interests } = req.body;
  
  // Validate application type
  const validTypes = ['founder', 'investor', 'mentor', 'organization'];
  if (!validTypes.includes(type)) {
    res.status(400);
    throw new Error('Invalid application type');
  }
  
  // Validate required fields
  if (!name || !email || !phone) {
    res.status(400);
    throw new Error('Please provide name, email, and phone');
  }
  
  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400);
    throw new Error('Email already registered. Please login instead.');
  }
  
  // Create form submission
  const formSubmission = await FormSubmission.create({
    formType: `application_${type}`,
    data: {
      name,
      email,
      phone,
      company: company || '',
      message: message || '',
      interests: interests || [],
      applicationType: type
    },
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });
  
  // Notify admin via WebSocket if available
  const websocketServer = req.app.get('websocketServer');
  if (websocketServer) {
    websocketServer.broadcastToAdmins('form_submission', {
      type: `application_${type}`,
      id: formSubmission._id,
      name,
      email,
      company: company || '',
      createdAt: formSubmission.createdAt
    });
  }
  
  res.status(201).json({
    success: true,
    message: `Thank you for your ${type} application! We will review it and get back to you soon.`
  });
});

// @desc    Get all form submissions
// @route   GET /api/forms
// @access  Private/Admin
const getFormSubmissions = asyncHandler(async (req, res) => {
  const { type, status, page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;
  
  // Build query
  const query = {};
  
  if (type) {
    query.formType = type;
  }
  
  if (status) {
    query.status = status;
  }
  
  // Execute query with pagination
  const submissions = await FormSubmission.find(query)
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip(skip)
    .populate('submittedBy', 'name email');
  
  // Get total count for pagination
  const total = await FormSubmission.countDocuments(query);
  
  res.json({
    submissions,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    }
  });
});

// @desc    Get form submission by ID
// @route   GET /api/forms/:id
// @access  Private/Admin
const getFormSubmissionById = asyncHandler(async (req, res) => {
  const submission = await FormSubmission.findById(req.params.id)
    .populate('submittedBy', 'name email');
  
  if (submission) {
    res.json(submission);
  } else {
    res.status(404);
    throw new Error('Form submission not found');
  }
});

// @desc    Update form submission status
// @route   PUT /api/forms/:id
// @access  Private/Admin
const updateFormSubmissionStatus = asyncHandler(async (req, res) => {
  const { status, notes, assignedTo } = req.body;
  
  const submission = await FormSubmission.findById(req.params.id);
  
  if (submission) {
    submission.status = status || submission.status;
    submission.notes = notes || submission.notes;
    
    if (assignedTo) {
      submission.assignedTo = assignedTo;
    }
    
    const updatedSubmission = await submission.save();
    
    res.json(updatedSubmission);
  } else {
    res.status(404);
    throw new Error('Form submission not found');
  }
});

export {
  submitContactForm,
  submitFeedbackForm,
  submitApplicationForm,
  getFormSubmissions,
  getFormSubmissionById,
  updateFormSubmissionStatus
};