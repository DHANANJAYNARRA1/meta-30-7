import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { generateUniqueId } from '../utils/generateUniqueId.js';
import { loginAdmin } from '../controllers/authController.js';

const router = express.Router();

// @route   POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, contact, userType } = req.body;

    if (userType === 'SuperAdmin') {
      return res.status(403).json({ message: 'SuperAdmin cannot be registered via API.' });
    }

    const uniqueId = await generateUniqueId(userType);

    const {
      // Organization fields
      organizationType,
      organizationSize,
      
      // Mentor fields
      professionalRole,
      industryExpertise,
      
      // Investor fields
      investmentRange,
      investmentTimeline,
      industryFocus,
      
      // Founder fields
      fundingStage,
      productCategory,
      fundingRangeNeeded,
      incubationStatus,
    } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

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
      message: 'User registered successfully',
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      message: 'Server error during registration',
      error: error.message,
    });
  }
});

// @route   POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '30d',
    });

    res.status(200).json({
      message: 'Login successful',
      token,
      name: user.name,
      userType: user.userType,
      uniqueId: user.uniqueId,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      message: 'Server error during login',
      error: error.message,
    });
  }
});

// @route   POST /api/auth/login-admin
router.post('/login-admin', loginAdmin);

export default router;
