import Message from '../models/Message.js';

// @desc    Create a new message
// @route   POST /api/messages/send
// @access  Public
export const sendMessage = async (req, res) => {
  const { name, email, message, type } = req.body;

  if (!name || !email || !message || !type) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const newMessage = new Message({
      name,
      email,
      message,
      type,
    });

    const savedMessage = await newMessage.save();

    res.status(201).json({ message: 'Message sent successfully!', data: savedMessage });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};