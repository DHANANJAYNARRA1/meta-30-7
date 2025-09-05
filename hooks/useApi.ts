import { useCallback } from 'react';

interface ApiOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string | FormData;
}

export const useApi = () => {
  const makeRequest = useCallback(async (endpoint: string, options: ApiOptions = {}) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const token = userInfo.token;
      
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }
      
      const defaultHeaders: Record<string, string> = {
        'Authorization': `Bearer ${token}`,
      };
      
      // Only add Content-Type for non-FormData requests
      if (!(options.body instanceof FormData)) {
        defaultHeaders['Content-Type'] = 'application/json';
      }
      
      const response = await fetch(endpoint, {
        method: options.method || 'GET',
        headers: {
          ...defaultHeaders,
          ...options.headers || {}
        },
        body: options.body
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          // Clear invalid token and redirect to login
          localStorage.removeItem('userInfo');
          window.location.href = '/auth';
          throw new Error('Session expired. Please log in again.');
        }
        
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API request failed with status ${response.status}`);
      }
      
      const data = await response.json();
      return { data, status: response.status };
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }, []);
  
  return makeRequest;
};

export default useApi;