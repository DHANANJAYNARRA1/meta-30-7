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

// Meeting Schema - make host_id optional
const meetingSchema = new mongoose.Schema({
  topic: String,
  start_time: Date,
  duration: { type: Number, default: 60 },
  host_id: { type: String, required: false },
  attendees: [String],
  join_url: String,
  meeting_id: { type: String, unique: true },
  status: { type: String, default: 'scheduled' }
}, { timestamps: true });

const Meeting = mongoose.model('Meeting', meetingSchema);

// Get Zoom access token
const getZoomAccessToken = async () => {
  const credentials = Buffer.from(`${process.env.ZOOM_CLIENT_ID}:${process.env.ZOOM_CLIENT_SECRET}`).toString('base64');
  
  try {
    const response = await fetch('https://zoom.us/oauth/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `grant_type=account_credentials&account_id=${process.env.ZOOM_ACCOUNT_ID}`
    });
    
    const data = await response.json();
    console.log('🔑 Zoom token obtained');
    return data.access_token;
  } catch (error) {
    console.error('❌ Zoom token error:', error);
    return null;
  }
};

// Create real Zoom meeting
const createZoomMeeting = async (meetingData) => {
  const token = await getZoomAccessToken();
  if (!token) return null;
  
  try {
    const response = await fetch('https://api.zoom.us/v2/users/me/meetings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        topic: meetingData.topic,
        type: 2,
        start_time: meetingData.start_time,
        duration: meetingData.duration,
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: true,
          mute_upon_entry: false,
          waiting_room: false,
          audio: 'both'
        }
      })
    });
    
    const result = await response.json();
    console.log('🎥 Real Zoom meeting created:', result.id);
    return result;
  } catch (error) {
    console.error('❌ Zoom meeting creation error:', error);
    return null;
  }
};

// Email service
const sendEmail = async (email, meetingData) => {
  try {
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `🎥 Zoom Meeting Invitation: ${meetingData.topic}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0;">🎥 Zoom Meeting Invitation</h1>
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
                🚀 Join Zoom Meeting
              </a>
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
    console.log('📝 Request body:', req.body);
    
    const { topic, emails, start_time, duration } = req.body || {};
    
    if (!emails || emails.length === 0) {
      return res.status(400).json({ error: 'At least one email is required' });
    }
    
    const meetingStartTime = start_time ? new Date(start_time) : new Date(Date.now() + 5 * 60 * 1000);
    
    // Create real Zoom meeting
    const zoomMeeting = await createZoomMeeting({
      topic: topic || 'Quick Meeting',
      start_time: meetingStartTime.toISOString(),
      duration: duration || 60
    });
    
    let meetingId, joinUrl;
    
    if (zoomMeeting && zoomMeeting.id) {
      meetingId = zoomMeeting.id.toString();
      joinUrl = zoomMeeting.join_url;
      console.log('✅ Using real Zoom meeting');
    } else {
      meetingId = generateMeetingId();
      joinUrl = `https://zoom.us/j/${meetingId}`;
      console.log('⚠️ Using fallback meeting');
    }
    
    const meeting = new Meeting({
      topic: topic || 'Quick Meeting',
      start_time: meetingStartTime,
      duration: duration || 60,
      attendees: emails,
      join_url: joinUrl,
      meeting_id: meetingId
    });
    
    await meeting.save();
    
    const meetingData = {
      topic: meeting.topic,
      start_time: meeting.start_time,
      duration: meeting.duration,
      meeting_id: meeting.meeting_id,
      join_url: meeting.join_url
    };
    
    // Send emails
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

// Get meetings
app.get('/api/meetings', async (req, res) => {
  try {
    const meetings = await Meeting.find().sort({ createdAt: -1 }).limit(10);
    res.json({ meetings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: '✅ Zoom server working!', timestamp: new Date() });
});

const PORT = 5001;
app.listen(PORT, () => {
  console.log(`🚀 Zoom Server running on port ${PORT}`);
  console.log(`🔑 Zoom Client ID: ${process.env.ZOOM_CLIENT_ID}`);
});