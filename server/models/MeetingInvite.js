import mongoose from 'mongoose';

const meetingInviteSchema = new mongoose.Schema({
  meeting_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Meeting',
    required: true
  },
  invitee_email: {
    type: String,
    required: true
  },
  invitee_user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Not all invitees may be registered users
  },
  invited_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined', 'joined'],
    default: 'pending'
  },
  responded_at: {
    type: Date
  },
  joined_at: {
    type: Date
  }
}, {
  timestamps: true
});

export default mongoose.model('MeetingInvite', meetingInviteSchema);