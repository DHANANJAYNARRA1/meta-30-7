import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

const generateUniqueId = (userType) => {
  const prefixes = {
    Founder: 'FND',
    Admin: 'ADM',
    SuperAdmin: 'SUP',
    Doctor: 'DOC',
    Patient: 'PAT',
    User: 'USR',
  };
  const prefix = prefixes[userType] || 'USR';
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${Date.now()}${randomNum}`;
};

const createSuperAdmin = async () => {
  try {
    await connectDB();

    const existingSuperAdmin = await User.findOne({ userType: 'SuperAdmin' });
    if (existingSuperAdmin) {
      console.log('⚠️ SuperAdmin already exists.');
      process.exit();
    }

    const hashedPassword = await bcrypt.hash(process.env.SUPERADMIN_PASSWORD, 10);

    const superAdmin = await User.create({
      name: 'Super Admin',
      email: process.env.SUPERADMIN_EMAIL,
      password: hashedPassword,
      userType: 'SuperAdmin',
      contact: '1234567890', // ✅ Add dummy or real contact
      uniqueId: generateUniqueId('SuperAdmin'),
    });

    console.log('✅ SuperAdmin created successfully:', superAdmin.email);
    process.exit();
  } catch (error) {
    console.error('❌ Error connecting or creating Super Admin:', error);
    process.exit(1);
  }
};

createSuperAdmin();
