import React, { useState } from 'react';
import { RefreshCw, Check, Eye, EyeOff, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Configure axios base URL
axios.defaults.baseURL = window.location.hostname === 'localhost'
  ? 'http://localhost:5001'
  : window.location.origin;

const CreateAdminForm = ({ onSuccess, onCancel }) => { 
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    contact: '', 
    profileImage: null, 
  }); 
  const [selectedPermissions, setSelectedPermissions] = useState([]); 
  const [isLoading, setIsLoading] = useState(false); 
  const [error, setError] = useState(''); 
  const [success, setSuccess] = useState(''); 
  const [imagePreview, setImagePreview] = useState(''); 
  const [showPassword, setShowPassword] = useState(false); 
  
  const allPermissions = ["products", "users", "analytics", "requests"]; 
  
  // Get auth token 
  const getToken = () => { 
    const userInfo = localStorage.getItem('userInfo'); 
    return userInfo ? JSON.parse(userInfo).token : ''; 
  }; 
  const token = getToken(); 

  const handleFileChange = (e) => { 
    const file = e.target.files?.[0] || null; 
    
    if (file) { 
      // Validate file size and type 
      if (file.size > 5 * 1024 * 1024) { 
        setError('Profile image must be less than 5MB'); 
        return; 
      } 
      
      const fileType = file.type.toLowerCase(); 
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(fileType)) { 
        setError('Profile image must be JPG, JPEG, or PNG'); 
        return; 
      } 
      
      // Create preview URL 
      const reader = new FileReader(); 
      reader.onloadend = () => { 
        setImagePreview(reader.result); 
      }; 
      reader.readAsDataURL(file); 
      
      // Update form data 
      setFormData(prev => ({ 
        ...prev, 
        profileImage: file 
      })); 
      
      // Clear any previous errors 
      setError(''); 
    } else { 
      setImagePreview(''); 
      setFormData(prev => ({ 
        ...prev, 
        profileImage: null 
      })); 
    } 
  }; 

  const handleCreateAdmin = async (e) => {
    // Prevent default form submission immediately
    e.preventDefault();

    // Prevent any double submission
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // Add a small delay to ensure UI updates before form submission
      await new Promise(resolve => setTimeout(resolve, 100));

      // Client-side validation
      // Required fields
      if (!formData.name || !formData.email || !formData.password) {
        setError('Please fill in all required fields: name, email, and password');
        setIsLoading(false);
        return;
      }

    // Validate email format 
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 
    if (!emailRegex.test(formData.email)) { 
      setError('Please enter a valid email address'); 
      setIsLoading(false); 
      return; 
    } 

    // Validate password length 
    if (formData.password.length < 6) { 
      setError('Password must be at least 6 characters long'); 
      setIsLoading(false); 
      return; 
    } 

    // Validate contact number (if provided) 
    if (formData.contact && !/^\d+$/.test(formData.contact)) { 
      setError('Contact should contain only numeric characters'); 
      setIsLoading(false); 
      return; 
    } 
   // Validate file size and type before submission 
    if (formData.profileImage) { 
      const file = formData.profileImage; 
      
      // Check file size (max 5MB) 
      if (file.size > 5 * 1024 * 1024) { 
        setError('Profile image must be less than 5MB'); 
        setIsLoading(false); 
        return; 
      }  
      // Check file type 
      const fileType = file.type.toLowerCase(); 
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(fileType)) { 
        setError('Profile image must be JPG, JPEG, or PNG'); 
        setIsLoading(false); 
        return; 
      } 
    } 
    
    try { 
      // Create FormData object for file upload 
      const formDataToSend = new FormData(); 
      
      // Add text fields 
      formDataToSend.append('name', formData.name.trim()); 
      formDataToSend.append('email', formData.email.trim()); 
      formDataToSend.append('password', formData.password); 
      formDataToSend.append('contact', formData.contact?.trim() || '0000000000'); 
      
      // Add permissions as JSON string 
      formDataToSend.append('permissions', JSON.stringify(selectedPermissions)); 
      
      // Add profile image if selected 
      if (formData.profileImage) { 
        formDataToSend.append('profileImage', formData.profileImage); 
      } 

      // Log FormData contents for debugging (not the actual values) 
      console.log('FormData entries:'); 
      let hasFile = false; 
      for (const pair of formDataToSend.entries()) { 
        if (pair[0] === 'profileImage') { 
          hasFile = true; 
          console.log(`${pair[0]}: [File] ${pair[1].name}, type: ${pair[1].type}, size: ${(pair[1].size / 1024).toFixed(2)} KB`); 
        } else { 
          console.log(`${pair[0]}: ${pair[0] === 'password' ? '[REDACTED]' : pair[1]}`); 
        } 
      }   
      if (!hasFile) { 
        console.warn('No file attached to FormData'); 
      } 

      // Show request details for debugging 
      console.log('Sending request to:', '/api/users/create-admin'); 
      console.log('Request method:', 'POST'); 
      console.log('Authorization header present:', !!token);

      // Send the request with retry logic and proper timeout handling
      let retries = 0;
      const maxRetries = 2;
      let response;

      while (retries <= maxRetries) {
        try {
          console.log(`Attempting to create admin (attempt ${retries + 1} of ${maxRetries + 1})`);

          // Create AbortController for timeout
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

          response = await fetch('/api/users/create-admin', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`
            },
            body: formDataToSend,
            signal: controller.signal,
            // Add cache control to prevent caching issues
            cache: 'no-cache'
          });

          clearTimeout(timeoutId);

          // If successful, break out of retry loop
          if (response.ok) {
            console.log('Admin creation request successful');
            break;
          }

          // If we get here, the response wasn't ok
          const errorText = await response.text();
          let errorMessage;
          try {
            // Try to parse error as JSON
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.message || `Failed to create admin (${response.status})`;
          } catch (e) {
            // If parsing fails, use the raw text
            errorMessage = errorText || `Failed to create admin (${response.status})`;
          }

          console.error(`Admin creation failed (attempt ${retries + 1}):`, errorMessage);

          // If this was our last retry, throw the error
          if (retries === maxRetries) {
            throw new Error(errorMessage);
          }

          // Otherwise, wait before retrying
          await new Promise(resolve => setTimeout(resolve, 1000 * (retries + 1)));
          retries++;

        } catch (networkError) {
          console.error(`Network error during admin creation (attempt ${retries + 1}):`, networkError);

          // If this was our last retry, throw the error
          if (retries === maxRetries) {
            throw networkError;
          }

          // Otherwise, wait before retrying
          await new Promise(resolve => setTimeout(resolve, 1000 * (retries + 1)));
          retries++;
        }
      }
      
      // If we get here without a response or with a non-ok response, throw an error
      if (!response || !response.ok) {
        throw new Error(`Failed to create admin after ${maxRetries + 1} attempts`);
      }

      try {
        const data = await response.json();
        // Validate data structure
        if (!data || typeof data !== 'object') {
          throw new Error('Invalid response format from server');
        }
        
        console.log('Admin created successfully:', data);
        setSuccess('Admin created successfully!');
        
        // Emit a custom event that the dashboard can listen for
        try {
          const adminCreatedEvent = new CustomEvent('admin:created', { 
            detail: { admin: data.admin || data } 
          });
          window.dispatchEvent(adminCreatedEvent);
          console.log('Dispatched admin:created event');
        } catch (eventError) {
          console.error('Failed to dispatch admin:created event:', eventError);
          // Continue anyway - this is just an enhancement
        }
        
        // Reset form after successful submission
        setFormData({
          name: '',
          email: '',
          password: '',
          contact: '',
          profileImage: null,
        });
        setSelectedPermissions([]);
        setImagePreview('');

        // Call onSuccess callback
        if (onSuccess) {
          onSuccess(data.admin || data);
        }
      } catch (error) {
        setError(error.message || 'An error occurred while creating admin');
      }
    } catch (error) {
      setError(error.message || 'An error occurred while creating admin');
    } finally {
      setIsLoading(false);
    }
   } catch (error) {
     console.error('Unexpected error in handleCreateAdmin:', error);
     setError('An unexpected error occurred. Please try again.');
     setIsLoading(false);
   }
 };

  const AdminSignInForm = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSignIn = async (e) => {
      e.preventDefault();
      setIsLoading(true);
      setError('');

      if (!email || !password) {
        setError('Please enter email and password');
        setIsLoading(false);
        return;
      }

      try {
        console.log('Attempting admin login with:', { email });

        const response = await axios.post('/api/auth/login-admin', { email, password });

        console.log('Admin login response status:', response.status);
        console.log('Admin login response data:', response.data);

        // Store admin info in localStorage
        localStorage.setItem('adminInfo', JSON.stringify(response.data));
        console.log('Admin info stored, navigating to dashboard');

        // Navigate to admin dashboard
        navigate('/admin-dashboard');
      } catch (err) {
        console.error('Admin sign-in error:', err);
        const errorMessage = err?.response?.data?.message || err?.message || 'An error occurred during sign-in';
        setError(errorMessage);
        setIsLoading(false);
      }
    };

    return (
      <div className="bg-gray-800/70 p-6 rounded-lg shadow-md border border-gray-700/30">
        <h2 className="text-xl font-semibold mb-4 text-gray-200">Admin Sign-In</h2>

        {error && (
          <div className="bg-red-900/30 text-red-300 p-3 rounded mb-4 border border-red-800/50">
            {error}
          </div>
        )}

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
              placeholder="Enter your email"
              required
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
              placeholder="Enter your password"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !email || !password}
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                Signing In...
              </>
            ) : (
              'Sign In as Admin'
            )}
          </button>
        </form>

        {/* Social Platform Links */}
        <div className="mt-6 pt-4 border-t border-gray-600">
          <p className="text-center text-sm text-gray-400 mb-3">Connect with us on social platforms</p>
          <div className="flex justify-center space-x-4">
            <a href="#" className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-all duration-300 hover:scale-110">
              <Facebook size={16} />
            </a>
            <a href="#" className="w-8 h-8 bg-blue-400 rounded-full flex items-center justify-center hover:bg-blue-500 transition-all duration-300 hover:scale-110">
              <Twitter size={16} />
            </a>
            <a href="#" className="w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700 transition-all duration-300 hover:scale-110">
              <Instagram size={16} />
            </a>
            <a href="#" className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center hover:bg-blue-800 transition-all duration-300 hover:scale-110">
              <Linkedin size={16} />
            </a>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-800/70 p-6 rounded-lg shadow-md border border-gray-700/30">
      <h2 className="text-xl font-semibold mb-4 text-gray-200">Create New Admin</h2>
      
      {error && <div className="bg-red-900/30 text-red-300 p-3 rounded mb-4 border border-red-800/50">{error}</div>}
      {success && <div className="bg-green-900/30 text-green-300 p-3 rounded mb-4 border border-green-800/50">{success}</div>}
      
      <form onSubmit={handleCreateAdmin}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
            <input 
              type="text" 
              placeholder="Enter name" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})} 
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
            <input 
              type="email" 
              placeholder="Enter email" 
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})} 
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Enter password" 
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})} 
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Contact Number</label>
            <input 
              type="text" 
              placeholder="Enter contact number" 
              value={formData.contact}
              onChange={e => setFormData({...formData, contact: e.target.value})} 
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
            />
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-1">Profile Image</label>
          <input 
            type="file" 
            accept="image/jpeg,image/jpg,image/png" 
            onChange={handleFileChange} 
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700"
          />
          {imagePreview && (
            <div className="mt-2">
              <img src={imagePreview} alt="Preview" className="w-24 h-24 object-cover rounded-md border border-gray-600" />
            </div>
          )}
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-1">Permissions</label>
          <div className="flex flex-wrap gap-3">
            {allPermissions.map(permission => (
              <label key={permission} className="inline-flex items-center">
                <input 
                  type="checkbox" 
                  checked={selectedPermissions.includes(permission)}
                  onChange={() => {
                    if (selectedPermissions.includes(permission)) {
                      setSelectedPermissions(selectedPermissions.filter(p => p !== permission));
                    } else {
                      setSelectedPermissions([...selectedPermissions, permission]);
                    }
                  }}
                  className="h-4 w-4 text-indigo-600 bg-gray-700 border-gray-500 rounded focus:ring-indigo-500 focus:ring-offset-gray-800"
                />
                <span className="ml-2 text-sm text-gray-300">{permission.charAt(0).toUpperCase() + permission.slice(1)}</span>
              </label>
            ))}
          </div>
        </div>
        
        <div className="flex justify-end space-x-3">
          <button 
            type="button" 
            onClick={onCancel}
            className="px-4 py-2 bg-gray-700 text-gray-200 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 transition"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 flex items-center space-x-2 transition"
            // Add onClick handler to prevent double submission
            onClick={(e) => {
              if (isLoading) {
                e.preventDefault();
                return false;
              }
            }}
          >
            {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            <span>{isLoading ? 'Creating...' : 'Create Admin'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateAdminForm;