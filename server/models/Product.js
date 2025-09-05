import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    imageUrl: {
      type: String,
      default: ''
    },
    logoUrl: {
      type: String,
      default: ''
    },
    detailImageUrl: {
      type: String,
      default: ''
    },
    features: {
      type: [String],
      default: []
    },
    price: {
      type: String,
      default: 'Contact for pricing'
    },
    pitchDeckUrl: {
      type: String,
      default: ''
    },
    // Pitch Deck Information
    pitchDeck: {
      startupName: { type: String, default: '' },
      tagline: { type: String, default: '' },
      contactInfo: { type: String, default: '' },
      problem: { type: String, default: '' },
      solution: { type: String, default: '' },
      marketOpportunity: { type: String, default: '' },
      businessModel: { type: String, default: '' },
      traction: { type: String, default: '' },
      competitiveLandscape: { type: String, default: '' },
      goToMarketStrategy: { type: String, default: '' },
      financials: { type: String, default: '' },
      team: { type: String, default: '' },
      fundingAsk: { type: String, default: '' },
      vision: { type: String, default: '' },
      roundType: {
        type: String,
        enum: ['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Bridge', 'Other'],
        default: ''
      },
      documents: {
        type: Map,
        of: String,
        default: new Map()
      }
    },
    isActive: {
      type: Boolean,
      default: true
    },
    viewCount: {
      type: Number,
      default: 0
    },
    interestCount: {
      type: Number,
      default: 0
    },
    likeCount: {
      type: Number,
      default: 0
    },
    likedBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false
    }
  },
  {
    timestamps: true
  }
);

// Index for faster queries
productSchema.index({ category: 1 });
productSchema.index({ name: 'text', description: 'text' });

const Product = mongoose.model('Product', productSchema);

export default Product;