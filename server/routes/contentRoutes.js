import express from 'express';
import { protect, admin } from '../middleware/authMiddleware.js';
import {
  getBlogs,
  getBlogByIdOrSlug,
  createBlog,
  updateBlog,
  deleteBlog,
  getBlogCategories,
  getComments,
  addComment,
  deleteComment
} from '../controllers/contentController.js';

const router = express.Router();

// @desc    Get all blogs
// @route   GET /api/content/blogs
// @access  Public
router.get('/blogs', getBlogs);

// @desc    Get blog categories
// @route   GET /api/content/blogs/categories
// @access  Public
router.get('/blogs/categories', getBlogCategories);

// @desc    Get blog by ID or slug
// @route   GET /api/content/blogs/:idOrSlug
// @access  Public
router.get('/blogs/:idOrSlug', getBlogByIdOrSlug);

// @desc    Create a blog
// @route   POST /api/content/blogs
// @access  Private/Admin
router.post('/blogs', protect, admin, createBlog);

// @desc    Update a blog
// @route   PUT /api/content/blogs/:id
// @access  Private/Admin
router.put('/blogs/:id', protect, admin, updateBlog);

// @desc    Delete a blog
// @route   DELETE /api/content/blogs/:id
// @access  Private/Admin
router.delete('/blogs/:id', protect, admin, deleteBlog);

// @desc    Get comments for a content
// @route   GET /api/content/:type/:id/comments
// @access  Public
router.get('/:type/:id/comments', getComments);

// @desc    Add a comment
// @route   POST /api/content/:type/:id/comments
// @access  Private
router.post('/:type/:id/comments', protect, addComment);

// @desc    Delete a comment
// @route   DELETE /api/content/comments/:id
// @access  Private
router.delete('/comments/:id', protect, deleteComment);

export default router;