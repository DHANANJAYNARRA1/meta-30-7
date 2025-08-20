import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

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
  createdAt: { type: Date, default: Date.now },
  profileImage: { type: String, default: '' },
  lastActive: { type: Date, default: Date.now },
  status: { type: String, enum: ['Pending', 'Verified', 'Rejected'], default: 'Pending' },
  
  // Admin specific fields
  permissions: { type: [String], default: [] },
  
  // Organization specific fields
  organizationType: { type: String },
  organizationSize: { type: String },
  
  // Mentor specific fields
  professionalRole: { type: String },
  industryExpertise: { type: String },
  
  // Investor specific fields
  investmentRange: { type: String },
  investmentTimeline: { type: String },
  industryFocus: { type: String },
  
  // Founder specific fields
  fundingStage: { type: String },
  productCategory: { type: String },
  fundingRangeNeeded: { type: String },
  incubationStatus: { type: String },
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate JWT token
userSchema.methods.generateToken = function() {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });
};

const User = mongoose.model('User', userSchema);
export default User;
