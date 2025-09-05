import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';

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

// Email service
const sendEmail = async (email, meetingData) => {
  try {
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@metavertex.com',
      to: email,
      subject: `🎥 Meeting Invitation: ${meetingData.topic}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0;">🎥 You're Invited!</h1>
          </div>
          
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #333;">${meetingData.topic}</h2>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>📅 Date & Time:</strong> ${new Date(meetingData.start_time).toLocaleString()}</p>
              <p><strong>⏱️ Duration:</strong> ${meetingData.duration} minutes</p>
              <p><strong>🆔 Meeting ID:</strong> ${meetingData.meeting_id}</p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${meetingData.join_url}" 
                 style="background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                🚀 Join Meeting Now
              </a>
            </div>
            
            <div style="background: #e3f2fd; padding: 15px; border-radius: 5px;">
              <p style="margin: 0; color: #1976d2; font-size: 14px;">
                <strong>📝 Note:</strong> Click the link above to join. No registration required!
              </p>
            </div>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to: ${email}`);
    return true;
  } catch (error) {
    console.error('❌ Email error:', error.message);
    return false;
  }
};

// Generate meeting ID
const generateMeetingId = () => Math.random().toString(36).substr(2, 9).toUpperCase();

// Create meeting endpoint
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
    
    // Send emails
    const meetingData = {
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      meeting_id: meeting.meeting_id,
      join_url: meeting.join_url
    };
    
    let emailsSent = 0;
    for (const email of emails) {
      const sent = await sendEmail(email, meetingData);
      if (sent) emailsSent++;
    }
    
    res.json({
      success: true,
      meeting: {
        id: meeting.meeting_id,
        topic: meeting.topic,
        start_time: meeting.start_time,
        duration: meeting.duration,
        join_url: meeting.join_url
      },
      emails_sent: emailsSent,
      message: `Meeting created! Invites sent to ${emailsSent}/${emails.length} recipients`
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get meeting details
app.get('/api/zoom/meetings/:meetingId', async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ meeting_id: req.params.meetingId });
    
    if (!meeting) {
      return res.status(404).json({ error: 'Meeting not found' });
    }
    
    res.json({
      id: meeting.meeting_id,
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      join_url: meeting.join_url,
      status: meeting.status,
      can_join: true
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: '✅ Zoom server is working!', timestamp: new Date() });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'Zoom Meeting Server' });
});

// Start server
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`🚀 Zoom Meeting Server running on port ${PORT}`);
  console.log(`📧 Email configured: ${process.env.EMAIL_USER || 'Not configured'}`);
  console.log(`🔗 Test at: http://localhost:${PORT}/api/test`);
});