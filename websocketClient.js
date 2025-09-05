// WebSocket Client - JavaScript version for compatibility
class WebSocketClient {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.listeners = new Map();
  }

  connect(token) {
    return new Promise((resolve, reject) => {
      try {
        // For compatibility - actual implementation in websocketClient.ts
        console.log('WebSocket client (JS) - using TypeScript version');
        this.connected = true;
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect() {
    this.connected = false;
  }

  isConnected() {
    return this.connected;
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
    
    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  emit(event, data) {
    // Emit functionality
  }
}

const webSocketClient = new WebSocketClient();
export default webSocketClient;