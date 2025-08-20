import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const { category, search, limit = 10, page = 1 } = req.query;
  const skip = (page - 1) * limit;
  
  // Build query
  const query = { isActive: true };
  
  if (category) {
    query.category = category;
  }
  
  if (search) {
    query.$text = { $search: search };
  }
  
  // Execute query with pagination
  const products = await Product.find(query)
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip(skip);
  
  // Get total count for pagination
  const total = await Product.countDocuments(query);
  
  res.json({
    products,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    }
  });
});

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  
  if (product) {
    // Increment view count
    product.viewCount += 1;
    await product.save();
    
    // Get related products in the same category
    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true
    })
    .limit(4);
    
    res.json({ product, relatedProducts });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private
const createProduct = asyncHandler(async (req, res) => {
  const { name, category, description, imageUrl, features, price } = req.body;
  
  // Validate required fields
  if (!name || !category || !description) {
    res.status(400);
    throw new Error('Please provide name, category, and description');
  }
  
  // Create product
  const product = await Product.create({
    name,
    category,
    description,
    imageUrl: imageUrl || '',
    features: features || [],
    price: price || 'Contact for pricing',
    isActive: true,
    addedBy: req.user._id
  });
  
  // Notify connected clients via WebSocket if available
  const websocketServer = req.app.get('websocketServer');
  if (websocketServer) {
    websocketServer.broadcast('product_update', {
      action: 'created',
      product: {
        _id: product._id,
        name: product.name,
        category: product.category,
        imageUrl: product.imageUrl
      }
    });
  }
  
  res.status(201).json(product);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  
  if (product) {
    // Update fields
    product.name = req.body.name || product.name;
    product.category = req.body.category || product.category;
    product.description = req.body.description || product.description;
    product.imageUrl = req.body.imageUrl || product.imageUrl;
    product.detailImageUrl = req.body.detailImageUrl || product.detailImageUrl;
    product.features = req.body.features || product.features;
    product.price = req.body.price || product.price;
    product.isActive = req.body.isActive !== undefined ? req.body.isActive : product.isActive;
    
    // Save updated product
    const updatedProduct = await product.save();
    
    // Notify connected clients via WebSocket if available
    const websocketServer = req.app.get('websocketServer');
    if (websocketServer) {
      websocketServer.broadcast('product_update', {
        action: 'updated',
        product: {
          _id: updatedProduct._id,
          name: updatedProduct.name,
          category: updatedProduct.category,
          isActive: updatedProduct.isActive
        }
      });
    }
    
    res.json(updatedProduct);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  
  if (product) {
    await Product.deleteOne({ _id: product._id });
    
    // Notify connected clients via WebSocket if available
    const websocketServer = req.app.get('websocketServer');
    if (websocketServer) {
      websocketServer.broadcast('product_update', {
        action: 'deleted',
        productId: product._id
      });
    }
    
    res.json({ message: 'Product removed' });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Get product categories
// @route   GET /api/products/categories
// @access  Public
const getProductCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct('category', { isActive: true });
  res.json(categories);
});

export {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductCategories
};