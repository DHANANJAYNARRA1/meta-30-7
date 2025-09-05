import React, { useState, useEffect } from 'react';
import { Bell, Heart, Eye, User, X, MessageSquare } from 'lucide-react';
import axios from 'axios';

interface Notification {
  _id: string;
  type: 'like' | 'view' | 'query' | 'interest';
  message: string;
  user: {
    _id: string;
    name: string;
    email: string;
    userType: string;
    profileImage?: string;
  };
  product?: {
    _id: string;
    name: string;
    category: string;
  };
  createdAt: string;
  isRead: boolean;
}

interface NotificationSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activityCounts?: {
    likes: number;
    views: number;
    queries: number;
    interests: number;
  };
}

const NotificationSidebar: React.FC<NotificationSidebarProps> = ({ isOpen, onClose, activityCounts }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      const response = await axios.get('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      await axios.put(`/api/notifications/${notificationId}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNotifications(prev => 
        prev.map(notif => 
          notif._id === notificationId ? { ...notif, isRead: true } : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      await axios.put('/api/notifications/mark-all-read', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-red-500" />;
      case 'view':
        return <Eye className="w-4 h-4 text-blue-500" />;
      case 'query':
        return <MessageSquare className="w-4 h-4 text-green-500" />;
      default:
        return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-800">Notifications</h2>
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                  {unreadCount}
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Activity Summary */}
          {activityCounts && (
            <div className="p-4 bg-gray-50 border-b">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Activity Summary</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center space-x-2">
                  <Heart className="w-4 h-4 text-red-500" />
                  <span className="text-sm text-gray-600">{activityCounts.likes} Likes</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Eye className="w-4 h-4 text-blue-500" />
                  <span className="text-sm text-gray-600">{activityCounts.views} Views</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-gray-600">{activityCounts.queries} Queries</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-purple-500" />
                  <span className="text-sm text-gray-600">{activityCounts.interests} Interests</span>
                </div>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                <Bell className="w-12 h-12 mb-2 opacity-50" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {notifications.map((notification) => (
                  <div
                    key={notification._id}
                    className={`p-4 hover:bg-gray-50 cursor-pointer ${
                      !notification.isRead ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                    onClick={() => !notification.isRead && markAsRead(notification._id)}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        {notification.user?.profileImage ? (
                          <img
                            src={notification.user.profileImage}
                            alt={notification.user?.name || 'User'}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                            <User className="w-4 h-4 text-gray-500" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          {getNotificationIcon(notification.type)}
                          <span className="text-sm font-medium text-gray-900">
                            {String(notification.user?.name || 'Unknown User')}
                          </span>
                          <span className="text-xs text-gray-500">
                            ({String(notification.user?.userType || 'User')})
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-1">
                          {String(notification.message || '')}
                        </p>
                        
                        {/* User Details */}
                        <div className="text-xs text-gray-500 mb-1">
                          <span className="font-medium">Email:</span> {String(notification.user?.email || 'No email')}
                        </div>
                        
                        {notification.product && (
                          <p className="text-xs text-gray-500 mb-1">
                            <span className="font-medium">Product:</span> {String(notification.product.name)} ({String(notification.product.category)})
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-400">
                            {formatTimeAgo(notification.createdAt)}
                          </span>
                          {!notification.isRead && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSidebar;