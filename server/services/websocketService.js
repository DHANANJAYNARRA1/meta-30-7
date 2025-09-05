import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Store active connections
const activeConnections = new Map();

// Initialize WebSocket server
const initializeWebSocketServer = (server) => {
  const io = new Server(server, {
    cors: {
      origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5001'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      let token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication error: Token not provided'));
      }

      // Remove Bearer prefix if present
      if (token.startsWith('Bearer ')) {
        token = token.slice(7); // Remove 'Bearer ' (7 characters)
      }

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }
      
      // Attach user to socket
      socket.user = user;
      next();
    } catch (error) {
      console.error('WebSocket authentication error:', error);
      next(new Error('Authentication error: ' + error.message));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.user._id})`);
    
    // Store user connection
    activeConnections.set(socket.user._id.toString(), socket.id);
    
    // Join user to their personal room
    socket.join(`user:${socket.user._id}`);
    
    // Join user to their user type room
    socket.join(`userType:${socket.user.userType}`);
    
    // Send welcome message
    socket.emit('welcome', {
      message: `Welcome ${socket.user.name}!`,
      userId: socket.user._id
    });
    
    // Handle chat messages
    socket.on('chat:message', async (data) => {
      try {
        const { recipientId, message } = data;
        
        if (!recipientId || !message) {
          socket.emit('error', { message: 'Recipient ID and message are required' });
          return;
        }
        
        // Create message object
        const messageObj = {
          senderId: socket.user._id,
          senderName: socket.user.name,
          recipientId,
          message,
          timestamp: new Date().toISOString()
        };
        
        // Send to recipient if online
        if (activeConnections.has(recipientId)) {
          io.to(`user:${recipientId}`).emit('chat:message', messageObj);
        }
        
        // Always send back to sender for confirmation
        socket.emit('chat:message:sent', messageObj);
        
        // In a real app, you would save the message to the database here
      } catch (error) {
        console.error('Error handling chat message:', error);
        socket.emit('error', { message: 'Error sending message' });
      }
    });
    
    // Handle notifications
    socket.on('notification:subscribe', (data) => {
      const { topics } = data;
      
      if (Array.isArray(topics)) {
        topics.forEach(topic => {
          socket.join(`topic:${topic}`);
        });
        socket.emit('notification:subscribed', { topics });
      }
    });
    
    // Handle real-time updates for product interest
    socket.on('product:interest', async (data) => {
      try {
        const { productId, action } = data;

        // Broadcast to ALL connected users for real-time likes count updates
        io.emit('product:interest:update', {
          productId,
          action,
          user: {
            id: socket.user._id,
            name: socket.user.name,
            userType: socket.user.userType
          },
          timestamp: new Date().toISOString()
        });

        // Also broadcast to admin users for admin dashboard updates
        io.to('userType:Admin').to('userType:SuperAdmin').emit('product:interest:admin', {
          productId,
          action,
          user: {
            id: socket.user._id,
            name: socket.user.name,
            userType: socket.user.userType
          },
          timestamp: new Date().toISOString()
        });

        // In a real app, you would save this interest to the database
      } catch (error) {
        console.error('Error handling product interest:', error);
        socket.emit('error', { message: 'Error processing product interest' });
      }
    });
    
    // Handle user activity broadcasting
    socket.on('user_activity', async (data) => {
      try {
        // Broadcast activity to admin and superadmin users
        io.to('userType:Admin').to('userType:SuperAdmin').emit('user_activity', {
          ...data,
          user: {
            id: socket.user._id,
            name: socket.user.name,
            userType: socket.user.userType
          },
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Error broadcasting user activity:', error);
        socket.emit('error', { message: 'Error broadcasting activity' });
      }
    });
    
    // Handle query notifications
    socket.on('query:received', (data) => {
      try {
        // Broadcast to users of the target type
        io.to(`userType:${data.targetUserType}`).emit('query:received', {
          ...data,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Error broadcasting query notification:', error);
      }
    });
    
    // Handle query responses
    socket.on('query:response', (data) => {
      try {
        // Send response to the original query sender
        if (data.originalSenderId) {
          io.to(`user:${data.originalSenderId}`).emit('query:response', {
            ...data,
            timestamp: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error('Error sending query response:', error);
      }
    });
    
    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name} (${socket.user._id})`);
      activeConnections.delete(socket.user._id.toString());
      
      // Update user's last active timestamp in database
      User.findByIdAndUpdate(
        socket.user._id,
        { lastActive: new Date() },
        { new: true }
      ).catch(err => console.error('Error updating last active status:', err));
    });
  });

  // Broadcast function for server-initiated messages
  const broadcast = (event, data, room = null) => {
    if (room) {
      io.to(room).emit(event, data);
    } else {
      io.emit(event, data);
    }
  };

  // Send to specific user
  const sendToUser = (userId, event, data) => {
    const socketId = activeConnections.get(userId.toString());
    if (socketId) {
      io.to(socketId).emit(event, data);
      return true;
    }
    return false;
  };

  // Return public methods
  return {
    io,
    broadcast,
    sendToUser,
    getActiveUsers: () => Array.from(activeConnections.keys())
  };
};

export default initializeWebSocketServer;