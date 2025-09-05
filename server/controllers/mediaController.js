// Simple async handler replacement
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Media from '../models/Media.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Upload image
// @route   POST /api/media/upload/image
// @access  Private
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload an image file');
  }
  
  const { title, description, isPublic, tags } = req.body;
  
  // Create media record
  const media = await Media.create({
    userId: req.user._id,
    type: 'image',
    fileName: req.file.filename,
    filePath: req.file.path,
    mimeType: req.file.mimetype,
    size: req.file.size,
    title: title || req.file.originalname,
    description: description || '',
    isPublic: isPublic === 'true',
    tags: tags ? tags.split(',').map(tag => tag.trim()) : []
  });
  
  res.status(201).json({
    _id: media._id,
    fileName: media.fileName,
    filePath: media.filePath,
    url: `/uploads/${req.user._id}/${req.file.filename}`,
    type: media.type,
    title: media.title,
    isPublic: media.isPublic
  });
});

// @desc    Upload video
// @route   POST /api/media/upload/video
// @access  Private
const uploadVideo = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload a video file');
  }

  const { title, description, isPublic, tags } = req.body;

  // Create media record
  const media = await Media.create({
    userId: req.user._id,
    type: 'video',
    fileName: req.file.filename,
    filePath: req.file.path,
    mimeType: req.file.mimetype,
    size: req.file.size,
    title: title || req.file.originalname,
    description: description || '',
    isPublic: isPublic === 'true',
    tags: tags ? tags.split(',').map(tag => tag.trim()) : []
  });

  res.status(201).json({
    _id: media._id,
    fileName: media.fileName,
    filePath: media.filePath,
    url: `/uploads/${req.user._id}/${req.file.filename}`,
    type: media.type,
    title: media.title,
    isPublic: media.isPublic
  });
});

// @desc    Upload generic file (PDF, documents, etc.)
// @route   POST /api/media/upload/file
// @access  Private
const uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload a file');
  }

  const { title, description, isPublic, tags, metadata } = req.body;

  // Determine file type based on mime type
  let fileType = 'document';
  if (req.file.mimetype.startsWith('image/')) {
    fileType = 'image';
  } else if (req.file.mimetype.startsWith('video/')) {
    fileType = 'video';
  } else if (req.file.mimetype === 'application/pdf') {
    fileType = 'pdf';
  }

  // Create media record
  const media = await Media.create({
    userId: req.user._id,
    type: fileType,
    fileName: req.file.filename,
    filePath: req.file.path,
    mimeType: req.file.mimetype,
    size: req.file.size,
    title: title || req.file.originalname,
    description: description || '',
    isPublic: isPublic === 'true',
    tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
    metadata: metadata ? JSON.parse(metadata) : {}
  });

  res.status(201).json({
    _id: media._id,
    fileName: media.fileName,
    filePath: media.filePath,
    url: `/uploads/${req.user._id}/${req.file.filename}`,
    type: media.type,
    title: media.title,
    isPublic: media.isPublic,
    metadata: media.metadata
  });
});

// @desc    Get all media
// @route   GET /api/media
// @access  Private
const getMedia = asyncHandler(async (req, res) => {
  const { type, isPublic, tags, page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;
  
  // Build query
  const query = { userId: req.user._id };
  
  if (type) {
    query.type = type;
  }
  
  if (isPublic !== undefined) {
    query.isPublic = isPublic === 'true';
  }
  
  if (tags) {
    const tagArray = tags.split(',').map(tag => tag.trim());
    query.tags = { $in: tagArray };
  }
  
  // Execute query with pagination
  const media = await Media.find(query)
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip(skip);
  
  // Get total count for pagination
  const total = await Media.countDocuments(query);
  
  // Format response
  const formattedMedia = media.map(item => ({
    _id: item._id,
    fileName: item.fileName,
    url: `/uploads/${item.userId}/${item.fileName}`,
    type: item.type,
    title: item.title,
    description: item.description,
    isPublic: item.isPublic,
    tags: item.tags,
    createdAt: item.createdAt
  }));
  
  res.json({
    media: formattedMedia,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    }
  });
});

// @desc    Get media by ID
// @route   GET /api/media/:id
// @access  Private
const getMediaById = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  
  if (!media) {
    res.status(404);
    throw new Error('Media not found');
  }
  
  // Check ownership or admin status
  if (media.userId.toString() !== req.user._id.toString() && req.user.userType !== 'admin' && req.user.userType !== 'superadmin') {
    // Allow access to public media
    if (!media.isPublic) {
      res.status(403);
      throw new Error('Not authorized to access this media');
    }
  }
  
  res.json({
    _id: media._id,
    fileName: media.fileName,
    url: `/uploads/${media.userId}/${media.fileName}`,
    type: media.type,
    title: media.title,
    description: media.description,
    isPublic: media.isPublic,
    tags: media.tags,
    createdAt: media.createdAt,
    metadata: media.metadata
  });
});

// @desc    Update media
// @route   PUT /api/media/:id
// @access  Private
const updateMedia = asyncHandler(async (req, res) => {
  const { title, description, isPublic, tags } = req.body;
  
  const media = await Media.findById(req.params.id);
  
  if (!media) {
    res.status(404);
    throw new Error('Media not found');
  }
  
  // Check ownership
  if (media.userId.toString() !== req.user._id.toString() && req.user.userType !== 'admin' && req.user.userType !== 'superadmin') {
    res.status(403);
    throw new Error('Not authorized to update this media');
  }
  
  // Update fields
  media.title = title || media.title;
  media.description = description || media.description;
  
  if (isPublic !== undefined) {
    media.isPublic = isPublic === 'true';
  }
  
  if (tags) {
    media.tags = tags.split(',').map(tag => tag.trim());
  }
  
  const updatedMedia = await media.save();
  
  res.json({
    _id: updatedMedia._id,
    fileName: updatedMedia.fileName,
    url: `/uploads/${updatedMedia.userId}/${updatedMedia.fileName}`,
    type: updatedMedia.type,
    title: updatedMedia.title,
    description: updatedMedia.description,
    isPublic: updatedMedia.isPublic,
    tags: updatedMedia.tags,
    createdAt: updatedMedia.createdAt,
    updatedAt: updatedMedia.updatedAt
  });
});

// @desc    Delete media
// @route   DELETE /api/media/:id
// @access  Private
const deleteMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  
  if (!media) {
    res.status(404);
    throw new Error('Media not found');
  }
  
  // Check ownership or admin status
  if (media.userId.toString() !== req.user._id.toString() && req.user.userType !== 'admin' && req.user.userType !== 'superadmin') {
    res.status(403);
    throw new Error('Not authorized to delete this media');
  }
  
  // Delete file from filesystem
  try {
    fs.unlinkSync(media.filePath);
  } catch (error) {
    console.error('Error deleting file:', error);
    // Continue even if file deletion fails
  }
  
  // Delete from database
  await Media.deleteOne({ _id: media._id });
  
  res.json({ message: 'Media deleted successfully' });
});

// @desc    Get public media
// @route   GET /api/media/public
// @access  Public
const getPublicMedia = asyncHandler(async (req, res) => {
  const { type, tags, page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;
  
  // Build query
  const query = { isPublic: true };
  
  if (type) {
    query.type = type;
  }
  
  if (tags) {
    const tagArray = tags.split(',').map(tag => tag.trim());
    query.tags = { $in: tagArray };
  }
  
  // Execute query with pagination
  const media = await Media.find(query)
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip(skip);
  
  // Get total count for pagination
  const total = await Media.countDocuments(query);
  
  // Format response
  const formattedMedia = media.map(item => ({
    _id: item._id,
    url: `/uploads/${item.userId}/${item.fileName}`,
    type: item.type,
    title: item.title,
    description: item.description,
    tags: item.tags,
    createdAt: item.createdAt
  }));
  
  res.json({
    media: formattedMedia,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    }
  });
});

// @desc    Upload document for pitch deck
// @route   POST /api/media/upload/document
// @access  Private
const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please upload a document file');
  }

  const { title, description, isPublic, tags, fieldName } = req.body;

  // Create media record
  const media = await Media.create({
    userId: req.user._id,
    type: 'document',
    fileName: req.file.filename,
    filePath: req.file.path,
    mimeType: req.file.mimetype,
    size: req.file.size,
    title: title || req.file.originalname,
    description: description || '',
    isPublic: isPublic === 'true',
    tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
    metadata: { fieldName: fieldName || 'document' }
  });

  res.status(201).json({
    _id: media._id,
    fileName: media.fileName,
    filePath: media.filePath,
    url: `/uploads/${req.user._id}/${req.file.filename}`,
    documentUrl: `/uploads/${req.user._id}/${req.file.filename}`,
    type: media.type,
    title: media.title,
    isPublic: media.isPublic,
    metadata: media.metadata
  });
});

export {
  uploadImage,
  uploadVideo,
  uploadFile,
  uploadDocument,
  getMedia,
  getMediaById,
  updateMedia,
  deleteMedia,
  getPublicMedia
};