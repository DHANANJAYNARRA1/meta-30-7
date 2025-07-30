

import User from '../models/User.js';
import Counter from '../models/Counter.js';

// @desc    Get all users
// @route   GET /api/users
// @access  Private/SuperAdmin
export const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a new admin user
// @route   POST /api/users/create-admin
// @access  Private/SuperAdmin
export const createAdmin = async (req, res) => {
    const { email, name, password, permissions } = req.body;

    if (!email || !name || !password) {
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'Admin user with this email already exists' });
        }
        
        const uniqueId = `ADM${String(await Counter.findByIdAndUpdate('admin_id', { $inc: { sequence_value: 1 } }, { new: true, upsert: true }).then(c => c.sequence_value)).padStart(3, '0')}`;
        
        const admin = await User.create({
            name,
            email,
            password,
            userType: 'Admin',
            uniqueId,
            permissions: permissions || [],
            status: 'Verified',
            contact: '0000000000' // Placeholder
        });

        res.status(201).json({
            _id: admin._id,
            name: admin.name,
            email: admin.email,
            uniqueId: admin.uniqueId,
            permissions: admin.permissions
        });

    } catch(error) {
        res.status(500).json({ message: 'Server error while creating admin.', error: error.message });
    }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private/SuperAdmin
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            if (user.userType === 'SuperAdmin') {
                return res.status(400).json({ message: 'Cannot delete Super Admin' });
            }
            await User.deleteOne({ _id: req.params.id });
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update user status
// @route   PUT /api/users/:id/status
// @access  Private/SuperAdmin
export const updateUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            user.status = req.body.status || user.status;
            const updatedUser = await user.save();
            res.json(updatedUser);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get website analytics
// @route   GET /api/users/analytics/website
// @access  Private/SuperAdmin
export const getWebsiteAnalytics = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({});
        const adminUsers = await User.countDocuments({ userType: { $in: ['Admin', 'SuperAdmin'] } });
        const regularUsers = totalUsers - adminUsers;

        const userTypeDistributionData = await User.aggregate([
            { $match: { userType: { $in: ['Investor', 'Founder', 'Other', 'Mentor'] }}},
            { $group: { _id: '$userType', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $project: { _id: 0, category: '$_id', value: '$count' } }
        ]);

        const totalRegularUsersForPercentage = regularUsers > 0 ? regularUsers : 1;

        // Mock data to match screenshot
        const analyticsData = {
            navigationStatistics: {
                totalPageViews: 352,
                bySection: [
                    { name: 'Home Page', views: 124, percentage: 35 },
                    { name: 'Products Page', views: 87, percentage: 25 },
                    { name: 'Services Page', views: 78, percentage: 22 },
                    { name: 'Solutions Page', views: 42, percentage: 12 },
                    { name: 'AboutUs Page', views: 21, percentage: 6 },
                ]
            },
            userEngagement: {
                totalUsers: { regular: regularUsers, admin: adminUsers },
                signedInUsers: {
                    today: 12,
                    thisWeek: 34,
                    thisMonth: 8,
                },
                summary: {
                    landingPage: 124,
                    totalVisits: 352,
                    productInterests: 13,
                    serviceRequests: 4,
                    totalEngagements: 17
                },
                donutChart: {
                    signedIn: 8,
                    total: totalUsers > 0 ? totalUsers : 1,
                }
            },
            userTypeDistribution: {
                breakdown: userTypeDistributionData.map(item => ({
                    ...item,
                    percentage: Math.round((item.value / totalRegularUsersForPercentage) * 100)
                })),
                total: regularUsers
            }
        };

        res.json(analyticsData);
    } catch (error) {
        console.error('Analytics Error:', error);
        res.status(500).json({ message: 'Server Error' });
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
            res.json({ message: 'Password updated successfully' });
        } else {
            res.status(401).json({ message: 'Invalid current password' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
