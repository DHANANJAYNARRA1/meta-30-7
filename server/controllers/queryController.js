import Query from '../models/Query.js';
import User from '../models/User.js';

// Get all queries for the current user (founders/investors)
const getUserQueries = async (req, res) => {
  try {
    const userId = req.user.id;

    const queries = await Query.find({ user: userId })
      .populate('user', 'name email userType')
      .populate('product', 'name category pitchDeck.startupName')
      .populate('responses.respondedBy', 'name email userType')
      .populate('approvedBy', 'name email userType')
      .populate('sentBy', 'name email userType')
      .sort({ createdAt: -1 });

    res.json(queries);
  } catch (error) {
    console.error('Error fetching user queries:', error);
    res.status(500).json({ message: 'Failed to fetch queries' });
  }
};

// Get all queries for founders
const getFounderQueries = async (req, res) => {
  try {
    const userId = req.user.id;

    // Verify user is a founder
    const user = await User.findById(userId);
    if (!user || user.userType !== 'Founder') {
      return res.status(403).json({ message: 'Access denied. Founder account required.' });
    }

    const queries = await Query.find({ user: userId, userType: 'Founder' })
      .populate('user', 'name email userType')
      .populate('responses.respondedBy', 'name email userType')
      .sort({ createdAt: -1 });

    res.json(queries);
  } catch (error) {
    console.error('Error fetching founder queries:', error);
    res.status(500).json({ message: 'Failed to fetch queries' });
  }
};

// Get all queries for investors
const getInvestorQueries = async (req, res) => {
  try {
    const userId = req.user.id;

    // Verify user is an investor
    const user = await User.findById(userId);
    if (!user || user.userType !== 'Investor') {
      return res.status(403).json({ message: 'Access denied. Investor account required.' });
    }

    const queries = await Query.find({ user: userId, userType: 'Investor' })
      .populate('user', 'name email userType')
      .populate('responses.respondedBy', 'name email userType')
      .sort({ createdAt: -1 });

    res.json(queries);
  } catch (error) {
    console.error('Error fetching investor queries:', error);
    res.status(500).json({ message: 'Failed to fetch queries' });
  }
};

// Create a new query with enhanced data handling
const createQuery = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Create minimal query with only required fields
    const query = new Query({
      user: userId,
      userType: user.userType,
      subject: req.body.subject || 'Query Submission',
      message: req.body.message || req.body.specificQuestions || 'Query submitted',
      category: 'General',
      priority: 'Medium',
      status: 'new',
      approvalStatus: 'pending'
    });

    await query.save();

    res.status(201).json({
      message: 'Query submitted successfully',
      query
    });
  } catch (error) {
    console.error('Error creating query:', error);
    res.status(500).json({ 
      message: 'Failed to create query', 
      error: error.message
    });
  }
};

// Get all queries (for admin/superadmin)
const getAllQueries = async (req, res) => {
  try {
    const { status, priority, category, page = 1, limit = 50 } = req.query;

    let filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    const queries = await Query.find(filter)
      .populate('user', 'name email userType uniqueId')
      .populate('product', 'name category pitchDeck.startupName')
      .populate('responses.respondedBy', 'name email userType')
      .populate('assignedTo', 'name email userType')
      .populate('approvedBy', 'name email userType')
      .populate('sentBy', 'name email userType')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Query.countDocuments(filter);

    res.json({
      queries,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching all queries:', error);
    res.status(500).json({ message: 'Failed to fetch queries' });
  }
};

// Update query status
const updateQueryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedTo } = req.body;

    const query = await Query.findById(id);
    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    const oldStatus = query.status;
    if (status) query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;

    // Add history entry
    if (status && status !== oldStatus) {
      query.history.push({
        action: status === 'responded' ? 'responded' : status === 'closed' ? 'closed' : 'status_changed',
        details: `Status changed from ${oldStatus} to ${status}`,
        performedBy: req.user.name || 'Admin',
        timestamp: new Date()
      });
    }

    await query.save();

    // Populate updated data
    await query.populate('user', 'name email userType');
    await query.populate('responses.respondedBy', 'name email userType');
    await query.populate('assignedTo', 'name email userType');

    res.json({
      message: 'Query updated successfully',
      query
    });
  } catch (error) {
    console.error('Error updating query:', error);
    res.status(500).json({ message: 'Failed to update query' });
  }
};

// Update query details (for editing)
const updateQueryDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const query = await Query.findById(id);
    if (!query) {
      return res.status(404).json({ success: false, message: 'Query not found' });
    }

    // Update allowed fields
    const allowedFields = [
      'primaryIntent', 'areasOfInterest', 'originalQuestion',
      'adminApprovedText', 'topicsSelected', 'subject', 'message',
      'priority', 'category'
    ];

    let updated = false;
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        query[field] = updateData[field];
        updated = true;
      }
    });

    if (updated) {
      await query.save();
    }

    res.json({
      success: true,
      message: 'Query updated successfully',
      query
    });
  } catch (error) {
    console.error('Error updating query details:', error);
    res.status(500).json({ success: false, message: 'Failed to update query', error: error.message });
  }
};

// Send query to user with enhanced data and real-time delivery
const sendQueryToUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { targetUserType } = req.body;

    const originalQuery = await Query.findById(id)
      .populate('user', 'name email userType uniqueId')
      .populate('product', 'name category pitchDeck');

    if (!originalQuery) {
      return res.status(404).json({ success: false, message: 'Query not found' });
    }

    // Find all users of the target type to send the query to
    const targetUsers = await User.find({ userType: targetUserType });
    
    if (targetUsers.length === 0) {
      return res.status(404).json({ success: false, message: `No ${targetUserType} users found` });
    }

    const receivedQueries = [];
    
    // Create individual queries for each target user
    for (const targetUser of targetUsers) {
      const receivedQuery = new Query({
        user: targetUser._id, // The query belongs to the target user now
        userType: targetUser.userType,
        subject: originalQuery.subject,
        message: originalQuery.adminApprovedText || originalQuery.message,
        category: originalQuery.category,
        priority: originalQuery.priority,
        status: 'new',
        approvalStatus: 'approved',
        product: originalQuery.product?._id,
        primaryIntent: originalQuery.primaryIntent,
        areasOfInterest: originalQuery.areasOfInterest,
        interestCategories: originalQuery.interestCategories,
        originalQuestion: originalQuery.originalQuestion,
        adminApprovedText: originalQuery.adminApprovedText,
        topicsSelected: originalQuery.topicsSelected,
        targetUserType: targetUserType,
        queryDirection: 'received',
        originalSender: originalQuery.user._id,
        sentTo: targetUserType,
        sentAt: new Date(),
        sentBy: req.user.id,
        originalQueryId: originalQuery._id
      });

      await receivedQuery.save();
      receivedQueries.push(receivedQuery);
    }

    // Update original query status
    originalQuery.sentTo = targetUserType;
    originalQuery.sentAt = new Date();
    originalQuery.status = 'responded';
    originalQuery.approvalStatus = targetUserType === 'Founder' ? 'sent_to_founder' : 'sent_to_investor';
    originalQuery.targetUserType = targetUserType;
    originalQuery.queryDirection = 'sent';
    originalQuery.recipientCount = receivedQueries.length;

    await originalQuery.save();
    
    // Emit real-time notification to target users
    try {
      if (global.io) {
        // Broadcast to all users of the target type
        global.io.to(`userType:${targetUserType}`).emit('query:received', {
          targetUserType,
          query: {
            _id: receivedQueries[0]._id,
            subject: receivedQueries[0].subject,
            message: receivedQueries[0].message,
            category: receivedQueries[0].category,
            priority: receivedQueries[0].priority,
            status: receivedQueries[0].status,
            createdAt: receivedQueries[0].createdAt,
            originalSender: originalQuery.user
          },
          message: `New query from ${originalQuery.user.name}: ${originalQuery.subject}`,
          timestamp: new Date().toISOString()
        });
        
        // Also send individual notifications to each target user
        for (const targetUser of targetUsers) {
          global.io.to(`user:${targetUser._id}`).emit('query:received', {
            targetUserType,
            query: {
              _id: receivedQueries.find(q => q.user.toString() === targetUser._id.toString())?._id,
              subject: receivedQueries[0].subject,
              message: receivedQueries[0].message,
              category: receivedQueries[0].category,
              priority: receivedQueries[0].priority,
              status: receivedQueries[0].status,
              createdAt: receivedQueries[0].createdAt,
              originalSender: originalQuery.user
            },
            message: `New query from ${originalQuery.user.name}: ${originalQuery.subject}`,
            timestamp: new Date().toISOString()
          });
        }
        
        console.log(`Real-time notification sent to ${targetUserType} users`);
      }
    } catch (wsError) {
      console.log('WebSocket notification failed:', wsError.message);
    }
    
    res.json({
      success: true,
      message: `Query sent to ${receivedQueries.length} ${targetUserType} users successfully`,
      originalQuery,
      receivedQueries: receivedQueries.length,
      targetUsers: targetUsers.length
    });
  } catch (error) {
    console.error('Error sending query to user:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to send query',
      error: error.message 
    });
  }
};

// Get sent queries (queries user has sent)
const getSentQueries = async (req, res) => {
  try {
    const userId = req.user.id;

    const queries = await Query.find({ 
      user: userId, 
      queryDirection: 'sent'
    })
      .populate('user', 'name email userType')
      .populate('product', 'name category pitchDeck.startupName')
      .populate('responses.respondedBy', 'name email userType')
      .populate('approvedBy', 'name email userType')
      .populate('sentBy', 'name email userType')
      .sort({ createdAt: -1 });

    res.json(queries);
  } catch (error) {
    console.error('Error fetching sent queries:', error);
    res.status(500).json({ message: 'Failed to fetch sent queries' });
  }
};

// Get received queries (queries user has received)
const getReceivedQueries = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const queries = await Query.find({ 
      queryDirection: 'received',
      targetUserType: user.userType
    })
      .populate('user', 'name email userType')
      .populate('originalSender', 'name email userType')
      .populate('product', 'name category pitchDeck.startupName')
      .populate('responses.respondedBy', 'name email userType')
      .sort({ createdAt: -1 });

    res.json(queries);
  } catch (error) {
    console.error('Error fetching received queries:', error);
    res.status(500).json({ message: 'Failed to fetch received queries' });
  }
};

// Approve query
const approveQuery = async (req, res) => {
  try {
    const { id } = req.params;
    const { queryType } = req.body;

    const query = await Query.findById(id);
    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    query.status = 'responded';
    query.approvalStatus = 'approved';
    query.approvedBy = req.user.id;
    query.approvedAt = new Date();

    // Add history entry
    query.history.push({
      action: 'approved',
      details: `Query approved and sent to ${queryType === 'investor' ? 'founder' : 'investor'}`,
      performedBy: req.user.name || 'Admin',
      timestamp: new Date()
    });

    await query.save();

    // Populate updated data
    await query.populate('user', 'name email userType');
    await query.populate('approvedBy', 'name email userType');

    res.json({
      message: 'Query approved successfully',
      query
    });
  } catch (error) {
    console.error('Error approving query:', error);
    res.status(500).json({ message: 'Failed to approve query' });
  }
};

// Reject query
const rejectQuery = async (req, res) => {
  try {
    const { id } = req.params;
    const { queryType } = req.body;

    const query = await Query.findById(id);
    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    query.status = 'closed';
    query.approvalStatus = 'rejected';
    query.approvedBy = req.user.id;
    query.approvedAt = new Date();

    // Add history entry
    query.history.push({
      action: 'rejected',
      details: `Query rejected with revision request`,
      performedBy: req.user.name || 'Admin',
      timestamp: new Date()
    });

    await query.save();

    // Populate updated data
    await query.populate('user', 'name email userType');
    await query.populate('approvedBy', 'name email userType');

    res.json({
      message: 'Query rejected successfully',
      query
    });
  } catch (error) {
    console.error('Error rejecting query:', error);
    res.status(500).json({ message: 'Failed to reject query' });
  }
};

// Get query history
const getQueryHistory = async (req, res) => {
  try {
    // Get queries with their embedded history
    const queries = await Query.find({})
      .populate('user', 'name email userType')
      .populate('sentBy', 'name email userType')
      .populate('approvedBy', 'name email userType')
      .sort({ updatedAt: -1 })
      .limit(200);

    const history = [];

    queries.forEach(query => {
      // Add embedded history items
      if (query.history && query.history.length > 0) {
        query.history.forEach(historyItem => {
          history.push({
            _id: historyItem._id,
            queryId: query._id,
            action: historyItem.action,
            details: historyItem.details,
            performedBy: historyItem.performedBy,
            timestamp: historyItem.timestamp
          });
        });
      } else {
        // Fallback: create basic history from query data
        history.push({
          _id: `${query._id}_created`,
          queryId: query._id,
          action: 'created',
          details: `Query "${query.subject}" created by ${query.user.name}`,
          performedBy: query.user.name,
          timestamp: query.createdAt
        });

        if (query.approvalStatus === 'approved' && query.approvedBy) {
          history.push({
            _id: `${query._id}_approved`,
            queryId: query._id,
            action: 'approved',
            details: `Query approved by admin`,
            performedBy: 'Admin',
            timestamp: query.approvedAt || query.updatedAt
          });
        }

        if (query.sentTo && query.sentAt) {
          history.push({
            _id: `${query._id}_sent`,
            queryId: query._id,
            action: 'sent',
            details: `Query sent to ${query.sentTo}`,
            performedBy: query.sentBy?.name || 'Admin',
            timestamp: query.sentAt
          });
        }
      }
    });

    // Sort by timestamp descending
    history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({ history });
  } catch (error) {
    console.error('Error fetching query history:', error);
    res.status(500).json({ message: 'Failed to fetch query history' });
  }
};

// Add response to query
const addQueryResponse = async (req, res) => {
  try {
    const { id } = req.params;
    const { response } = req.body;
    const respondedBy = req.user.id;

    const query = await Query.findById(id)
      .populate('user', 'name email userType')
      .populate('originalSender', 'name email userType');
      
    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    // Add response
    query.responses.push({
      response,
      respondedBy,
      respondedAt: new Date()
    });

    // Update status to responded if it's not already closed
    if (query.status !== 'closed') {
      query.status = 'responded';
    }

    // Add history entry
    query.history.push({
      action: 'responded',
      details: 'Response added to query',
      performedBy: req.user.name || 'Admin',
      timestamp: new Date()
    });

    await query.save();

    // Populate updated data
    await query.populate('responses.respondedBy', 'name email userType');

    // Send real-time notification to original sender if this is a received query
    if (query.queryDirection === 'received' && query.originalSender) {
      try {
        if (global.io) {
          global.io.to(`user:${query.originalSender._id}`).emit('query:response', {
            queryId: query._id,
            subject: query.subject,
            response: response,
            respondedBy: {
              name: req.user.name,
              userType: req.user.userType
            },
            timestamp: new Date().toISOString()
          });
          
          console.log(`Response notification sent to original sender: ${query.originalSender.name}`);
        }
      } catch (wsError) {
        console.log('WebSocket response notification failed:', wsError.message);
      }
    }

    res.json({
      message: 'Response added successfully',
      query
    });
  } catch (error) {
    console.error('Error adding response:', error);
    res.status(500).json({ message: 'Failed to add response' });
  }
};

// Delete query
const deleteQuery = async (req, res) => {
  try {
    const { id } = req.params;

    const query = await Query.findById(id);
    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    // Only allow deletion by the query owner or admin
    if (query.user.toString() !== req.user.id && req.user.userType !== 'SuperAdmin' && req.user.userType !== 'Admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Query.findByIdAndDelete(id);

    res.json({ message: 'Query deleted successfully' });
  } catch (error) {
    console.error('Error deleting query:', error);
    res.status(500).json({ message: 'Failed to delete query' });
  }
};

// Get received queries for investors (queries sent by founders)
const getReceivedQueriesForInvestor = async (req, res) => {
  try {
    const userId = req.user.id;

    // Verify user is an investor
    const user = await User.findById(userId);
    if (!user || !['Investor', 'Finance Investor', 'Knowledge Investor'].includes(user.userType)) {
      return res.status(403).json({ message: 'Access denied. Investor account required.' });
    }

    // Find queries where queryDirection is 'received' and targetUserType is 'Investor'
    const queries = await Query.find({
      queryDirection: 'received',
      targetUserType: 'Investor',
      approvalStatus: 'approved'
    })
      .populate('user', 'name email userType')
      .populate('originalSender', 'name email userType')
      .populate('product', 'name category pitchDeck.startupName')
      .populate('responses.respondedBy', 'name email userType')
      .sort({ createdAt: -1 });

    res.json(queries);
  } catch (error) {
    console.error('Error fetching received queries for investor:', error);
    res.status(500).json({ message: 'Failed to fetch received queries' });
  }
};

// Get received queries for founders (queries sent by investors)
const getReceivedQueriesForFounder = async (req, res) => {
  try {
    const userId = req.user.id;

    // Verify user is a founder
    const user = await User.findById(userId);
    if (!user || user.userType !== 'Founder') {
      return res.status(403).json({ message: 'Access denied. Founder account required.' });
    }

    // Find queries where queryDirection is 'received' and targetUserType is 'Founder'
    const queries = await Query.find({
      queryDirection: 'received',
      targetUserType: 'Founder',
      approvalStatus: 'approved'
    })
      .populate('user', 'name email userType')
      .populate('originalSender', 'name email userType')
      .populate('product', 'name category pitchDeck.startupName')
      .populate('responses.respondedBy', 'name email userType')
      .sort({ createdAt: -1 });

    res.json(queries);
  } catch (error) {
    console.error('Error fetching received queries for founder:', error);
    res.status(500).json({ message: 'Failed to fetch received queries' });
  }
};

// Get query statistics
const getQueryStats = async (req, res) => {
  try {
    const stats = await Query.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          new: { $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] } },
          responded: { $sum: { $cond: [{ $eq: ['$status', 'responded'] }, 1, 0] } },
          closed: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } }
        }
      }
    ]);

    const categoryStats = await Query.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      overview: stats[0] || { total: 0, new: 0, inProgress: 0, responded: 0, closed: 0 },
      categories: categoryStats
    });
  } catch (error) {
    console.error('Error fetching query stats:', error);
    res.status(500).json({ message: 'Failed to fetch query statistics' });
  }
};

export {
  getUserQueries,
  getFounderQueries,
  getInvestorQueries,
  createQuery,
  getAllQueries,
  updateQueryStatus,
  updateQueryDetails,
  sendQueryToUser,
  approveQuery,
  rejectQuery,
  getQueryHistory,
  addQueryResponse,
  deleteQuery,
  getQueryStats,
  getReceivedQueriesForInvestor,
  getReceivedQueriesForFounder,
  getSentQueries,
  getReceivedQueries
};