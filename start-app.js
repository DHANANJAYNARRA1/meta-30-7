#!/usr/bin/env node

import { execSync, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file
dotenv.config();

console.log('🚀 MetaVertex Platform Startup Script');
console.log('=====================================\n');

// Check if .env file exists
if (!fs.existsSync('.env')) {
  console.error('❌ .env file not found!');
  console.log('Please create a .env file with the following variables:');
  console.log('MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database');
  console.log('JWT_SECRET=your-secure-jwt-secret-here');
  console.log('NODE_ENV=development');
  console.log('PORT=5001');
  process.exit(1);
}

// Check environment variables
console.log('🔍 Checking environment variables...');
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error(`❌ Missing required environment variables: ${missingVars.join(', ')}`);
  console.log('Please check your .env file.');
  console.log('\n📄 Current .env file contents:');
  try {
    const envContent = fs.readFileSync('.env', 'utf8');
    console.log(envContent);
  } catch (error) {
    console.error('Could not read .env file:', error.message);
  }
  process.exit(1);
}

console.log('✅ Environment variables are set');
console.log(`📍 MongoDB URI: ${process.env.MONGO_URI ? 'Set (hidden for security)' : 'Not set'}`);
console.log(`🔐 JWT Secret: ${process.env.JWT_SECRET ? 'Set (hidden for security)' : 'Not set'}`);

// Test MongoDB connection
console.log('\n🔍 Testing MongoDB connection...');
try {
  const mongoose = await import('mongoose');
  const mongoUri = process.env.MONGO_URI;

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log('✅ MongoDB connection successful');
  await mongoose.disconnect();
} catch (error) {
  console.error('❌ MongoDB connection failed:', error.message);
  console.log('\n🔧 Troubleshooting tips:');
  console.log('1. Check if your IP is whitelisted in MongoDB Atlas');
  console.log('2. Verify your MongoDB username and password');
  console.log('3. Ensure your network allows connections to MongoDB Atlas');
  console.log('4. Try using a local MongoDB instance');

  const useLocalMongo = process.argv.includes('--use-local-mongo');
  if (useLocalMongo) {
    console.log('\n🔄 Switching to local MongoDB...');
    process.env.MONGO_URI = 'mongodb://localhost:27017/metavertex';
  } else {
    console.log('\n💡 Tip: Run with --use-local-mongo to use local MongoDB');
    process.exit(1);
  }
}

// Check if server dependencies are installed
console.log('\n🔍 Checking server dependencies...');
const serverPackagePath = path.join(__dirname, 'server', 'package.json');
if (fs.existsSync(serverPackagePath)) {
  try {
    execSync('cd server && npm list --depth=0', { stdio: 'pipe' });
    console.log('✅ Server dependencies are installed');
  } catch (error) {
    console.log('📦 Installing server dependencies...');
    try {
      execSync('cd server && npm install', { stdio: 'inherit' });
      console.log('✅ Server dependencies installed');
    } catch (installError) {
      console.error('❌ Failed to install server dependencies:', installError.message);
      process.exit(1);
    }
  }
}

// Check if client dependencies are installed
console.log('\n🔍 Checking client dependencies...');
try {
  execSync('npm list --depth=0', { stdio: 'pipe' });
  console.log('✅ Client dependencies are installed');
} catch (error) {
  console.log('📦 Installing client dependencies...');
  try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ Client dependencies installed');
  } catch (installError) {
    console.error('❌ Failed to install client dependencies:', installError.message);
    process.exit(1);
  }
}

// Start the application
console.log('\n🚀 Starting MetaVertex Platform...');
console.log('=====================================');

const isDev = process.env.NODE_ENV !== 'production';
const useConcurrent = process.argv.includes('--concurrent') || isDev;

if (useConcurrent) {
  console.log('🔄 Starting server and client concurrently...');

  const concurrently = spawn('npx', ['concurrently', '"npm run dev:server"', '"npm run dev:client"'], {
    stdio: 'inherit',
    shell: true
  });

  concurrently.on('close', (code) => {
    console.log(`\n📊 Application exited with code ${code}`);
  });

  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    concurrently.kill('SIGINT');
  });
} else {
  console.log('🔄 Starting server only...');
  const serverProcess = spawn('npm', ['run', 'dev:server'], {
    stdio: 'inherit',
    shell: true
  });

  serverProcess.on('close', (code) => {
    console.log(`\n📊 Server exited with code ${code}`);
  });
}