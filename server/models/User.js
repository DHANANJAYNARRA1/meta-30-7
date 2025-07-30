import express from 'express';
import jwt from 'jsonwebtoken';

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  contact: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  userType: {
    type: String,
    required: true,
    enum: ['Founder', 'Investor', 'Mentor', 'Organization', 'Other', 'Knowledge Investor', 'Finance Investor', 'Admin', 'SuperAdmin'],
  },
  uniqueId: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;

const router = express.Router();

// Utility: Token Generator
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });
};

// Utility: Unique ID Generator
const generateUniqueId = (userType) => {
  const prefixes = {
    Founder: 'FNB',
    Investor: 'INV',
    Mentor: 'MEN',
    Organization: 'ORG',
    'Knowledge Investor': 'INV',
    'Finance Investor': 'INV',
    Admin: 'ADM',
    SuperAdmin: 'SUP',
    Other: 'OTH',
  };
  const prefix = prefixes[userType] || 'USR';
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 7);
  return `${prefix}${timestamp}${randomPart}`.toUpperCase();
};

// @route   POST /api/auth/register
// @desc    Register a user
// @access  Public
router.post('/register', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database connection is down.' });
  }

  try {
    const {
      userType,
      name,
      email,
      contact,
      password,
      organizationType,
      organizationSize,
      professionalRole,
      industryExpertise,
      investmentRange,
      investmentTimeline,
      industryFocus,
      fundingStage,
      productCategory,
      fundingRangeNeeded,
      incubationStatus
    } = req.body;

    if (!email || !name || !password || !userType || !contact) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const uniqueId = generateUniqueId(userType);

    const userData = {
      userType,
      name,
      email,
      contact,
      password: hashedPassword,
      uniqueId,
    };

    switch (userType) {
      case 'Organization':
        userData.organizationType = organizationType;
        userData.organizationSize = organizationSize;
        break;
      case 'Mentor':
        userData.professionalRole = professionalRole;
        userData.industryExpertise = industryExpertise;
        break;
      case 'Investor':
      case 'Knowledge Investor':
      case 'Finance Investor':
        userData.investmentRange = investmentRange;
        userData.investmentTimeline = investmentTimeline;
        userData.industryFocus = industryFocus;
        break;
      case 'Founder':
        userData.fundingStage = fundingStage;
        userData.productCategory = productCategory;
        userData.fundingRangeNeeded = fundingRangeNeeded;
        userData.incubationStatus = incubationStatus;
        break;
    }

    const user = await User.create(userData);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
      uniqueId: user.uniqueId,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database connection is down.' });
  }

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
      uniqueId: user.uniqueId,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
});
