import mongoose from 'mongoose';

const meetingSchema = new mongoose.Schema({
  topic: {
    type: String,
    required: true
  },
  start_time: {
    type: Date,
    required: true
  },
  duration: {
    type: Number,
    default: 60
  },
  host_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  creator_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participant_ids: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  attendees: [{
    type: String
  }],
  join_url: {
    type: String,
    required: true
  },
  meeting_id: {
    type: String,
    required: true,
    unique: true
  },
  // Zoom-specific fields
  zoom_meeting_id: {
    type: Number,
    required: false
  },
  zoom_uuid: {
    type: String,
    required: false
  },
  zoom_password: {
    type: String,
    required: false
  },
  status: {
    type: String,
    enum: ['scheduled', 'started', 'ended', 'waiting'],
    default: 'scheduled'
  },
  description: {
    type: String,
    default: ''
  },
  link: {
    type: String,
    required: false
  }
}, {
  timestamps: true
});

export default mongoose.model('Meeting', meetingSchema);