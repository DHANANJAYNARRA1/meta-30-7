import React, { useState, useRef } from 'react';
import { Camera, Upload, X } from 'lucide-react';

const ProfileImageUpload = ({ currentImage, onImageUpdate, userType = 'User' }) => {
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState(currentImage);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('profileImage', file);

      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) {
        throw new Error('No user info found');
      }

      const { token } = JSON.parse(userInfo);
      
      const response = await fetch('/api/users/update-profile-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Upload failed');
      }

      const data = await response.json();
      
      // Update preview
      setPreviewImage(data.profileImage);
      
      // Update parent component
      if (onImageUpdate) {
        onImageUpdate(data.profileImage);
      }

      // Update localStorage
      const updatedUserInfo = { ...JSON.parse(userInfo), profileImage: data.profileImage };
      localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));

    } catch (error) {
      console.error('Upload error:', error);
      alert(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeImage = async () => {
    try {
      const userInfo = localStorage.getItem('userInfo');
      if (!userInfo) return;

      const { token } = JSON.parse(userInfo);
      
      const response = await fetch('/api/users/remove-profile-image', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setPreviewImage(null);
        if (onImageUpdate) {
          onImageUpdate(null);
        }

        // Update localStorage
        const updatedUserInfo = { ...JSON.parse(userInfo), profileImage: null };
        localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
      }
    } catch (error) {
      console.error('Remove image error:', error);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative">
        <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
          {previewImage ? (
            <img 
              src={previewImage} 
              alt="Profile" 
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.src = '/placeholder.svg';
              }}
            />
          ) : (
            <Camera size={32} className="text-gray-400" />
          )}
        </div>
        
        {previewImage && (
          <button
            onClick={removeImage}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="flex space-x-2">
        <button
          onClick={triggerFileInput}
          disabled={uploading}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Upload size={16} />
          <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <p className="text-xs text-gray-500 text-center">
        Supported formats: JPG, PNG, GIF<br />
        Maximum size: 5MB
      </p>
    </div>
  );
};

export default ProfileImageUpload;