import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';
import ProductInterest from '../models/ProductInterest.js';
import UserActivity from '../models/UserActivity.js';

// Get real-time analytics for SuperAdmin dashboard
export const getSuperAdminAnalytics = async (req, res) => {
  try {
    // Get user type sign-ups (pie chart data)
    const userTypeStats = await User.aggregate([
      {
        $group: {
          _id: '$userType',
          count: { $sum: 1 },
          users: { $push: { name: '$name', email: '$email', createdAt: '$createdAt' } }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get monthly user activity (line graph data)
    const monthlyActivity = await User.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              { $toString: '$_id.month' }
            ]
          },
          count: 1
        }
      }
    ]);

    // Get products added by each user type
    const productsByUserType = await Product.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'addedBy',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $unwind: '$userInfo'
      },
      {
        $group: {
          _id: '$userInfo.userType',
          count: { $sum: 1 },
          products: { $push: { name: '$name', category: '$category', id: '$_id' } }
        }
      }
    ]);

    // Get product likes analytics
    const productLikes = await ProductInterest.aggregate([
      {
        $group: {
          _id: '$product',
          count: { $sum: 1 },
          users: { $push: { userId: '$user', status: '$status' } }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get user activity breakdown
    const activityBreakdown = await UserActivity.aggregate([
      {
        $group: {
          _id: '$activityType',
          count: { $sum: 1 },
          users: { $push: { userId: '$user', details: '$details' } }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get user-product interest breakdown (which users liked which products)
    const userActivityBreakdown = await ProductInterest.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $unwind: '$userInfo'
      },
      {
        $group: {
          _id: '$userInfo.name',
          userType: { $first: '$userInfo.userType' },
          likedProducts: { $push: '$product' },
          totalInterests: { $sum: 1 }
        }
      },
      { $sort: { totalInterests: -1 } }
    ]);

    // Get likes by user type (for the pie chart)
    const likesByUserType = await ProductInterest.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      {
        $unwind: '$userInfo'
      },
      {
        $group: {
          _id: '$userInfo.userType',
          count: { $sum: 1 },
          users: { $push: { userId: '$user', userName: '$userInfo.name' } }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get platform reach analytics (how users are reaching products)
    const platformReach = await ProductInterest.aggregate([
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 },
          products: { $push: '$product' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Get real-time user counts
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ lastActive: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } });
    const totalProducts = await Product.countDocuments();
    const totalLikes = await ProductInterest.countDocuments();
    const totalViews = await Product.aggregate([
      { $group: { _id: null, total: { $sum: '$viewCount' } } }
    ]).then(result => result[0]?.total || 0);

    res.json({
      success: true,
      data: {
        userTypeStats,
        monthlyActivity,
        productsByUserType,
        productLikes,
        likesByUserType,
        activityBreakdown,
        userActivityBreakdown,
        platformReach,
        totalUsers,
        activeUsers,
        totalProducts,
        totalLikes,
        totalViews
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics', error: error.message });
  }
};

// Get user-specific analytics
export const getUserAnalytics = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get user's product interests
    const productInterests = await ProductInterest.find({ user: userId })
      .populate('product', 'name category imageUrl')
      .sort({ createdAt: -1 });

    // Get user's activity
    const userActivity = await UserActivity.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(20);

    // Get products added by this user (if they're a founder/organization)
    const userProducts = await Product.find({ addedBy: userId });

    res.json({
      success: true,
      data: {
        user,
        productInterests,
        userActivity,
        userProducts
      }
    });
  } catch (error) {
    console.error('User analytics error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch user analytics', error: error.message });
  }
};

// Get product analytics
export const getProductAnalytics = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Get product interests
    const interests = await ProductInterest.find({ product: productId })
      .populate('user', 'name userType email')
      .sort({ createdAt: -1 });

    // Get interest statistics
    const interestStats = await ProductInterest.aggregate([
      { $match: { product: productId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        product,
        interests,
        interestStats
      }
    });
  } catch (error) {
    console.error('Product analytics error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch product analytics', error: error.message });
  }
}; 