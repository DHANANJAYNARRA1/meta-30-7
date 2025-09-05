import asyncHandler from 'express-async-handler';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Product from '../models/Product.js';

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (page - 1) * limit;

  const notifications = await Notification.find({ recipient: req.user._id })
    .populate('sender', 'name email userType profileImage')
    .populate('product', 'name category')
    .populate('query', 'subject')
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip(skip);

  const unreadCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false
  });

  const total = await Notification.countDocuments({ recipient: req.user._id });

  res.json({
    notifications,
    unreadCount,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    }
  });
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }

  if (notification.recipient.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this notification');
  }

  notification.isRead = true;
  await notification.save();

  res.json({ message: 'Notification marked as read' });
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );

  res.json({ message: 'All notifications marked as read' });
});

// @desc    Create notification
// @route   POST /api/notifications
// @access  Private
const createNotification = asyncHandler(async (req, res) => {
  const { recipientId, type, message, productId, queryId, metadata } = req.body;

  // Don't create notification for self
  if (recipientId === req.user._id.toString()) {
    return res.json({ message: 'Cannot create notification for self' });
  }

  const notification = await Notification.create({
    recipient: recipientId,
    sender: req.user._id,
    type,
    message,
    product: productId || undefined,
    query: queryId || undefined,
    metadata: metadata || {}
  });

  const populatedNotification = await Notification.findById(notification._id)
    .populate('sender', 'name email userType profileImage')
    .populate('product', 'name category')
    .populate('query', 'subject');

  // Emit real-time notification via WebSocket if available
  const websocketServer = req.app.get('websocketServer');
  if (websocketServer) {
    websocketServer.sendToUser(recipientId, 'notification:new', {
      notification: populatedNotification
    });
  }

  res.status(201).json(populatedNotification);
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }

  if (notification.recipient.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this notification');
  }

  await Notification.deleteOne({ _id: notification._id });

  res.json({ message: 'Notification deleted' });
});

// @desc    Get notification stats
// @route   GET /api/notifications/stats
// @access  Private
const getNotificationStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const stats = await Notification.aggregate([
    { $match: { recipient: userId } },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        unreadCount: {
          $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] }
        }
      }
    }
  ]);

  const totalUnread = await Notification.countDocuments({
    recipient: userId,
    isRead: false
  });

  res.json({
    stats,
    totalUnread
  });
});

// Helper function to create notifications (can be used by other controllers)
export const createNotificationHelper = async (data) => {
  try {
    const { recipientId, senderId, type, message, productId, queryId, metadata } = data;

    // Don't create notification for self
    if (recipientId === senderId) {
      return null;
    }

    const notification = await Notification.create({
      recipient: recipientId,
      sender: senderId,
      type,
      message,
      product: productId || undefined,
      query: queryId || undefined,
      metadata: metadata || {}
    });

    // Populate sender and product details for real-time notifications
    const populatedNotification = await Notification.findById(notification._id)
      .populate('sender', 'name email userType profileImage')
      .populate('product', 'name category')
      .populate('query', 'subject');

    return populatedNotification;
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

// @desc    Create notification for product like
// @route   POST /api/notifications/like
// @access  Private
const createLikeNotification = asyncHandler(async (req, res) => {
  const { productId, productOwnerId } = req.body;

  // Don't create notification for self
  if (productOwnerId === req.user._id.toString()) {
    return res.json({ message: 'Cannot create notification for self' });
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const message = `${req.user.name} liked your product "${product.name}"`;

  const notification = await createNotificationHelper({
    recipientId: productOwnerId,
    senderId: req.user._id,
    type: 'like',
    message,
    productId,
    metadata: {
      userDetails: {
        name: req.user.name,
        email: req.user.email,
        userType: req.user.userType,
        profileImage: req.user.profileImage
      }
    }
  });

  // Emit real-time notification via WebSocket if available
  const websocketServer = req.app.get('websocketServer');
  if (websocketServer && notification) {
    websocketServer.sendToUser(productOwnerId, 'notification:new', {
      notification
    });
  }

  res.status(201).json(notification);
});

// @desc    Create notification for product view
// @route   POST /api/notifications/view
// @access  Private
const createViewNotification = asyncHandler(async (req, res) => {
  const { productId, productOwnerId } = req.body;

  // Don't create notification for self
  if (productOwnerId === req.user._id.toString()) {
    return res.json({ message: 'Cannot create notification for self' });
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const message = `${req.user.name} viewed your product "${product.name}"`;

  const notification = await createNotificationHelper({
    recipientId: productOwnerId,
    senderId: req.user._id,
    type: 'view',
    message,
    productId,
    metadata: {
      userDetails: {
        name: req.user.name,
        email: req.user.email,
        userType: req.user.userType,
        profileImage: req.user.profileImage
      }
    }
  });

  // Emit real-time notification via WebSocket if available
  const websocketServer = req.app.get('websocketServer');
  if (websocketServer && notification) {
    websocketServer.sendToUser(productOwnerId, 'notification:new', {
      notification
    });
  }

  res.status(201).json(notification);
});

export {
  getNotifications,
  markAsRead,
  markAllAsRead,
  createNotification,
  deleteNotification,
  getNotificationStats,
  createLikeNotification,
  createViewNotification
};