import mongoose from 'mongoose';

const productInterestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      enum: ['Platform', 'External', 'Referral', 'Other'],
      default: 'Platform',
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Progress', 'Converted', 'Declined'],
      default: 'New',
    },
    // Query approval workflow fields
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'sent_to_investor', 'sent_to_founder'],
      default: 'pending',
    },
    // Investor-specific fields
    primaryIntent: {
      type: String,
      enum: ['Equity Investment', 'Debt Funding', 'Other'],
    },
    otherIntent: {
      type: String,
    },
    areasOfInterest: [{
      type: String,
      enum: ['Financials & Valuation', 'Technology & IP', 'Customer Acquisition'],
    }],
    // Founder-specific fields
    topicsSelected: {
      type: String,
      enum: ['Investment Criteria', 'Next Steps'],
    },
    // Common fields
    originalQuestion: {
      type: String,
    },
    adminApprovedText: {
      type: String,
    },
    rejectionReason: {
      type: String,
    },
    // Approval tracking
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    rejectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    rejectedAt: {
      type: Date,
    },
    // Sending tracking
    sentToInvestorBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    sentToInvestorAt: {
      type: Date,
    },
    sentToFounderBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    sentToFounderAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster queries
productInterestSchema.index({ user: 1 });
productInterestSchema.index({ product: 1 });
productInterestSchema.index({ category: 1 });
productInterestSchema.index({ createdAt: -1 });

const ProductInterest = mongoose.model('ProductInterest', productInterestSchema);

export default ProductInterest;