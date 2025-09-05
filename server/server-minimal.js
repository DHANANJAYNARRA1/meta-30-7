import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// Meeting Schema
const meetingSchema = new mongoose.Schema({
  topic: String,
  start_time: Date,
  duration: { type: Number, default: 60 },
  attendees: [String],
  join_url: String,
  meeting_id: { type: String, unique: true },
  status: { type: String, default: 'scheduled' }
}, { timestamps: true });

const Meeting = mongoose.model('Meeting', meetingSchema);

// Generate meeting ID
const generateMeetingId = () => Math.random().toString(36).substr(2, 9);

// Quick create meeting endpoint
app.post('/api/zoom/meetings/quick-create', async (req, res) => {
  try {
    const { topic, emails, start_time, duration } = req.body;
    
    if (!emails || emails.length === 0) {
      return res.status(400).json({ error: 'At least one email is required' });
    }
    
    const meetingId = generateMeetingId();
    const joinUrl = `http://localhost:5173/#/meeting/${meetingId}`;
    
    const meeting = new Meeting({
      topic: topic || 'Quick Meeting',
      start_time: start_time ? new Date(start_time) : new Date(Date.now() + 5 * 60 * 1000),
      duration: duration || 60,
      attendees: emails,
      join_url: joinUrl,
      meeting_id: meetingId
    });
    
    await meeting.save();
    
    // Simulate email sending (replace with real email service)
    console.log(`📧 Simulating emails sent to: ${emails.join(', ')}`);
    
    res.json({
      success: true,
      meeting: {
        id: meeting.meeting_id,
        topic: meeting.topic,
        start_time: meeting.start_time,
        duration: meeting.duration,
        join_url: meeting.join_url
      },
      emails_sent: emails.length,
      message: `Meeting created and invites sent to ${emails.length} recipients`
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working!' });
});

// Start server
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`🚀 Minimal server running on port ${PORT}`);
});