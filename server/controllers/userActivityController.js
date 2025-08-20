import UserActivity from '../models/UserActivity.js';
import User from '../models/User.js';

// @desc    Log user activity
// @route   POST /api/activity/log
// @access  Private
export const logActivity = async (req, res) => {
  try {
    const { activityType, page, details } = req.body;

    // Create activity log
    const activity = await UserActivity.create({
      user: req.user._id,
      activityType,
      page,
      details,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    // Update user's lastActive timestamp
    await User.findByIdAndUpdate(req.user._id, { lastActive: Date.now() });
    
    // Emit WebSocket event for real-time updates
    try {
      const websocketServer = req.app.get('websocketServer');
      if (websocketServer) {
        // Broadcast to admin and superadmin users
        websocketServer.broadcast('user_activity', {
          activityType,
          page,
          details,
          user: {
            id: req.user._id,
            name: req.user.name,
            userType: req.user.userType
          },
          timestamp: new Date().toISOString()
        }, 'userType:SuperAdmin');
      }
    } catch (wsError) {
      console.error('Error sending WebSocket notification:', wsError);
      // Continue with response even if WebSocket fails
    }

    res.status(201).json(activity);
  } catch (error) {
    console.error('Activity logging error:', error);
    res.status(500).json({ message: 'Failed to log activity' });
  }
};

// @desc    Get user activity for a specific user
// @route   GET /api/activity/user/:userId
// @access  Private/Admin/SuperAdmin
export const getUserActivity = async (req, res) => {
  try {
    const activities = await UserActivity.find({ user: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(activities);
  } catch (error) {
    console.error('Get user activity error:', error);
    res.status(500).json({ message: 'Failed to get user activity' });
  }
};

// @desc    Get all user activity (with filtering options)
// @route   GET /api/activity
// @access  Private/SuperAdmin
export const getAllActivity = async (req, res) => {
  try {
    const { activityType, startDate, endDate, limit = 100 } = req.query;

    // Build filter object
    const filter = {};

    if (activityType) {
      filter.activityType = activityType;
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

    const activities = await UserActivity.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate('user', 'name email userType');

    res.json(activities);
  } catch (error) {
    console.error('Get all activity error:', error);
    res.status(500).json({ message: 'Failed to get activity logs' });
  }
};

// @desc    Get activity statistics
// @route   GET /api/activity/stats
// @access  Private/SuperAdmin
export const getActivityStats = async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // 🛠 Fix: Changed from 'pageVisit' to 'page_visit'
    const page_visit = await UserActivity.aggregate([
      { $match: { activityType: 'page_visit', createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$page', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { name: '$_id', views: '$count', _id: 0 } }
    ]);

    const totalpage_visit = page_visit.reduce((sum, item) => sum + item.views, 0);
    const page_visitWithPercentage = page_visit.map(item => ({
      ...item,
      percentage: Math.round((item.views / (totalpage_visit || 1)) * 100)
    }));

    const activityTypeDistribution = await UserActivity.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$activityType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { type: '$_id', count: 1, _id: 0 } }
    ]);

    const dailyActivity = await UserActivity.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', count: 1, _id: 0 } }
    ]);

    const activeUsersToday = await User.countDocuments({
      lastActive: { $gte: new Date(now.setHours(0, 0, 0, 0)) }
    });

    const activeUsersThisWeek = await User.countDocuments({
      lastActive: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) }
    });

    const activeUsersThisMonth = await User.countDocuments({
      lastActive: { $gte: thirtyDaysAgo }
    });

    res.json({
      navigationStatistics: {
        totalPageViews: totalpage_visit,
        bySection: page_visitWithPercentage
      },
      userEngagement: {
        signedInUsers: {
          today: activeUsersToday,
          thisWeek: activeUsersThisWeek,
          thisMonth: activeUsersThisMonth
        },
        activityTimeline: dailyActivity
      },
      activityDistribution: activityTypeDistribution
    });
  } catch (error) {
    console.error('Get activity stats error:', error);
    res.status(500).json({ message: 'Failed to get activity statistics' });
  }
};
