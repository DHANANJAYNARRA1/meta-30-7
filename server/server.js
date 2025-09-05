import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import http from 'http';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import userActivityRoutes from './routes/userActivityRoutes.js';
import productInterestRoutes from './routes/productInterestRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import productRoutes from './routes/productRoutes.js';
import formRoutes from './routes/formRoutes.js';
import externalRoutes from './routes/externalRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import queryRoutes from './routes/queryRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import zoomRoutes from './routes/zoomRoutes.js';

import initializeWebSocketServer from './services/websocketService.js';
import User from './models/User.js';
import bcrypt from 'bcryptjs';
import { generateUniqueId } from './utils/generateUniqueId.js';

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error('❌ FATAL ERROR: JWT_SECRET is not defined in your .env file.');
  process.exit(1);
}

const startServer = async () => {
  try {
    console.log('Attempting to connect to MongoDB...');
    await connectDB();
    console.log('✅ MongoDB connected successfully');

    // Ensure a SuperAdmin exists so admin login works
    try {
      const existingSuperAdmin = await User.findOne({ userType: 'SuperAdmin' });
      if (!existingSuperAdmin) {
        const email = process.env.SUPERADMIN_EMAIL || 'superadmin@metavertex.com';
        const plain = process.env.SUPERADMIN_PASSWORD || 'SuperAdmin123!';
        const hashed = await bcrypt.hash(plain, 10);
        const uniqueId = await generateUniqueId('SuperAdmin');
        await User.create({
          name: 'Super Admin',
          email,
          password: hashed,
          userType: 'SuperAdmin',
          contact: '0000000000',
          uniqueId,
          status: 'Verified'
        });
        console.log(`✅ Seeded SuperAdmin: ${email}`);
      } else {
        console.log(`ℹ️ SuperAdmin exists: ${existingSuperAdmin.email}`);
      }
    } catch (seedErr) {
      console.error('SuperAdmin seed check failed:', seedErr.message);
    }

    // Ensure an Admin user exists with known credentials
    try {
      const adminEmail = 'admin@metavertex.com';
      const adminPassword = 'Admin123!';
      let existingAdmin = await User.findOne({ email: adminEmail, userType: 'Admin' });

      if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        const uniqueId = await generateUniqueId('Admin');

        existingAdmin = await User.create({
          name: 'System Admin',
          email: adminEmail,
          password: hashedPassword,
          userType: 'Admin',
          contact: '1234567890',
          uniqueId,
          status: 'Verified',
          permissions: ['products', 'users', 'analytics', 'requests']
        });
        console.log(`✅ Seeded Admin user: ${adminEmail} with password: ${adminPassword}`);
      } else {
        console.log(`ℹ️ Admin user already exists: ${existingAdmin.email}`);
      }
    } catch (adminSeedErr) {
      console.error('Admin seed check failed:', adminSeedErr.message);
    }

    const app = express();

    // ✅ Middleware
    app.use(cors({
      origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5001'], // Allow all relevant ports
      credentials: true,
    }));
    
    // Request logging middleware
    app.use((req, res, next) => {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
      console.log('Request headers:', req.headers);
      
      // For debugging request body (except file uploads)
      if (req.method !== 'GET' && !req.url.includes('/update-profile-image') && !req.url.includes('/create-admin')) {
        console.log('Request body:', req.body);
      } else if (req.url.includes('/create-admin') || req.url.includes('/update-profile-image')) {
        console.log('File upload request detected - body logging skipped');
      }
      
      // Capture and log response
      const originalSend = res.send;
      res.send = function(body) {
        // Log response status
        console.log(`[${new Date().toISOString()}] Response ${res.statusCode} for ${req.method} ${req.url}`);
        
        // Only log response body for non-binary responses and if not too large
        if (typeof body === 'string' && body.length < 1000 && !req.url.includes('/uploads/')) {
          try {
            // Try to parse as JSON for better logging
            const parsed = JSON.parse(body);
            console.log('Response body:', parsed);
          } catch (e) {
            // If not JSON, log as is (truncated)
            console.log(`Response body: ${body.substring(0, 200)}${body.length > 200 ? '...' : ''}`);
          }
        } else {
          console.log('Response body: [binary or large data - not logged]');
        }
        
        return originalSend.call(this, body);
      };
      
      next();
    });
    
    // Parse JSON with enhanced error handling
    app.use(express.json({
      verify: (req, res, buf, encoding) => {
        try {
          JSON.parse(buf);
        } catch (e) {
          console.error('Invalid JSON in request body:', e.message);
          res.status(400).json({ message: 'Invalid JSON in request body', error: e.message });
          throw new Error('Invalid JSON');
        }
      },
      limit: '10mb' // Increase JSON payload size limit
    }));
    app.use(express.urlencoded({ extended: true }));

    // ✅ CORS Headers (additional configuration for flexibility)
    app.use((req, res, next) => {
      const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5001'];
      const origin = req.headers.origin;
      
      if (origin && allowedOrigins.includes(origin)) {
        res.header('Access-Control-Allow-Origin', origin);
      }
      
      res.header(
        'Access-Control-Allow-Headers',
        'Origin, X-Requested-With, Content-Type, Accept, Authorization'
      );
      if (req.method === 'OPTIONS') {
        res.header('Access-Control-Allow-Methods', 'PUT, POST, PATCH, DELETE, GET');
        return res.status(200).json({});
      }
      next();
    });


    // Create uploads directory if it doesn't exist
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const uploadsDir = path.join(__dirname, 'uploads');
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log('✅ Uploads directory created');
    }
    
    // Serve static files from uploads directory
    app.use('/uploads', express.static(uploadsDir));
    
    // ✅ API Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/messages', messageRoutes);
    app.use('/api/activity', userActivityRoutes);
    app.use('/api/product-interest', productInterestRoutes);
    app.use('/api', dashboardRoutes);
    
    // New API Routes
    app.use('/api/products', productRoutes);
    app.use('/api/forms', formRoutes);
    app.use('/api/external', externalRoutes);
    app.use('/api/media', mediaRoutes);
    app.use('/api/content', contentRoutes);
    app.use('/api/analytics', analyticsRoutes);
    app.use('/api/tasks', taskRoutes);
    app.use('/api/queries', queryRoutes);
    app.use('/api/notifications', notificationRoutes);
    app.use('/api/zoom', zoomRoutes);
    
    // Import meeting-related routes
    const meetingRoutes = (await import('./routes/meetingRoutes.js')).default;
    const inviteRoutes = (await import('./routes/inviteRoutes.js')).default;
    const publicInviteRoutes = (await import('./routes/publicInviteRoutes.js')).default;
    
    app.use('/api/meetings', meetingRoutes);
    app.use('/api/invites', inviteRoutes);
    app.use('/api/public', publicInviteRoutes);


    // ✅ Serve frontend if exists
    const rootDir = path.resolve(__dirname, '..');

    app.use(express.static(rootDir));
    app.get('*', (req, res) => {
      // Check if the request is for an API route
      if (req.path.startsWith('/api/')) {
        // Return JSON for API routes that weren't matched by previous handlers
        return res.status(404).json({ error: 'API endpoint not found' });
      }
      // For non-API routes, serve the frontend
      res.sendFile(path.join(rootDir, 'index.html'));
    });

    // ✅ Create HTTP server
    const server = http.createServer(app);
    
    // ✅ Initialize WebSocket server
    const websocketServer = initializeWebSocketServer(server);
    
    // Make WebSocket server available to routes and controllers
    app.set('websocketServer', websocketServer);
    app.set('io', websocketServer);

    // Make io globally available for controllers
    global.io = websocketServer.io;
    
    // Export WebSocket instance for use in controllers
    global.getWebSocketInstance = () => websocketServer;
    
    // ✅ Start Server
    const PORT = process.env.PORT || 5001;
    server.listen(PORT, () => {
      console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} on port ${PORT}`);
      console.log(`🔌 WebSocket server initialized`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Export WebSocket instance getter for use in controllers
export const getWebSocketInstance = () => global.getWebSocketInstance ? global.getWebSocketInstance() : null;
