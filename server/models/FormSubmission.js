import mongoose from 'mongoose';

const formSubmissionSchema = new mongoose.Schema(
  {
    formType: {
      type: String,
      enum: ['contact', 'feedback', 'application', 'newsletter', 'support', 'other'],
      required: true
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null // Null for anonymous submissions
    },
    status: {
      type: String,
      enum: ['new', 'in_progress', 'completed', 'rejected'],
      default: 'new'
    },
    ipAddress: {
      type: String,
      default: ''
    },
    userAgent: {
      type: String,
      default: ''
    },
    notes: {
      type: String,
      default: ''
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Indexes for faster queries
formSubmissionSchema.index({ formType: 1 });
formSubmissionSchema.index({ submittedBy: 1 });
formSubmissionSchema.index({ status: 1 });
formSubmissionSchema.index({ createdAt: -1 });
formSubmissionSchema.index({ assignedTo: 1 });

const FormSubmission = mongoose.model('FormSubmission', formSubmissionSchema);

export default FormSubmission;