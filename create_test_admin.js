import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './server/models/User.js';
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
    Admin: 'ADM',
  };
  const prefix = prefixes[userType] || 'USR';
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${Date.now()}${randomNum}`;
};

const createTestAdmin = async () => {
  try {
    await connectDB();

    const testEmail = 'testadmin@metavertex.com';
    const testPassword = 'testadmin123';

    // Check if test admin already exists
    const existingAdmin = await User.findOne({ email: testEmail });

    if (existingAdmin) {
      console.log('⚠️ Test admin already exists. Deleting and recreating...');
      await User.deleteOne({ email: testEmail });
    }

    const hashedPassword = await bcrypt.hash(testPassword, 10);

    const testAdmin = await User.create({
      name: 'Test Admin',
      email: testEmail,
      password: hashedPassword,
      userType: 'Admin',
      contact: '1234567890',
      uniqueId: generateUniqueId('Admin'),
      status: 'Verified',
      permissions: ['products', 'users', 'analytics', 'requests']
    });

    console.log('✅ Test admin created successfully!');
    console.log('Email:', testEmail);
    console.log('Password:', testPassword);
    console.log('UserType:', testAdmin.userType);
    console.log('UniqueId:', testAdmin.uniqueId);

    process.exit();
  } catch (error) {
    console.error('❌ Error creating test admin:', error);
    process.exit(1);
  }
};

createTestAdmin();