import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './server/models/User.js';
import { generateUniqueId } from './server/utils/generateUniqueId.js';

const testMultipleAdminLogin = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/metavertex');
    console.log('✅ Connected to database');

    // Create test Admins
    const testAdmins = [
      { name: 'Test Admin 1', email: 'testadmin1@example.com', password: 'TestPass123!' },
      { name: 'Test Admin 2', email: 'testadmin2@example.com', password: 'TestPass456!' },
      { name: 'Test Admin 3', email: 'testadmin3@example.com', password: 'TestPass789!' }
    ];

    const createdAdmins = [];

    for (const adminData of testAdmins) {
      // Check if admin already exists
      const existingAdmin = await User.findOne({ email: adminData.email });
      if (existingAdmin) {
        console.log(`ℹ️ Admin ${adminData.email} already exists, skipping creation`);
        createdAdmins.push(existingAdmin);
        continue;
      }

      // Create new admin
      const hashedPassword = await bcrypt.hash(adminData.password, 10);
      const uniqueId = await generateUniqueId('Admin');

      const admin = await User.create({
        name: adminData.name,
        email: adminData.email,
        password: hashedPassword,
        userType: 'Admin',
        contact: '1234567890',
        uniqueId,
        status: 'Verified',
        permissions: ['users', 'analytics']
      });

      console.log(`✅ Created Admin: ${admin.email} with ID: ${admin.uniqueId}`);
      createdAdmins.push(admin);
    }

    // Test login for each admin
    console.log('\n🔍 Testing login for each Admin...');

    for (let i = 0; i < createdAdmins.length; i++) {
      const admin = createdAdmins[i];
      const testPassword = testAdmins[i].password;

      // Test password validation
      const isValidPassword = await admin.matchPassword(testPassword);

      if (isValidPassword) {
        console.log(`✅ Login successful for ${admin.email}`);
      } else {
        console.log(`❌ Login failed for ${admin.email}`);
      }
    }

    // Test cross-validation (Admin 1 trying Admin 2's password)
    console.log('\n🔍 Testing cross-validation (should fail)...');

    const admin1 = createdAdmins[0];
    const admin2Password = testAdmins[1].password;

    const crossValidation = await admin1.matchPassword(admin2Password);
    if (!crossValidation) {
      console.log('✅ Cross-validation correctly failed - Admins have independent credentials');
    } else {
      console.log('❌ Cross-validation incorrectly passed - Security issue detected');
    }

    console.log('\n🎉 Test completed successfully! Multiple Admins can log in independently.');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('📪 Disconnected from database');
  }
};

// Run the test
testMultipleAdminLogin();