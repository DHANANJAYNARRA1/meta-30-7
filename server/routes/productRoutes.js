import express from 'express';
import { protect, admin } from '../middleware/authMiddleware.js';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductCategories,
  getMyProducts,
  browseProducts,
  likeProduct,
  trackView
} from '../controllers/productController.js';

const router = express.Router();

// @desc    Get all products
// @route   GET /api/products
// @access  Public
router.get('/', getProducts);

// @desc    Get product categories
// @route   GET /api/products/categories
// @access  Public
router.get('/categories', getProductCategories);

// @desc    Get products created by current user
// @route   GET /api/products/mine
// @access  Private
router.get('/mine', protect, getMyProducts);

// @desc    Browse products with enhanced filtering
// @route   GET /api/products/browse
// @access  Private
router.get('/browse', protect, browseProducts);

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', getProductById);

// @desc    Like/Unlike a product
// @route   POST /api/products/:id/like
// @access  Private
router.post('/:id/like', protect, likeProduct);

// @desc    Track product view
// @route   POST /api/products/:id/view
// @access  Private
router.post('/:id/view', protect, trackView);

// @desc    Create a product
// @route   POST /api/products
// @access  Private
router.post('/', protect, createProduct);

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, updateProduct);

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, deleteProduct);

export default router;