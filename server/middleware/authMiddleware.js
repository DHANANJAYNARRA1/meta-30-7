
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      console.log('Token received:', token ? 'Present' : 'Missing');
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Token decoded successfully, user ID:', decoded.id);
      
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        console.error('User not found for decoded ID:', decoded.id);
        return res.status(401).json({ message: 'User not found' });
      }
      
      console.log('User authenticated:', { id: req.user._id, name: req.user.name, userType: req.user.userType });
      next();
    } catch (error) {
      console.error('Auth middleware error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    console.log('No authorization header found');
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

export const superAdmin = (req, res, next) => {
  if (req.user && req.user.userType === 'SuperAdmin') {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as a Super Admin' });
  }
};

export const admin = (req, res, next) => {
  if (req.user && (req.user.userType === 'Admin' || req.user.userType === 'SuperAdmin')) {
    next();
  } else {
    res.status(401).json({ message: 'Not authorized as an Admin' });
  }
};
