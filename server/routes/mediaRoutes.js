import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import {
  uploadImage,
  uploadVideo,
  uploadFile,
  uploadDocument,
  getMedia,
  getMediaById,
  updateMedia,
  deleteMedia,
  getPublicMedia
} from '../controllers/mediaController.js';

const router = express.Router();

// Setup directory paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ Uploads directory created');
}

// @route   POST /api/media/upload/image
// @desc    Upload an image
// @access  Authenticated
router.post('/upload/image', protect, upload.single('image'), uploadImage);

// @route   POST /api/media/upload/video
// @desc    Upload a video
// @access  Authenticated
router.post('/upload/video', protect, upload.single('video'), uploadVideo);

// @route   POST /api/media/upload/file
// @desc    Upload a generic file (PDF, documents, etc.)
// @access  Authenticated
router.post('/upload/file', protect, upload.single('file'), uploadFile);

// @route   GET /api/media
// @desc    Get all media or filter by type
// @access  Authenticated
router.get('/', protect, getMedia);

// @route   GET /api/media/public
// @desc    Get public media
// @access  Public
router.get('/public', getPublicMedia);

// @route   GET /api/media/:id
// @desc    Get media by ID
// @access  Private (owner or public)
router.get('/:id', protect, getMediaById);

// @route   PUT /api/media/:id
// @desc    Update media
// @access  Private (owner only)
router.put('/:id', protect, updateMedia);

// @route   DELETE /api/media/:id
// @desc    Delete a media item
// @access  Authenticated
router.delete('/:id', protect, deleteMedia);

export default router;