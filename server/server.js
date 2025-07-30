import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error('❌ FATAL ERROR: JWT_SECRET is not defined in your .env file.');
  process.exit(1);
}

const startServer = async () => {
  try {
    await connectDB();
    console.log('✅ MongoDB connected successfully');

    const app = express();

    // ✅ Middleware
    app.use(cors());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // ✅ CORS Headers (optional fallback)
    app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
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

    app.use(cors({
  origin: 'http://localhost:5173', // frontend port
  credentials: true,
}));

    // ✅ API Routes
    app.use('/api/auth', authRoutes);
    // app.use('/api/users', userRoutes);     // ← Uncomment if needed
    // app.use('/api/messages', messageRoutes);

    // ✅ Serve frontend if exists
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const rootDir = path.resolve(__dirname, '..');

    app.use(express.static(rootDir));
    app.get('*', (req, res) => {
      res.sendFile(path.join(rootDir, 'index.html'));
    });

    // ✅ Start Server
    const PORT = process.env.PORT || 5001;
    app.listen(PORT, () => {
      console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
