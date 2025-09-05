# 🚀 MetaVertex Platform - Server Setup Guide

## Current Issues & Solutions

### Issue 1: MongoDB Connection Failed
**Error:** `FATAL DB CONNECTION ERROR: querySrv ECONNREFUSED _mongodb._tcp.cluster0.rnhzc.mongodb.net`

**Solutions:**

#### Option A: Fix MongoDB Atlas Connection
1. **Check IP Whitelisting:**
   - Go to MongoDB Atlas Dashboard
   - Navigate to Network Access
   - Add your current IP address (0.0.0.0/0 for all IPs - less secure)

2. **Verify Connection String:**
   - Ensure your `.env` file has the correct MONGO_URI
   - Format: `mongodb+srv://username:password@cluster.mongodb.net/database`

3. **Check Credentials:**
   - Verify username and password in connection string
   - Ensure database user has read/write permissions

#### Option B: Use Local MongoDB (Recommended for Development)
1. **Install MongoDB locally:**
   ```bash
   # Windows (using Chocolatey)
   choco install mongodb

   # Or download from: https://www.mongodb.com/try/download/community
   ```

2. **Start MongoDB:**
   ```bash
   mongod
   ```

3. **Update .env file:**
   ```env
   MONGO_URI=mongodb://localhost:27017/metavertex
   ```

### Issue 2: Vite Proxy Errors
**Error:** `ECONNREFUSED` on various API endpoints

**Solution:**
- This is usually caused by the backend server not running
- Follow the startup instructions below

## 🚀 Quick Start Guide

### Method 1: Automated Startup (Recommended)
```bash
# Install dependencies and start both server and client
npm run dev:reliable

# Or use the safe concurrent mode
npm run dev:safe
```

### Method 2: Manual Startup
```bash
# Terminal 1: Start the backend server
cd server
npm install
npm run dev

# Terminal 2: Start the frontend
npm install
npm run dev:client
```

### Method 3: Use the Startup Script
```bash
# This will diagnose issues and start the app
node start-app.js

# Or with local MongoDB fallback
node start-app.js --use-local-mongo
```

## 🔧 Environment Setup

### 1. Create/Edit .env file
```env
# MongoDB Configuration
MONGO_URI=mongodb+srv://lalitas:8C8a76X5c0UezvgE@cluster0.rnhzc.mongodb.net/meta-29-7?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=44f654441d28583691ba8b5aa78d6c4bf6963d80ac169a01a2935dddc4265d43c79827fe7adc15b0f177c5f44eabd906e39f6317046b4b5dee77b5619e6d34d

# Server Configuration
NODE_ENV=development
PORT=5001

# Frontend Configuration
VITE_API_BASE_URL=http://localhost:5001
REACT_APP_SOCKET_URL=http://localhost:5001

# SuperAdmin Configuration
SUPERADMIN_EMAIL=superadmin@metavertex.com
SUPERADMIN_PASSWORD=SuperAdmin123!
```

### 2. Install Dependencies
```bash
# Root directory
npm install

# Server directory
cd server
npm install
cd ..
```

## 🔍 Troubleshooting

### Check if Server is Running
```bash
# Check if port 5001 is in use
netstat -ano | findstr :5001

# Or on Linux/Mac
lsof -i :5001
```

### Test API Connectivity
```bash
# Test if API is responding
curl http://localhost:5001/api/analytics/superadmin
```

### View Server Logs
The server will show detailed logs including:
- MongoDB connection status
- WebSocket initialization
- API endpoint registrations
- Error messages with troubleshooting tips

### Common Error Solutions

#### 1. Port Already in Use
```bash
# Kill process using port 5001
# Windows
netstat -ano | findstr :5001
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5001 | xargs kill -9
```

#### 2. MongoDB Connection Timeout
- Check network connectivity
- Verify MongoDB Atlas IP whitelisting
- Try using local MongoDB instance

#### 3. Missing Dependencies
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Server dependencies
cd server
rm -rf node_modules package-lock.json
npm install
```

## 📊 Expected Output

When working correctly, you should see:
```
🚀 Server running in development on port 5001
🔌 WebSocket server initialized
✅ MongoDB connected successfully
📊 Host: cluster0.rnhzc.mongodb.net
✅ Seeded SuperAdmin: superadmin@metavertex.com
```

## 🎯 Next Steps

1. **Start the application** using one of the methods above
2. **Open your browser** to `http://localhost:5173`
3. **Login as SuperAdmin:**
   - Email: `superadmin@metavertex.com`
   - Password: `SuperAdmin123!`

## 📞 Support

If you continue to have issues:
1. Check the server logs for specific error messages
2. Verify your MongoDB Atlas configuration
3. Ensure all dependencies are installed
4. Try using the automated startup script

The startup script (`start-app.js`) includes diagnostic tools to help identify and fix common issues automatically.