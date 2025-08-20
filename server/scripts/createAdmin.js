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

const createAdmin = async () => {
  try {
    await connectDB();

    // Check if admin already exists with this email
    const adminEmail = 'admin@metavertex.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log('⚠️ Admin with this email already exists.');
      process.exit();
    }

    const hashedPassword = await bcrypt.hash('Admin123!', 10);

    const admin = await User.create({
      name: 'Admin User',
      email: adminEmail,
      password: hashedPassword,
      userType: 'Admin',
      contact: '1234567890',
      uniqueId: generateUniqueId('Admin'),
      status: 'Verified',
      permissions: ['products', 'users', 'analytics', 'requests']
    });

    console.log('✅ Admin created successfully:', {
      name: admin.name,
      email: admin.email,
      userType: admin.userType,
      uniqueId: admin.uniqueId
    });

    process.exit();
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();