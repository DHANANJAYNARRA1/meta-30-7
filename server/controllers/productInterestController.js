import ProductInterest from '../models/ProductInterest.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import initializeWebSocketServer from '../services/websocketService.js';

// @desc    Log product interest
// @route   POST /api/product-interest/log
// @access  Private
export const logProductInterest = async (req, res) => {
  try {
    const { product, category, source, details } = req.body;

    // Check if user has already liked this product
    const existingInterest = await ProductInterest.findOne({
      user: req.user._id,
      product
    });

    if (existingInterest) {
      return res.status(400).json({ message: 'You have already shown interest in this product' });
    }

    // Get product details to find owner
    const productDoc = await Product.findById(product).populate('addedBy', '_id');
    if (!productDoc) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Create product interest log
    const interest = await ProductInterest.create({
      user: req.user._id,
      product,
      category,
      source: source || 'Platform',
      details: details || {},
    });

    // Increment interest count in Product model
    await Product.findByIdAndUpdate(product, { $inc: { interestCount: 1 } });

    // Emit real-time WebSocket event for analytics update
    try {
      // Get WebSocket service instance (this would need to be properly injected in a real app)
      // For now, we'll emit the event to update analytics in real-time
      if (global.io) {
        global.io.to('userType:Admin').to('userType:SuperAdmin').emit('product:interest:update', {
          productId: product,
          action: 'liked',
          user: {
            id: req.user._id,
            name: req.user.name,
            userType: req.user.userType
          },
          category,
          source: source || 'Platform',
          timestamp: new Date().toISOString()
        });
      }
    } catch (wsError) {
      console.error('WebSocket emission error:', wsError);
      // Continue without WebSocket - don't fail the request
    }

    res.status(201).json({
      ...interest.toObject(),
      productOwnerId: productDoc.addedBy?._id
    });
  } catch (error) {
    console.error('Product interest logging error:', error);
    res.status(500).json({ message: 'Failed to log product interest' });
  }
};

// @desc    Get product interests for a specific user
// @route   GET /api/product-interest/user/:userId or GET /api/product-interest/my-interests
// @access  Private/Admin/SuperAdmin or Private (own interests)
export const getUserProductInterests = async (req, res) => {
  try {
    let userId;
    
    // If requesting own interests (my-interests route)
    if (req.route.path === '/my-interests') {
      userId = req.user._id;
    } else {
      // If requesting specific user interests (admin route)
      userId = req.params.userId;
    }

    const interests = await ProductInterest.find({ user: userId })
      .populate('product', 'name category imageUrl')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ interests });
  } catch (error) {
    console.error('Get user product interests error:', error);
    res.status(500).json({ message: 'Failed to get user product interests' });
  }
};

// @desc    Get all product interests (with filtering options)
// @route   GET /api/product-interest
// @access  Private/SuperAdmin
export const getAllProductInterests = async (req, res) => {
  try {
    const { category, product, startDate, endDate, limit = 100 } = req.query;

    // Build filter object
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (product) {
      filter.product = product;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    const interests = await ProductInterest.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate('user', 'name email userType');

    res.json(interests);
  } catch (error) {
    console.error('Get all product interests error:', error);
    res.status(500).json({ message: 'Failed to get product interest logs' });
  }
};

// @desc    Update product interest status
// @route   PUT /api/product-interest/:id
// @access  Private/Admin/SuperAdmin
export const updateProductInterestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['New', 'Contacted', 'In Progress', 'Converted', 'Declined'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const interest = await ProductInterest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!interest) {
      return res.status(404).json({ message: 'Product interest not found' });
    }

    res.json(interest);
  } catch (error) {
    console.error('Update product interest error:', error);
    res.status(500).json({ message: 'Failed to update product interest' });
  }
};

// @desc    Get product interest statistics
// @route   GET /api/product-interest/stats
// @access  Private/SuperAdmin
export const getProductInterestStats = async (req, res) => {
  try {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);

    // Get total categories
    const categories = await ProductInterest.distinct('category');
    const totalCategories = categories.length;

    // Get total users with product interests
    const totalUsers = await ProductInterest.distinct('user').length;

    // Get product interest distribution by category
    const categoryDistribution = await ProductInterest.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { category: '$_id', count: 1, _id: 0 } }
    ]);

    // Get interest trends over last 6 months (monthly)
    const monthlyTrends = await ProductInterest.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $project: { month: '$_id', count: 1, _id: 0 } }
    ]);

    // Get source distribution
    const sourceDistribution = await ProductInterest.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { source: '$_id', count: 1, _id: 0 } }
    ]);

    // Get recent product interests
    const recentInterests = await ProductInterest.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'name email');

    // Calculate engagement rate (percentage of users who have shown interest)
    const totalRegisteredUsers = await User.countDocuments({ 
      userType: { $nin: ['Admin', 'SuperAdmin'] } 
    });
    
    const engagementRate = totalRegisteredUsers > 0 
      ? Math.round((totalUsers / totalRegisteredUsers) * 100) 
      : 0;

    // Get month-over-month growth
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);
    
    const lastMonth = new Date(currentMonth);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    const twoMonthsAgo = new Date(lastMonth);
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 1);
    
    const currentMonthCount = await ProductInterest.countDocuments({
      createdAt: { $gte: currentMonth }
    });
    
    const lastMonthCount = await ProductInterest.countDocuments({
      createdAt: { $gte: lastMonth, $lt: currentMonth }
    });
    
    const twoMonthsAgoCount = await ProductInterest.countDocuments({
      createdAt: { $gte: twoMonthsAgo, $lt: lastMonth }
    });
    
    const currentGrowth = lastMonthCount > 0 
      ? ((currentMonthCount - lastMonthCount) / lastMonthCount) * 100 
      : 0;
      
    const previousGrowth = twoMonthsAgoCount > 0 
      ? ((lastMonthCount - twoMonthsAgoCount) / twoMonthsAgoCount) * 100 
      : 0;

    res.json({
      totalCategories,
      totalUsers,
      engagementRate,
      growthRate: {
        current: Math.round(currentGrowth),
        previous: Math.round(previousGrowth),
        change: Math.round(currentGrowth - previousGrowth)
      },
      categoryDistribution,
      monthlyTrends,
      sourceDistribution,
      recentInterests
    });
  } catch (error) {
    console.error('Get product interest stats error:', error);
    res.status(500).json({ 
      message: 'Failed to get product interest statistics',
      error: error.message 
    });
  }
};

// @desc    Approve product interest query
// @route   PUT /api/product-interest/:id/approve
// @access  Private/SuperAdmin
export const approveProductInterest = async (req, res) => {
  try {
    const { primaryIntent, areasOfInterest, adminApprovedText } = req.body;

    const interest = await ProductInterest.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: 'approved',
        primaryIntent,
        areasOfInterest,
        adminApprovedText,
        approvedBy: req.user._id,
        approvedAt: new Date()
      },
      { new: true }
    ).populate('user', 'name email userType');

    if (!interest) {
      return res.status(404).json({ message: 'Product interest not found' });
    }

    // Emit real-time WebSocket event
    try {
      if (global.io) {
        global.io.to('userType:Admin').to('userType:SuperAdmin').emit('query:approved', {
          queryId: interest._id,
          userType: interest.user.userType,
          approvedBy: req.user.name,
          timestamp: new Date().toISOString()
        });
      }
    } catch (wsError) {
      console.error('WebSocket emission error:', wsError);
    }

    res.json(interest);
  } catch (error) {
    console.error('Approve product interest error:', error);
    res.status(500).json({ message: 'Failed to approve product interest' });
  }
};

// @desc    Reject product interest query
// @route   PUT /api/product-interest/:id/reject
// @access  Private/SuperAdmin
export const rejectProductInterest = async (req, res) => {
  try {
    const { reason } = req.body;

    const interest = await ProductInterest.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: 'rejected',
        rejectionReason: reason,
        rejectedBy: req.user._id,
        rejectedAt: new Date()
      },
      { new: true }
    ).populate('user', 'name email userType');

    if (!interest) {
      return res.status(404).json({ message: 'Product interest not found' });
    }

    // Emit real-time WebSocket event
    try {
      if (global.io) {
        global.io.to('userType:Admin').to('userType:SuperAdmin').emit('query:rejected', {
          queryId: interest._id,
          userType: interest.user.userType,
          rejectedBy: req.user.name,
          reason,
          timestamp: new Date().toISOString()
        });
      }
    } catch (wsError) {
      console.error('WebSocket emission error:', wsError);
    }

    res.json(interest);
  } catch (error) {
    console.error('Reject product interest error:', error);
    res.status(500).json({ message: 'Failed to reject product interest' });
  }
};

// @desc    Send approved query to investor
// @route   POST /api/product-interest/:id/send-to-investor
// @access  Private/SuperAdmin
export const sendToInvestor = async (req, res) => {
  try {
    const { primaryIntent, areasOfInterest, adminApprovedText, originalQuestion } = req.body;

    const interest = await ProductInterest.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: 'sent_to_investor',
        primaryIntent,
        areasOfInterest,
        adminApprovedText,
        originalQuestion,
        sentToInvestorBy: req.user._id,
        sentToInvestorAt: new Date()
      },
      { new: true }
    ).populate('user', 'name email userType');

    if (!interest) {
      return res.status(404).json({ message: 'Product interest not found' });
    }

    // Emit real-time WebSocket event
    try {
      if (global.io) {
        global.io.to('userType:Investor').emit('query:received', {
          queryId: interest._id,
          fromUserType: interest.user.userType,
          toUserType: 'Investor',
          primaryIntent,
          areasOfInterest,
          adminApprovedText,
          originalQuestion,
          sentBy: req.user.name,
          timestamp: new Date().toISOString()
        });
      }
    } catch (wsError) {
      console.error('WebSocket emission error:', wsError);
    }

    res.json(interest);
  } catch (error) {
    console.error('Send to investor error:', error);
    res.status(500).json({ message: 'Failed to send to investor' });
  }
};

// @desc    Send approved query to founder
// @route   POST /api/product-interest/:id/send-to-founder
// @access  Private/SuperAdmin
export const sendToFounder = async (req, res) => {
  try {
    const { topicsSelected, originalQuestion, adminApprovedText } = req.body;

    const interest = await ProductInterest.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: 'sent_to_founder',
        topicsSelected,
        originalQuestion,
        adminApprovedText,
        sentToFounderBy: req.user._id,
        sentToFounderAt: new Date()
      },
      { new: true }
    ).populate('user', 'name email userType');

    if (!interest) {
      return res.status(404).json({ message: 'Product interest not found' });
    }

    // Emit real-time WebSocket event
    try {
      if (global.io) {
        global.io.to('userType:Founder').emit('query:received', {
          queryId: interest._id,
          fromUserType: interest.user.userType,
          toUserType: 'Founder',
          topicsSelected,
          originalQuestion,
          adminApprovedText,
          sentBy: req.user.name,
          timestamp: new Date().toISOString()
        });
      }
    } catch (wsError) {
      console.error('WebSocket emission error:', wsError);
    }

    res.json(interest);
  } catch (error) {
    console.error('Send to founder error:', error);
    res.status(500).json({ message: 'Failed to send to founder' });
  }
};

// @desc    Delete product interest (unlike a product)
// @route   DELETE /api/product-interest/:productId
// @access  Private
export const deleteProductInterest = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    // Find and delete the product interest for this user and product
    const deletedInterest = await ProductInterest.findOneAndDelete({
      user: userId,
      product: productId
    });

    if (!deletedInterest) {
      return res.status(404).json({ message: 'Product interest not found' });
    }

    // Decrement interest count in Product model, but ensure it doesn't go below 0
    await Product.findByIdAndUpdate(
      productId,
      [
        {
          $set: {
            interestCount: {
              $max: [{ $subtract: ['$interestCount', 1] }, 0]
            }
          }
        }
      ]
    );

    // Emit real-time WebSocket event for analytics update
    try {
      if (global.io) {
        global.io.to('userType:Admin').to('userType:SuperAdmin').emit('product:interest:update', {
          productId: productId,
          action: 'unliked',
          user: {
            id: userId,
            name: req.user.name,
            userType: req.user.userType
          },
          category: deletedInterest.category,
          source: deletedInterest.source,
          timestamp: new Date().toISOString()
        });
      }
    } catch (wsError) {
      console.error('WebSocket emission error:', wsError);
      // Continue without WebSocket - don't fail the request
    }

    res.json({ message: 'Product interest removed successfully' });
  } catch (error) {
    console.error('Delete product interest error:', error);
    res.status(500).json({ message: 'Failed to delete product interest' });
  }
};