import nodemailer from 'nodemailer';

// Create email transporter
const createTransporter = () => {
  try {
    return nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
      }
    });
  } catch (error) {
    console.error('Failed to create email transporter:', error);
    return null;
  }
};

// Send meeting invitation email
export const sendMeetingInvite = async (email, meetingData) => {
  try {
    const transporter = createTransporter();
    
    if (!transporter) {
      console.warn('Email transporter not available, skipping email send');
      return false;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@metavertex.com',
      to: email,
      subject: `🎥 Meeting Invitation: ${meetingData.topic}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 600;">🎥 You're Invited!</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Join our meeting</p>
          </div>
          
          <div style="padding: 40px 30px; background: #f8f9fa;">
            <h2 style="color: #333; margin-bottom: 25px; font-size: 24px; text-align: center;">${meetingData.topic}</h2>
            
            <div style="background: white; padding: 25px; border-radius: 12px; margin-bottom: 25px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
              <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <span style="font-size: 18px; margin-right: 10px;">👤</span>
                <span><strong>Host:</strong> ${meetingData.host}</span>
              </div>
              <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <span style="font-size: 18px; margin-right: 10px;">📅</span>
                <span><strong>Date & Time:</strong> ${new Date(meetingData.start_time).toLocaleString()}</span>
              </div>
              <div style="display: flex; align-items: center; margin-bottom: 15px;">
                <span style="font-size: 18px; margin-right: 10px;">⏱️</span>
                <span><strong>Duration:</strong> ${meetingData.duration} minutes</span>
              </div>
              <div style="display: flex; align-items: center;">
                <span style="font-size: 18px; margin-right: 10px;">🔗</span>
                <span><strong>Meeting ID:</strong> <code style="background: #f1f3f4; padding: 2px 6px; border-radius: 4px; font-family: monospace;">${meetingData.meeting_id}</code></span>
              </div>
            </div>
            
            <div style="text-align: center; margin: 35px 0;">
              <a href="${meetingData.join_url}" 
                 style="background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; padding: 18px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block; font-size: 16px; box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3); transition: all 0.3s ease;">
                🚀 Join Meeting Now
              </a>
            </div>
            
            ${meetingData.description ? `
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-top: 25px; border-left: 4px solid #6c757d;">
              <h4 style="margin: 0 0 10px 0; color: #495057; font-size: 16px;">📝 Meeting Description:</h4>
              <p style="margin: 0; color: #6c757d; line-height: 1.6;">${meetingData.description}</p>
            </div>
            ` : ''}
            
            <div style="background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%); padding: 20px; border-radius: 8px; margin-top: 25px; border-left: 4px solid #2196F3;">
              <h4 style="margin: 0 0 10px 0; color: #1976d2; font-size: 16px;">📋 How to Join:</h4>
              <ul style="margin: 0; padding-left: 20px; color: #555; line-height: 1.6;">
                <li><strong>Registered Users:</strong> Click the link above and login to your account</li>
                <li><strong>Guest Users:</strong> Click the link and enter your email address to join</li>
                <li><strong>Alternative:</strong> Copy the meeting ID and join manually from your dashboard</li>
              </ul>
            </div>
            
            <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin-top: 20px; border-left: 4px solid #ffc107;">
              <p style="margin: 0; color: #856404; font-size: 14px;">
                <strong>⚠️ Important:</strong> No registration required! Anyone with this link can join the meeting.
              </p>
            </div>
          </div>
          
          <div style="background: #333; color: white; padding: 25px; text-align: center; border-radius: 0 0 12px 12px;">
            <p style="margin: 0; font-size: 14px; opacity: 0.8;">
              This invitation was sent from MetaVertex Platform<br>
              <span style="font-size: 12px;">Meeting Link: ${meetingData.join_url}</span>
            </p>
          </div>
        </div>
      `
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`Meeting invite sent to: ${email}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};