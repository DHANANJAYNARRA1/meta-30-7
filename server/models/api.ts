// API base URL is no longer needed with Vite proxy
export const api = async (endpoint: string, options: RequestInit = {}) => {
  const url = endpoint;
  
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  // Add auth token if available
  const userInfoStr = localStorage.getItem('userInfo');
  if (userInfoStr) {
    try {
      const userInfo = JSON.parse(userInfoStr);
      if (userInfo.token) {
        defaultHeaders['Authorization'] = `Bearer ${userInfo.token}`;
      }
    } catch (e: unknown) {
      console.error('Error parsing user info from localStorage', e);
    }
  }
  
  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers || {}),
    },
  };
  
  try {
    console.log(`Making API request to: ${url}`);
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        message: `HTTP error! Status: ${response.status}`
      }));
      throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
    }
    
    try {
      const data = await response.json();
      // Validate that the parsed data is a valid object or array
      if (data === null || (typeof data !== 'object' && !Array.isArray(data))) {
        console.error('Invalid JSON format received:', data);
        throw new Error('Invalid data format received from server');
      }
      return data;
    } catch (error: unknown) {
      console.error('Error parsing JSON response:', error);
      if (error instanceof Error) {
        throw new Error(`Invalid JSON response from server: ${error.message}`);
      } else {
        throw new Error('Invalid JSON response from server');
      }
    }
  } catch (error: unknown) {
    console.error('API request failed:', error);
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      throw new Error('Unable to connect to the server. Please make sure the server is running.');
    }
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error('Unknown error occurred during API request');
    }
  }
};

export default api;