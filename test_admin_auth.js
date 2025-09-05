import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './server/models/User.js';

// Test admin authentication
const testAdminAuth = async () => {
  try {
    console.log('🔍 Testing Admin Authentication...');

    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/metavertex');
    console.log('✅ Connected to database');

    // Find all admin users
    const admins = await User.find({ userType: 'Admin' });
    console.log(`Found ${admins.length} admin users:`);

    for (const admin of admins) {
      console.log(`- ${admin.email} (ID: ${admin.uniqueId})`);
    }

    if (admins.length === 0) {
      console.log('❌ No admin users found. Please create an admin first.');
      return;
    }

    // Test password validation for each admin
    console.log('\n🔐 Testing password validation...');

    for (const admin of admins) {
      // Test with a known password pattern (you would replace this with actual test passwords)
      const testPasswords = ['Admin123!', 'admin123', 'password123', 'test123'];

      for (const testPassword of testPasswords) {
        try {
          const isValid = await admin.matchPassword(testPassword);
          if (isValid) {
            console.log(`✅ Password match found for ${admin.email}: "${testPassword}"`);
            break;
          }
        } catch (error) {
          console.log(`❌ Error testing password for ${admin.email}: ${error.message}`);
        }
      }
    }

    // Test admin login simulation
    console.log('\n🚪 Testing admin login simulation...');

    const testAdmin = admins[0]; // Test with first admin
    const testPassword = 'Admin123!'; // Common default password

    console.log(`Testing login for: ${testAdmin.email}`);

    // Simulate the login process
    const user = await User.findOne({ email: testAdmin.email, userType: 'Admin' });
    if (!user) {
      console.log('❌ Admin user not found');
      return;
    }

    const isMatch = await user.matchPassword(testPassword);
    if (isMatch) {
      console.log('✅ Admin login simulation successful');
      console.log('User details:', {
        id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        uniqueId: user.uniqueId
      });
    } else {
      console.log('❌ Admin login simulation failed - password mismatch');
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('📪 Disconnected from database');
  }
};

// Run the test
testAdminAuth();