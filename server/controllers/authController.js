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

// Unique ID generator
const generateUniqueId = (userType) => {
  const prefixMap = {
    'Organization': 'ORG',
    'Mentor': 'MTR',
    'Investor': 'INV',
    'Knowledge Investor': 'KINV',
    'Finance Investor': 'FINV',
    'Founder': 'FND',
    'SuperAdmin': 'ADM',
  };
  const prefix = prefixMap[userType] || 'USR';
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  const timestampPart = Date.now().toString().slice(-4);
  return `${prefix}-${randomPart}${timestampPart}`;
};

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
    const uniqueId = generateUniqueId(userType);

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

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
      uniqueId: user.uniqueId,
      token: generateToken(user._id),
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

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
// Inside loginUser controller
if (user.userType !== 'SuperAdmin') {
  return res.status(403).json({ message: 'Access denied. Not a Super Admin.' });
}

    return res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
      uniqueId: user.uniqueId,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    return res.status(500).json({ message: 'Server error during login' });
  }
};
