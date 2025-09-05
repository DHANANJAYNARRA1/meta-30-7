import mongoose from 'mongoose';

const querySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userType: {
    type: String,
    enum: ['Founder', 'Investor', 'Mentor', 'Admin', 'SuperAdmin'],
    required: true
  },
  // Product reference for queries
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: false
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['General', 'Technical', 'Financial', 'Legal', 'Marketing', 'Operations', 'Investment'],
    default: 'General'
  },
  // Interest categories for matching
  interestCategories: [{
    type: String,
    enum: ['Agritech', 'Healthtech', 'Fintech', 'Greentech', 'Hardware', 'Medtech', 'Edutech', 'Software', 'Other']
  }],
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['new', 'in-progress', 'responded', 'closed', 'approved', 'rejected', 'pending_review'],
    default: 'new'
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'sent_to_investor', 'sent_to_founder'],
    default: 'pending'
  },
  // Enhanced fields for admin management
  primaryIntent: {
    type: String,
    enum: ['Equity Investment', 'Debt Funding', 'Strategic Partnership', 'Clinical Trials', 'Technology Licensing', 'Acquisition Interest', 'Mentorship / Advisory', 'Other'],
  },
  otherIntent: {
    type: String,
    trim: true
  },
  areasOfInterest: [{
    type: String,
    enum: ['Financials & Valuation', 'Market Opportunity & Size', 'Team & Experience', 'Technology & IP', 'Product Roadmap', 'Customer Acquisition', 'Regulatory & Legal', 'Exit Strategy', 'Sustainability & ESG', 'Partnerships & Channels', 'Competitor Analysis']
  }],
  originalQuestion: {
    type: String,
    trim: true
  },
  adminApprovedText: {
    type: String,
    trim: true
  },
  topicsSelected: [{
    type: String,
    enum: ['Investment Criteria', 'Next Steps', 'Funding Strategy', 'Other']
  }],
  // Enhanced data storage for complete query information
  submissionData: {
    userInfo: {
      id: String,
      name: String,
      email: String,
      userType: String
    },
    productInfo: {
      id: String,
      name: String,
      category: String
    },
    submittedAt: Date
  },
  enhancedData: {
    queryId: String,
    subject: String,
    approvedMessage: String,
    category: String,
    primaryIntent: String,
    areasOfInterest: [String],
    interestCategories: [String],
    productInfo: mongoose.Schema.Types.Mixed,
    userInfo: mongoose.Schema.Types.Mixed,
    sentAt: Date
  },
  targetUserType: {
    type: String,
    enum: ['Founder', 'Investor']
  },
  // Send tracking fields
  sentTo: {
    type: String,
    enum: ['Founder', 'Investor']
  },
  sentAt: {
    type: Date
  },
  sentBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Query direction and segregation
  queryDirection: {
    type: String,
    enum: ['sent', 'received'],
    default: 'sent'
  },
  originalSender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Query'
  },
  recipientCount: {
    type: Number,
    default: 0
  },
  originalQueryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Query'
  },

  // History tracking
  history: [{
    _id: {
      type: String,
      default: () => new mongoose.Types.ObjectId().toString()
    },
    action: {
      type: String,
      enum: ['created', 'approved', 'rejected', 'sent', 'edited', 'responded', 'closed'],
      required: true
    },
    details: {
      type: String,
      required: true
    },
    performedBy: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
    type: Date
  },
  sentToUserType: {
    type: String,
    enum: ['Founder', 'Investor']
  },
  responses: [{
    response: {
      type: String,
      required: true
    },
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    respondedAt: {
      type: Date,
      default: Date.now
    }
  }],
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  tags: [String],
  isRead: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for better query performance
querySchema.index({ user: 1, createdAt: -1 });
querySchema.index({ status: 1, priority: 1 });
querySchema.index({ category: 1 });
querySchema.index({ sentTo: 1 });
querySchema.index({ queryDirection: 1, targetUserType: 1 });
querySchema.index({ 'history.timestamp': -1 });

// Pre-save middleware to add history entry for new queries
querySchema.pre('save', function(next) {
  if (this.isNew) {
    this.history.push({
      action: 'created',
      details: `Query created by ${this.userType}`,
      performedBy: this.userType,
      timestamp: new Date()
    });
  }
  next();
});

export default mongoose.model('Query', querySchema);