// @ts-ignore
import io from 'socket.io-client';

export class WebSocketClient {
  constructor(url = '') {
    this.socket = null;
    this.listeners = new Map();
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000; // 3 seconds
    this.connectionPromise = null;
    this.url = url;
    
    // Default to environment variable if available
    if (!url) {
      this.url = typeof window !== 'undefined' && window.location ? window.location.origin : 'http://localhost:5001';
    }
  }
  
  /**
   * Connect to the WebSocket server
   * @param token JWT token for authentication
   * @returns Promise that resolves when connected
   */
  connect(token) {
    // If already connecting, return the existing promise
    if (this.connectionPromise) {
      return this.connectionPromise;
    }
    
    // If already connected, return a resolved promise with the socket
    if (this.socket && this.socket.connected) {
      return Promise.resolve(this.socket);
    }
    
    // Ensure token is properly formatted
    if (token && !token.startsWith('Bearer ')) {
      token = `Bearer ${token}`;
    }
    
    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        // Disconnect existing socket if any
        if (this.socket) {
          this.socket.disconnect();
          this.socket = null;
        }
        
        console.log('Connecting to WebSocket with token:', token ? 'Token provided' : 'No token');
        
        // Create new socket connection
        this.socket = io(this.url, {
          auth: { token },
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectDelay,
          timeout: 30000, // Reduced timeout to 30 seconds for faster feedback
          transports: ['websocket', 'polling'], // Try WebSocket first, fallback to polling
          forceNew: true, // Force a new connection
          autoConnect: true // Automatically connect
        });
        
        this.socket.on('connect', () => {
          console.log('WebSocket connected successfully');
          this.reconnectAttempts = 0;
          this.notifyListeners('connection', { status: 'connected' });
          resolve(this.socket);
        });
        
        this.socket.on('connect_error', (error) => {
          console.error('WebSocket connection error:', error);
          this.notifyListeners('error', { type: 'connect_error', error });
          
          this.reconnectAttempts++;
          if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            console.error('Max reconnection attempts reached');
            this.connectionPromise = null;
            reject(new Error('Failed to connect to WebSocket server after multiple attempts'));
          }
        });
        
        this.socket.on('disconnect', (reason) => {
          console.log('WebSocket disconnected:', reason);
          this.notifyListeners('connection', { status: 'disconnected', reason });
          
          if (reason === 'io server disconnect') {
            // The server has forcefully disconnected the socket
            console.log('Server disconnected the socket, attempting to reconnect...');
            this.socket.connect();
          } else if (reason === 'io client disconnect') {
            // If the socket was manually disconnected, don't auto-reconnect
            this.connectionPromise = null;
          }
        });
        
        // Handle authentication errors
        this.socket.on('auth_error', (error) => {
          console.error('WebSocket authentication error:', error);
          this.notifyListeners('error', { type: 'auth_error', error });
          this.connectionPromise = null;
          reject(new Error('Authentication failed: ' + (error.message || 'Unknown error')));
        });
        
        // Handle custom events
        this.socket.on('notification', (data) => {
          this.notifyListeners('notification', data);
        });
        
        this.socket.on('message', (data) => {
          this.notifyListeners('message', data);
        });
        
        this.socket.on('user_activity', (data) => {
          this.notifyListeners('user_activity', data);
        });
        
        // Set a connection timeout
        const connectionTimeout = setTimeout(() => {
          if (this.socket && !this.socket.connected) {
            console.error('WebSocket connection timeout - server may be unavailable');
            // Don't disconnect, just log the error and resolve with current socket
            // This allows the application to continue functioning even without WebSocket
            clearTimeout(connectionTimeout);
            this.connectionPromise = null;
            
            // Attempt to reconnect one more time before resolving
            this.socket.connect();
            
            // Set a shorter timeout for the reconnection attempt
            setTimeout(() => {
              // Resolve instead of reject to prevent uncaught promise errors
              // This allows the application to continue functioning even without WebSocket
              console.log('Resolving WebSocket connection promise despite timeout');
              // Check if socket is null before resolving to fix TypeScript error
              resolve(this.socket || io(this.url));
            }, 3000); // Give it 3 more seconds to try connecting
          }
        }, 30000); // 30 seconds timeout - reduced for faster feedback
        
        // Clear timeout on connect or error
        this.socket.on('connect', () => clearTimeout(connectionTimeout));
        this.socket.on('connect_error', () => clearTimeout(connectionTimeout));
        
      } catch (error) {
        console.error('Error initializing WebSocket:', error);
        this.connectionPromise = null;
        reject(error);
      }
    });
    
    return this.connectionPromise;
  }
  
  /**
   * Disconnect from the WebSocket server
   */
  disconnect() {
    if (this.socket) {
      // Remove all listeners before disconnecting
      if (this.socket.connected) {
        this.socket.removeAllListeners();
      }
      this.socket.disconnect();
      this.socket = null;
    }
    this.connectionPromise = null;
    this.reconnectAttempts = 0;
    console.log('WebSocket disconnected by client');
  }
  
  /**
   * Send a message to the server
   * @param event Event name
   * @param data Data to send
   * @returns Promise that resolves when the message is acknowledged
   */
  emit(event, data) {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.socket.connected) {
        reject(new Error('WebSocket not connected'));
        return;
      }
      
      this.socket.emit(event, data, (response) => {
        if (response && response.error) {
          reject(new Error(response.error));
        } else {
          resolve(response);
        }
      });
    });
  }
  
  /**
   * Subscribe to chat messages
   * @param callback Function to call when a message is received
   * @returns Unsubscribe function
   */
  subscribeToChat(callback) {
    return this.on('chat:message', callback);
  }
  
  /**
   * Subscribe to notifications
   * @param topics Array of topics to subscribe to
   * @param callback Function to call when a notification is received
   * @returns Unsubscribe function
   */
  subscribeToNotifications(topics, callback) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('notification:subscribe', { topics });
    }
    
    return this.on('notification', callback);
  }
  
  /**
   * Subscribe to product interest updates
   * @param callback Function to call when an update is received
   * @returns Unsubscribe function
   */
  subscribeToProductInterest(callback) {
    return this.on('product:interest:update', callback);
  }
  
  /**
   * Send a chat message
   * @param recipientId Recipient user ID
   * @param message Message text
   * @returns Promise that resolves when message is sent
   */
  sendChatMessage(recipientId, message) {
    return this.emit('chat:message', { recipientId, message });
  }
  
  /**
   * Register interest in a product
   * @param productId Product ID
   * @param action Interest action (view, inquire, etc.)
   * @returns Promise that resolves when interest is registered
   */
  registerProductInterest(productId, action) {
    return this.emit('product:interest', { productId, action });
  }
  
  /**
   * Register a listener for an event
   * @param event Event name
   * @param callback Function to call when the event is received
   */
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
      
      // Add socket listener if this is the first callback for this event
      if (this.socket) {
        this.socket.on(event, (data) => {
          this.notifyListeners(event, data);
        });
      }
    }
    this.listeners.get(event).add(callback);
    
    return () => this.off(event, callback);
  }
  
  /**
   * Remove a listener for an event
   * @param event Event name
   * @param callback Function to remove
   */
  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }
  
  /**
   * Notify all listeners of an event
   * @param event Event name
   * @param data Data to pass to listeners
   */
  notifyListeners(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} listener:`, error);
        }
      });
    }
  }
  
  /**
   * Check if the WebSocket is connected
   * @returns True if connected
   */
  isConnected() {
    return this.socket && this.socket.connected;
  }
}

// Create a singleton instance
const websocketClient = new WebSocketClient();
export default websocketClient;