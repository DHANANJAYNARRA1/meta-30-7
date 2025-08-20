import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

// Token generator
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });
};

// Import the generateUniqueId utility
import { generateUniqueId } from '../utils/generateUniqueId.js';

// ✅ REGISTER USER
export const registerUser = async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database connection is down.' });
  }

  try {
    const {
      userType, name, email, contact, password,
      organizationType, organizationSize,
      professionalRole, industryExpertise,
      investmentRange, investmentTimeline, industryFocus,
      fundingStage, productCategory, fundingRangeNeeded, incubationStatus
    } = req.body;

    if (!email || !name || !password || !userType || !contact) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const uniqueId = await generateUniqueId(userType);

    const userData = {
      userType, name, email, contact,
      password: hashedPassword,
      uniqueId
    };

    // Additional fields based on user type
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
    
    // Log user registration activity
    try {
      const UserActivity = (await import('../models/UserActivity.js')).default;
      await UserActivity.create({
        user: user._id,
        activityType: 'registration',
        details: { userType: user.userType },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      });
    } catch (err) {
      console.log('Could not log registration activity:', err.message);
    }
    
    // Emit WebSocket event for real-time updates
    try {
      const websocketServer = req.app.get('websocketServer');
      if (websocketServer) {
        websocketServer.broadcast('user:registered', {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            userType: user.userType,
            status: user.status,
            createdAt: user.createdAt
          },
          timestamp: new Date().toISOString()
        }, 'userType:SuperAdmin');
      }
    } catch (wsError) {
      console.error('Error sending WebSocket notification:', wsError);
    }

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
      uniqueId: user.uniqueId,
      token: user.generateToken(),
    });
  } catch (error) {
    console.error('❌ Registration error:', error);
    return res.status(500).json({
      message: 'Server error during registration',
      error: error.message,
    });
  }
};

// ✅ LOGIN USER
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Please enter email and password' });

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // Update user's lastActive timestamp
    user.lastActive = Date.now();
    await user.save();
    
    // Log login activity
    try {
      const UserActivity = (await import('../models/UserActivity.js')).default;
      await UserActivity.create({
        user: user._id,
        activityType: 'login',
        details: { method: 'email' },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      });
    } catch (err) {
      console.log('Could not log login activity:', err.message);
    }

    return res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
      uniqueId: user.uniqueId,
      token: user.generateToken(),
      profileImage: user.profileImage || ''
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    return res.status(500).json({ message: 'Server error during login' });
  }
};

// ✅ LOGIN ADMIN
export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Please enter email and password' });

  try {
    const user = await User.findOne({ email, userType: 'Admin' });
    if (!user) return res.status(404).json({ message: 'Admin not found' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    // Update Admin's lastActive timestamp
    user.lastActive = Date.now();
    await user.save();

    // Log login activity
    try {
      const UserActivity = (await import('../models/UserActivity.js')).default;
      await UserActivity.create({
        user: user._id,
        activityType: 'login',
        details: { method: 'email', userType: 'Admin' },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      });
    } catch (err) {
      console.log('Could not log Admin login activity:', err.message);
    }

    return res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
      uniqueId: user.uniqueId,
      token: user.generateToken(),
      profileImage: user.profileImage || ''
    });
  } catch (error) {
    console.error('❌ Admin login error:', error);
    return res.status(500).json({ message: 'Server error during Admin login' });
  }
};
