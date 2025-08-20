// @ts-ignore
import io from 'socket.io-client';
// Using the Socket type from socket.io-client
type Socket = ReturnType<typeof io>;

export class WebSocketClient {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 3000; // 3 seconds
  private connectionPromise: Promise<Socket> | null = null;
  
  constructor(private url: string = '') {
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
  connect(token: string): Promise<Socket> {
    if (this.connectionPromise) {
      return this.connectionPromise;
    }
    
    // Ensure token is properly formatted
    if (token && !token.startsWith('Bearer ')) {
      token = `Bearer ${token}`;
    }
    
    this.connectionPromise = new Promise((resolve, reject) => {
      try {
        console.log('Connecting to WebSocket with token:', token ? 'Token provided' : 'No token');
        this.socket = io(this.url, {
          auth: { token },
          reconnection: true,
          reconnectionAttempts: this.maxReconnectAttempts,
          reconnectionDelay: this.reconnectDelay,
          timeout: 30000, // 30 seconds for faster feedback
          transports: ['websocket', 'polling'], // Try WebSocket first, fallback to polling
          forceNew: true, // Force a new connection
          autoConnect: true // Automatically connect
        });
        
        this.socket.on('connect', () => {
          console.log('WebSocket connected');
          this.reconnectAttempts = 0;
          this.notifyListeners('connection', { status: 'connected' });
          if (this.socket) {
            resolve(this.socket);
          } else {
            reject(new Error('Socket unexpectedly null after connect event'));
          }
        });
        
        this.socket.on('connect_error', (error: Error) => {
          console.error('WebSocket connection error:', error);
          this.notifyListeners('error', { error: error.message });
          this.reconnectAttempts++;
          
          if (this.reconnectAttempts >= this.maxReconnectAttempts) {
            this.notifyListeners('connection', { status: 'failed' });
            reject(error);
            this.connectionPromise = null;
          }
        });
        
        this.socket.on('disconnect', (reason: string) => {
          console.log('WebSocket disconnected:', reason);
          this.notifyListeners('connection', { status: 'disconnected', reason });
          
          if (reason === 'io server disconnect') {
            // Server disconnected us, need to reconnect manually
            this.socket?.connect();
          }
        });
        
        // Handle server errors
        this.socket.on('error', (error: Error) => {
          console.error('WebSocket error:', error);
          this.notifyListeners('error', { error });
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
              if (this.socket) {
                resolve(this.socket);
              } else {
                reject(new Error('WebSocket connection failed'));
              }
            }, 3000); // Give it 3 more seconds to try connecting
          }
        }, 30000); // 30 seconds timeout - reduced for faster feedback
        
        // Clear timeout on connect or error
        this.socket.on('connect', () => clearTimeout(connectionTimeout));
        this.socket.on('connect_error', () => clearTimeout(connectionTimeout));
        
      } catch (error) {
        console.error('Error initializing WebSocket:', error);
        reject(error);
        this.connectionPromise = null;
      }
    });
    
    return this.connectionPromise;
  }
  
  /**
   * Disconnect from the WebSocket server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connectionPromise = null;
      this.listeners.clear();
      console.log('WebSocket disconnected');
    }
  }
  
  /**
   * Send a message to the server
   * @param event Event name
   * @param data Data to send
   * @returns Promise that resolves when message is sent
   */
  emit(event: string, data: any): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.socket || !this.socket.connected) {
        reject(new Error('WebSocket not connected'));
        return;
      }
      
      this.socket.emit(event, data, (response: any) => {
        if (response && response.error) {
          reject(response.error);
        } else {
          resolve();
        }
      });
    });
  }
  
  /**
   * Subscribe to chat messages
   * @param callback Function to call when a message is received
   * @returns Unsubscribe function
   */
  subscribeToChat(callback: (message: any) => void): () => void {
    return this.on('chat:message', callback);
  }
  
  /**
   * Subscribe to notifications
   * @param topics Array of topics to subscribe to
   * @param callback Function to call when a notification is received
   * @returns Unsubscribe function
   */
  subscribeToNotifications(topics: string[], callback: (notification: any) => void): () => void {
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
  subscribeToProductInterest(callback: (update: any) => void): () => void {
    return this.on('product:interest:update', callback);
  }
  
  /**
   * Send a chat message
   * @param recipientId Recipient user ID
   * @param message Message text
   * @returns Promise that resolves when message is sent
   */
  sendChatMessage(recipientId: string, message: string): Promise<void> {
    return this.emit('chat:message', { recipientId, message });
  }
  
  /**
   * Register interest in a product
   * @param productId Product ID
   * @param action Interest action (view, inquire, etc.)
   * @returns Promise that resolves when interest is registered
   */
  registerProductInterest(productId: string, action: string): Promise<void> {
    return this.emit('product:interest', { productId, action });
  }
  
  /**
   * Add a listener for an event
   * @param event Event name
   * @param callback Function to call when event is triggered
   * @returns Unsubscribe function
   */
  on(event: string, callback: Function): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
      
      // Add socket listener if this is the first callback for this event
      if (this.socket) {
        this.socket.on(event, (data: any) => {
          this.notifyListeners(event, data);
        });
      }
    }
    
    this.listeners.get(event)!.add(callback);
    
    // Return unsubscribe function
    return () => this.off(event, callback);
  }
  
  /**
   * Remove a listener for an event
   * @param event Event name
   * @param callback Function to remove (optional - if not provided, removes all listeners for the event)
   */
  off(event: string, callback?: Function): void {
    if (!this.listeners.has(event)) {
      return;
    }
    
    const eventListeners = this.listeners.get(event)!;
    
    if (callback) {
      // Remove specific callback
      eventListeners.delete(callback);
    } else {
      // Remove all callbacks for this event
      eventListeners.clear();
    }
    
    // Remove socket listener if no more callbacks for this event
    if (eventListeners.size === 0) {
      this.listeners.delete(event);
      this.socket?.off(event);
    }
  }
  
  /**
   * Notify all listeners for an event
   * @param event Event name
   * @param data Event data
   */
  private notifyListeners(event: string, data: any): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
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
   * @returns True if connected, false otherwise
   */
  isConnected(): boolean {
    return !!this.socket && this.socket.connected;
  }
}

// Create a singleton instance
const websocketClient = new WebSocketClient();

export default websocketClient;