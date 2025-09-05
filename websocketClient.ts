import { io, Socket } from 'socket.io-client';

class WebSocketClient {
  private socket: Socket | null = null;
  private token: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private eventListeners: Map<string, Function[]> = new Map();

  constructor() {
    // Initialize event listeners map
    this.eventListeners = new Map();
  }

  // Connect to WebSocket server
  async connect(authToken: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.token = authToken;
        
        // Disconnect existing connection if any
        if (this.socket) {
          this.socket.disconnect();
        }

        // Create new connection
        this.socket = io('http://localhost:5001', {
          auth: {
            token: authToken
          },
          transports: ['websocket', 'polling'],
          timeout: 10000,
          forceNew: true
        });

        // Connection successful
        this.socket.on('connect', () => {
          console.log('WebSocket connected successfully');
          this.reconnectAttempts = 0;
          resolve();
        });

        // Connection error
        this.socket.on('connect_error', (error) => {
          console.error('WebSocket connection error:', error);
          reject(error);
        });

        // Handle disconnection
        this.socket.on('disconnect', (reason) => {
          console.log('WebSocket disconnected:', reason);
          
          // Attempt to reconnect if not manually disconnected
          if (reason !== 'io client disconnect' && this.reconnectAttempts < this.maxReconnectAttempts) {
            setTimeout(() => {
              this.reconnectAttempts++;
              console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
              if (this.token) {
                this.connect(this.token).catch(console.error);
              }
            }, this.reconnectDelay * this.reconnectAttempts);
          }
        });

        // Handle welcome message
        this.socket.on('welcome', (data) => {
          console.log('WebSocket welcome:', data);
        });

        // Handle errors
        this.socket.on('error', (error) => {
          console.error('WebSocket error:', error);
        });

        // Set up default event handlers
        this.setupDefaultHandlers();

      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        reject(error);
      }
    });
  }

  // Set up default event handlers
  private setupDefaultHandlers(): void {
    if (!this.socket) return;

    // Handle query notifications
    this.socket.on('query:received', (data) => {
      console.log('New query received:', data);
      this.emit('query:received', data);
      
      // Show browser notification if supported
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('New Query Received', {
          body: data.message || 'You have received a new query',
          icon: '/favicon.ico'
        });
      }
    });

    // Handle query responses
    this.socket.on('query:response', (data) => {
      console.log('Query response received:', data);
      this.emit('query:response', data);
      
      // Show browser notification
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Query Response', {
          body: `Response to your query: ${data.subject}`,
          icon: '/favicon.ico'
        });
      }
    });

    // Handle product interest updates
    this.socket.on('product:interest:update', (data) => {
      console.log('Product interest update:', data);
      this.emit('product:interest:update', data);
    });

    // Handle user activity updates (for admin dashboards)
    this.socket.on('user_activity', (data) => {
      console.log('User activity update:', data);
      this.emit('user_activity', data);
    });
  }

  // Add event listener
  on(event: string, callback: Function): () => void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    
    const listeners = this.eventListeners.get(event)!;
    listeners.push(callback);

    // Return unsubscribe function
    return () => {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }

  // Remove event listener
  off(event: string, callback?: Function): void {
    if (!callback) {
      // Remove all listeners for this event
      this.eventListeners.delete(event);
      return;
    }
    
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  // Emit event to listeners
  private emit(event: string, data: any): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  // Send message to server
  send(event: string, data: any): void {
    if (this.socket && this.socket.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('WebSocket not connected. Cannot send message:', event, data);
    }
  }

  // Send chat message
  sendChatMessage(recipientId: string, message: string): void {
    this.send('chat:message', { recipientId, message });
  }

  // Send product interest update
  sendProductInterest(productId: string, action: 'like' | 'unlike'): void {
    this.send('product:interest', { productId, action });
  }

  // Send user activity
  sendUserActivity(activity: any): void {
    this.send('user_activity', activity);
  }

  // Subscribe to notifications
  subscribeToNotifications(topics: string[]): void {
    this.send('notification:subscribe', { topics });
  }

  // Check if connected
  isConnected(): boolean {
    return this.socket ? this.socket.connected : false;
  }

  // Disconnect
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.token = null;
    this.reconnectAttempts = 0;
  }

  // Get connection status
  getStatus(): string {
    if (!this.socket) return 'disconnected';
    return this.socket.connected ? 'connected' : 'connecting';
  }
}

// Create singleton instance
const webSocketClient = new WebSocketClient();

// Request notification permission on load
if ('Notification' in window && Notification.permission === 'default') {
  Notification.requestPermission().then(permission => {
    console.log('Notification permission:', permission);
  });
}

export default webSocketClient;