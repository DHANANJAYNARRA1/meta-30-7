import ProductInterest from '../models/ProductInterest.js';
import User from '../models/User.js';

// @desc    Log product interest
// @route   POST /api/product-interest/log
// @access  Private
export const logProductInterest = async (req, res) => {
  try {
    const { product, category, source, details } = req.body;

    // Create product interest log
    const interest = await ProductInterest.create({
      user: req.user._id,
      product,
      category,
      source: source || 'Platform',
      details: details || {},
    });

    res.status(201).json(interest);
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

    res.json({ message: 'Product interest removed successfully' });
  } catch (error) {
    console.error('Delete product interest error:', error);
    res.status(500).json({ message: 'Failed to delete product interest' });
  }
};