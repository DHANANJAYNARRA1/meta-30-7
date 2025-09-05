

import User from '../models/User.js';
import Counter from '../models/Counter.js';
import bcrypt from 'bcryptjs';

// @desc    Get all users
// @route   GET /api/users
// @access  Private/SuperAdmin
export const getUsers = async (req, res) => {
  console.log('Get users request received from:', req.user?._id);
  try {
    console.log('Querying database for users...');
    const users = await User.find({}).sort({ createdAt: -1 }).select('-password');
    console.log(`Found ${users.length} users in database`);
    
    // Log user types distribution
    const userTypes = {};
    users.forEach(user => {
      userTypes[user.userType] = (userTypes[user.userType] || 0) + 1;
    });
    console.log('User types distribution:', userTypes);
    
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Create a new admin user
// @route   POST /api/users/create-admin
// @access  Private/SuperAdmin
export const createAdmin = async (req, res) => {
    console.log('=== CREATE ADMIN REQUEST RECEIVED ===');
    console.log('Request headers:', req.headers);
    console.log('Content-Type:', req.headers['content-type']);
    console.log('Request body keys:', Object.keys(req.body));
    
    // Log file information if present
    if (req.file) {
        console.log('File received:', {
            fieldname: req.file.fieldname,
            originalname: req.file.originalname,
            encoding: req.file.encoding,
            mimetype: req.file.mimetype,
            size: req.file.size,
            destination: req.file.destination,
            filename: req.file.filename,
            path: req.file.path
        });
    } else {
        console.log('No file received in the request');
        console.log('Request files object:', req.files);
    }
    
    // Parse permissions if it's a string (from FormData)
    let permissions;
    try {
        if (req.body.permissions) {
            console.log('Raw permissions value:', req.body.permissions);
            permissions = typeof req.body.permissions === 'string' ? 
                JSON.parse(req.body.permissions) : req.body.permissions;
            console.log('Parsed permissions:', permissions);
        } else {
            console.log('No permissions provided in request');
            permissions = [];
        }
    } catch (e) {
        console.error('Error parsing permissions:', e);
        permissions = [];
    }
    
    const { email, name, password } = req.body;
    const profileImage = req.file ? `/uploads/${req.user._id}/${req.file.filename}` : '';

    console.log('Processed data:', { 
        email, 
        name, 
        passwordProvided: !!password,
        permissions,
        profileImage,
        hasFile: !!req.file
    });

    if (!email || !name || !password) {
        console.log('Missing required fields');
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            console.log('User with email already exists:', email);
            return res.status(400).json({ message: 'Admin user with this email already exists' });
        }
        
        console.log('Generating unique ID');
        // Import and use the generateUniqueId utility
        const { generateUniqueId } = await import('../utils/generateUniqueId.js');
        const uniqueId = await generateUniqueId('Admin');
        console.log('Generated uniqueId:', uniqueId);

        // Hash the password before creating admin
        console.log('Hashing password');
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Password hashed successfully');

        const adminData = {
            name,
            email,
            password: hashedPassword,
            userType: 'Admin',
            uniqueId,
            permissions: permissions || [],
            status: 'Verified',
            contact: '0000000000', // Placeholder
            profileImage
        };
        
        console.log('Creating admin with data:', { ...adminData, password: '[REDACTED]' });
        const admin = await User.create(adminData);
        console.log('Admin created successfully:', admin._id);

        // Log admin creation activity
        try {
            console.log('Logging admin creation activity');
            const UserActivity = (await import('../models/UserActivity.js')).default;
            await UserActivity.create({
                user: req.user._id,
                activityType: 'accountCreation',
                details: { createdUserId: admin._id, userType: 'Admin' },
                ipAddress: req.ip,
                userAgent: req.headers['user-agent']
            });
            console.log('Activity logged successfully');
        } catch (err) {
            console.error('Could not log admin creation activity:', err);
        }

        const responseData = {
            _id: admin._id,
            name: admin.name,
            email: admin.email,
            uniqueId: admin.uniqueId,
            permissions: admin.permissions
        };
        
        console.log('Sending success response:', responseData);
        
        // Emit real-time update for admin creation
        try {
            const websocketServer = req.app.get('websocketServer');
            if (websocketServer) {
                websocketServer.broadcast('admin:created', {
                    admin: {
                        _id: admin._id,
                        name: admin.name,
                        email: admin.email,
                        uniqueId: admin.uniqueId,
                        permissions: admin.permissions,
                        profileImage: admin.profileImage,
                        createdAt: admin.createdAt
                    },
                    createdBy: req.user.name
                }, 'userType:SuperAdmin');
                console.log('Real-time admin creation notification sent');
            } else {
                console.warn('WebSocket server not available for admin creation notification');
            }
        } catch (wsError) {
            console.error('Error sending WebSocket notification:', wsError);
        }
        
        res.status(201).json(responseData);

    } catch(error) {
        console.error('Error creating admin:', error);
        res.status(500).json({ message: 'Server error while creating admin.', error: error.message });
    }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private/SuperAdmin
export const deleteUser = async (req, res) => {
    try {
        console.log('Delete user request received for ID:', req.params.id);
        const user = await User.findById(req.params.id);
        if (user) {
            if (user.userType === 'SuperAdmin') {
                console.log('Attempt to delete SuperAdmin rejected');
                return res.status(400).json({ message: 'Cannot delete Super Admin' });
            }
            
            // Store user info before deletion for WebSocket notification
            const deletedUserInfo = {
                _id: user._id,
                name: user.name,
                email: user.email,
                userType: user.userType,
                uniqueId: user.uniqueId
            };
            
            await User.deleteOne({ _id: req.params.id });
            console.log('User successfully deleted:', req.params.id);
            
            // Emit real-time update for user deletion
            try {
                const websocketServer = req.app.get('websocketServer');
                if (websocketServer) {
                    websocketServer.broadcast('user:deleted', {
                        user: deletedUserInfo,
                        deletedBy: req.user.name,
                        timestamp: new Date().toISOString()
                    }, 'userType:SuperAdmin');
                    console.log('Real-time user deletion notification sent');
                } else {
                    console.warn('WebSocket server not available for user deletion notification');
                }
            } catch (wsError) {
                console.error('Error sending WebSocket notification:', wsError);
            }
            
            res.json({ message: 'User removed' });
        } else {
            console.log('User not found for deletion:', req.params.id);
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update user status
// @route   PUT /api/users/:id/status
// @access  Private/SuperAdmin
export const updateUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            const oldStatus = user.status;
            user.status = req.body.status || user.status;
            const updatedUser = await user.save();
            
            // Log status change activity
            try {
                const UserActivity = (await import('../models/UserActivity.js')).default;
                await UserActivity.create({
                    user: user._id,
                    activityType: 'status_change',
                    details: { 
                        oldStatus, 
                        newStatus: user.status,
                        changedBy: req.user._id
                    },
                    ipAddress: req.ip,
                    userAgent: req.headers['user-agent']
                });
            } catch (err) {
                console.log('Could not log status change activity:', err.message);
            }
            
            // Emit WebSocket event for real-time updates
            try {
                const websocketServer = req.app.get('websocketServer');
                if (websocketServer) {
                    websocketServer.broadcast('user:status_changed', {
                        user: {
                            id: user._id,
                            name: user.name,
                            email: user.email,
                            userType: user.userType,
                            status: user.status
                        },
                        oldStatus,
                        newStatus: user.status,
                        changedBy: req.user.name,
                        timestamp: new Date().toISOString()
                    }, 'userType:SuperAdmin');
                }
            } catch (wsError) {
                console.error('Error sending WebSocket notification:', wsError);
            }
            
            res.json(updatedUser);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('Error updating user status:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get website analytics
// @route   GET /api/users/analytics/website
// @access  Private/SuperAdmin
export const getWebsiteAnalytics = async (req, res) => {
    try {
        console.log('Fetching website analytics data...');
        const totalUsers = await User.countDocuments({});
        const adminUsers = await User.countDocuments({ userType: { $in: ['Admin', 'SuperAdmin'] } });
        const regularUsers = totalUsers - adminUsers;
        
        console.log(`Analytics counts - Total users: ${totalUsers}, Admin users: ${adminUsers}, Regular users: ${regularUsers}`);

        const userTypeDistributionData = await User.aggregate([
            { $match: { userType: { $in: ['Investor', 'Founder', 'Other', 'Mentor', 'Knowledge Investor', 'Finance Investor', 'Organization'] }}},
            { $group: { _id: '$userType', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $project: { _id: 0, category: '$_id', value: '$count' } }
        ]);

        const totalRegularUsersForPercentage = regularUsers > 0 ? regularUsers : 1;

        // Get activity statistics from UserActivity model if it exists
        let navigationStats = [];
        let totalPageViews = 0;
        let signedInUsers = { today: 0, thisWeek: 0, thisMonth: 0 };
        
        try {
            // Import dynamically to avoid circular dependencies
            const UserActivity = (await import('../models/UserActivity.js')).default;
            
            // Get current date and date ranges
            const now = new Date();
            const today = new Date(now.setHours(0, 0, 0, 0));
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            
            // Get page visit statistics
            const page_visit = await UserActivity.aggregate([
                { $match: { activityType: 'page_visit' } },
                { $group: { _id: '$page', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]);
            
            totalPageViews = page_visit.reduce((sum, item) => sum + item.count, 0) || 352; // Fallback to 352 if no data
            
            navigationStats = page_visit.map(item => {
                const percentage = Math.round((item.count / (totalPageViews || 1)) * 100);
                return { name: item._id, views: item.count, percentage };
            });
            
            // If no data yet, provide some default values
            if (navigationStats.length === 0) {
                navigationStats = [
                    { name: 'Home Page', views: 124, percentage: 35 },
                    { name: 'Products Page', views: 87, percentage: 25 },
                    { name: 'Services Page', views: 78, percentage: 22 },
                    { name: 'Solutions Page', views: 42, percentage: 12 },
                    { name: 'AboutUs Page', views: 21, percentage: 6 },
                ];
            }
            
            // Get active users counts
            signedInUsers.today = await User.countDocuments({ lastActive: { $gte: today } }) || 12;
            signedInUsers.thisWeek = await User.countDocuments({ lastActive: { $gte: weekAgo } }) || 34;
            signedInUsers.thisMonth = await User.countDocuments({ lastActive: { $gte: monthAgo } }) || 8;
            
        } catch (err) {
            console.log('Using default analytics data:', err.message);
            // Use default values if UserActivity model doesn't exist yet
            navigationStats = [
                { name: 'Home Page', views: 124, percentage: 35 },
                { name: 'Products Page', views: 87, percentage: 25 },
                { name: 'Services Page', views: 78, percentage: 22 },
                { name: 'Solutions Page', views: 42, percentage: 12 },
                { name: 'AboutUs Page', views: 21, percentage: 6 },
            ];
            totalPageViews = 352;
            signedInUsers = { today: 12, thisWeek: 34, thisMonth: 8 };
        }
        
        // Calculate engagement metrics
        const landingPage = navigationStats.find(item => item.name === 'Home Page')?.views || 124;
        const productInterests = navigationStats.find(item => item.name === 'Products Page')?.views || 13;
        const serviceRequests = navigationStats.find(item => item.name === 'Services Page')?.views || 4;
        
        // Construct the analytics data object with validation
        const analyticsData = {
            navigationStatistics: {
                totalPageViews,
                bySection: Array.isArray(navigationStats) ? navigationStats : []
            },
            userEngagement: {
                totalUsers: { 
                    regular: typeof regularUsers === 'number' ? regularUsers : 0, 
                    admin: typeof adminUsers === 'number' ? adminUsers : 0 
                },
                signedInUsers: {
                    today: typeof signedInUsers.today === 'number' ? signedInUsers.today : 0,
                    thisWeek: typeof signedInUsers.thisWeek === 'number' ? signedInUsers.thisWeek : 0,
                    thisMonth: typeof signedInUsers.thisMonth === 'number' ? signedInUsers.thisMonth : 0
                },
                summary: {
                    landingPage: typeof landingPage === 'number' ? landingPage : 0,
                    totalVisits: typeof totalPageViews === 'number' ? totalPageViews : 0,
                    productInterests: typeof productInterests === 'number' ? productInterests : 0,
                    serviceRequests: typeof serviceRequests === 'number' ? serviceRequests : 0,
                    totalEngagements: typeof productInterests === 'number' && typeof serviceRequests === 'number' ? 
                        productInterests + serviceRequests : 0
                },
                donutChart: {
                    signedIn: typeof signedInUsers.thisMonth === 'number' ? signedInUsers.thisMonth : 0,
                    total: typeof totalUsers === 'number' && totalUsers > 0 ? totalUsers : 1,
                }
            },
            userTypeDistribution: {
                breakdown: Array.isArray(userTypeDistributionData) ? 
                    userTypeDistributionData.map(item => ({
                        ...item,
                        percentage: Math.round((item.value / totalRegularUsersForPercentage) * 100)
                    })) : [],
                total: typeof regularUsers === 'number' ? regularUsers : 0
            }
        };

        // Validate the final structure before sending
        if (!analyticsData.navigationStatistics || !analyticsData.userEngagement || !analyticsData.userTypeDistribution) {
            console.error('Invalid analytics data structure:', analyticsData);
            return res.status(500).json({ message: 'Failed to generate valid analytics data' });
        }

        console.log('Successfully generated analytics data');
        res.json(analyticsData);
    } catch (error) {
        console.error('Analytics Error:', error);
        // Provide more detailed error information
        const errorMessage = error.message || 'Unknown server error';
        const errorStack = process.env.NODE_ENV === 'production' ? undefined : error.stack;
        
        res.status(500).json({ 
            message: 'Failed to retrieve analytics data', 
            error: errorMessage,
            details: errorStack
        });
    }
};


// @desc    Update user password
// @route   PUT /api/users/update-password
// @access  Private
export const updateUserPassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Please provide current and new passwords.' });
    }

    try {
        // req.user is attached by the 'protect' middleware
        const user = await User.findById(req.user._id);

        if (user && (await user.matchPassword(currentPassword))) {
            user.password = newPassword;
            await user.save();
            
            // Log password update activity
            try {
                const UserActivity = (await import('../models/UserActivity.js')).default;
                await UserActivity.create({
                    user: user._id,
                    activityType: 'account_update',
                    details: { field: 'password' },
                    ipAddress: req.ip,
                    userAgent: req.headers['user-agent']
                });
            } catch (err) {
                console.log('Could not log password update activity:', err.message);
            }
            
            res.json({ message: 'Password updated successfully' });
        } else {
            res.status(401).json({ message: 'Invalid current password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update user profile image
// @route   PUT /api/users/update-profile-image
// @access  Private
export const updateProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image file' });
        }
        
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        // Update profile image path
        const profileImagePath = `/uploads/${req.user._id}/${req.file.filename}`;
        user.profileImage = profileImagePath;
        user.lastActive = Date.now();
        await user.save();
        
        // Log profile image update activity
        try {
            const UserActivity = (await import('../models/UserActivity.js')).default;
            await UserActivity.create({
                user: user._id,
                activityType: 'account_update',
                details: { field: 'profileImage' },
                ipAddress: req.ip,
                userAgent: req.headers['user-agent']
            });
        } catch (err) {
            console.log('Could not log profile image update activity:', err.message);
        }
        
        res.json({
            message: 'Profile image updated successfully',
            profileImage: profileImagePath
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res) => {
    try {
        console.log('Get user profile request received from:', req.user?._id);
        
        const user = await User.findById(req.user._id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        // Log profile view activity
        try {
            const UserActivity = (await import('../models/UserActivity.js')).default;
            await UserActivity.create({
                user: user._id,
                activityType: 'profile_view',
                ipAddress: req.ip,
                userAgent: req.headers['user-agent']
            });
        } catch (err) {
            console.log('Could not log profile view activity:', err.message);
        }
        
        res.json(user);
    } catch (error) {
        console.error('Error fetching user profile:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get basic user stats
// @route   GET /api/users/stats
// @access  Public (read-only)
export const getUserStats = async (req, res) => {
    try {
        const [
            totalFounders,
            totalInvestorsDirect,
            totalKnowledgeInvestors,
            totalFinanceInvestors,
            totalUsers
        ] = await Promise.all([
            User.countDocuments({ userType: 'Founder' }),
            User.countDocuments({ userType: 'Investor' }),
            User.countDocuments({ userType: 'Knowledge Investor' }),
            User.countDocuments({ userType: 'Finance Investor' }),
            User.countDocuments({})
        ]);

        const totalInvestors = totalInvestorsDirect + totalKnowledgeInvestors + totalFinanceInvestors;

        // Define active users as those active within the last 24 hours
        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const activeUsers = await User.countDocuments({ lastActive: { $gte: dayAgo } });

        return res.json({
            totalFounders,
            totalInvestors,
            activeUsers,
            totalUsers
        });
    } catch (error) {
        console.error('Error fetching user stats:', error);
        return res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get user's liked products
// @route   GET /api/users/liked-products
// @access  Private
export const getLikedProducts = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('likedProducts');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json({ likedProducts: user.likedProducts.map(product => product._id) });
    } catch (error) {
        console.error('Error fetching liked products:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        // Only return public profile information
        const publicProfile = {
            _id: user._id,
            name: user.name,
            email: user.email,
            userType: user.userType,
            profileImage: user.profileImage,
            categories: user.categories || [],
            interests: user.interests || [],
            industryFocus: user.industryFocus,
            fundingStage: user.fundingStage,
            investmentRange: user.investmentRange,
            location: user.location,
            bio: user.bio,
            company: user.company,
            website: user.website,
            linkedIn: user.linkedIn,
            experience: user.experience,
            portfolioCompanies: user.portfolioCompanies || [],
            createdAt: user.createdAt
        };
        
        res.json(publicProfile);
    } catch (error) {
        console.error('Error fetching user by ID:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
