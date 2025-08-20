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