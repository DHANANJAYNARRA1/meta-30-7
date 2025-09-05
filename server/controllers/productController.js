// Simple async handler replacement
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
import Product from '../models/Product.js';
import User from '../models/User.js';
import { createNotificationHelper } from './notificationController.js';

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const { category, search, limit = 10, page = 1, populate } = req.query;
  const skip = (page - 1) * limit;
  
  // Build query
  const query = { isActive: true };
  
  if (category) {
    query.category = category;
  }
  
  if (search) {
    query.$text = { $search: search };
  }
  
  // Build populate options
  let productQuery = Product.find(query)
    .populate('addedBy', 'name email userType categories interests industryFocus fundingStage profileImage');
  
  // Add likedBy population if requested
  if (populate && populate.includes('likedBy')) {
    productQuery = productQuery.populate('likedBy', 'name email userType');
  }
  
  // Execute query with pagination
  const products = await productQuery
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
  const product = await Product.findById(req.params.id)
    .populate('addedBy', 'name email userType categories interests industryFocus fundingStage profileImage');
  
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
    .populate('addedBy', 'name email userType')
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
  const { name, category, description, imageUrl, logoUrl, features, price, pitchDeckUrl, pitchDeck } = req.body;
  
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
    logoUrl: logoUrl || '',
    features: features || [],
    price: price || 'Contact for pricing',
    pitchDeckUrl: pitchDeckUrl || '',
    pitchDeck: pitchDeck || {},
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
        imageUrl: product.imageUrl,
        logoUrl: product.logoUrl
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

// @desc    Get products created by current user
// @route   GET /api/products/mine
// @access  Private
const getMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({
    addedBy: req.user._id,
    isActive: true
  })
  .sort({ createdAt: -1 });

  res.json({ products });
});

// @desc    Browse products with enhanced filtering
// @route   GET /api/products/browse
// @access  Private
const browseProducts = asyncHandler(async (req, res) => {
  const { category, roundType, search, limit = 20, page = 1 } = req.query;
  const skip = (page - 1) * limit;
  
  // Build query
  const query = { isActive: true };
  
  if (category) {
    query.category = category;
  }
  
  if (roundType) {
    query['pitchDeck.roundType'] = roundType;
  }
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { 'pitchDeck.startupName': { $regex: search, $options: 'i' } }
    ];
  }
  
  // Execute query with population
  const products = await Product.find(query)
    .populate('addedBy', 'name email userType categories interests industryFocus fundingStage profileImage')
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip(skip);
  
  res.json(products);
});

// @desc    Like/Unlike a product
// @route   POST /api/products/:id/like
// @access  Private
const likeProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('addedBy', 'name email userType');
  const user = await User.findById(req.user._id);
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  
  const isLiked = product.likedBy.includes(req.user._id);
  
  if (isLiked) {
    // Unlike the product
    product.likedBy = product.likedBy.filter(id => id.toString() !== req.user._id.toString());
    product.likeCount = Math.max(0, product.likeCount - 1);
    user.likedProducts = user.likedProducts.filter(id => id.toString() !== product._id.toString());
  } else {
    // Like the product
    product.likedBy.push(req.user._id);
    product.likeCount += 1;
    user.likedProducts.push(product._id);
    
    // Create notification for product owner
    if (product.addedBy && product.addedBy._id.toString() !== req.user._id.toString()) {
      await createNotificationHelper({
        recipientId: product.addedBy._id.toString(),
        senderId: req.user._id.toString(),
        type: 'like',
        message: `${req.user.name} liked your product "${product.name}"`,
        productId: product._id.toString(),
        metadata: {
          userType: req.user.userType,
          productCategory: product.category
        }
      });
    }
  }
  
  await product.save();
  await user.save();
  
  res.json({
    message: isLiked ? 'Product unliked' : 'Product liked',
    likeCount: product.likeCount,
    isLiked: !isLiked
  });
});

// @desc    Track product view
// @route   POST /api/products/:id/view
// @access  Private
const trackView = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('addedBy', 'name email userType');
  
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  
  product.viewCount += 1;
  await product.save();
  
  // Create notification for product owner (only if not viewing own product)
  if (product.addedBy && product.addedBy._id.toString() !== req.user._id.toString()) {
    await createNotificationHelper({
      recipientId: product.addedBy._id.toString(),
      senderId: req.user._id.toString(),
      type: 'view',
      message: `${req.user.name} viewed your product "${product.name}"`,
      productId: product._id.toString(),
      metadata: {
        userType: req.user.userType,
        productCategory: product.category
      }
    });
  }
  
  res.json({ message: 'View tracked', viewCount: product.viewCount });
});

export {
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
};