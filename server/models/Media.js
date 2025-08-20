import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    type: {
      type: String,
      enum: ['image', 'video', 'document', 'audio'],
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    filePath: {
      type: String,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    title: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: ''
    },
    isPublic: {
      type: Boolean,
      default: false
    },
    tags: {
      type: [String],
      default: []
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

// Indexes for faster queries
mediaSchema.index({ userId: 1 });
mediaSchema.index({ type: 1 });
mediaSchema.index({ isPublic: 1 });
mediaSchema.index({ tags: 1 });

const Media = mongoose.model('Media', mediaSchema);

export default Media;