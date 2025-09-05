// API endpoints for meeting functionality

// Create Zoom meeting
export const createZoomMeeting = async (meetingData, token) => {
  try {
    const response = await fetch('/api/meetings/create-zoom', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(meetingData)
    });

    if (!response.ok) {
      throw new Error('Failed to create meeting');
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating Zoom meeting:', error);
    throw error;
  }
};

// Send meeting invite
export const sendMeetingInvite = async (inviteData, token) => {
  try {
    const response = await fetch('/api/meetings/send-invite', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(inviteData)
    });

    if (!response.ok) {
      throw new Error('Failed to send invite');
    }

    return await response.json();
  } catch (error) {
    console.error('Error sending meeting invite:', error);
    throw error;
  }
};