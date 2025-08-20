import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import axios from 'axios';

interface ProfileImageUploadProps {
  currentImage?: string;
  onImageUpdate?: (imageUrl: string) => void;
  className?: string;
}

const ProfileImageUpload: React.FC<ProfileImageUploadProps> = ({
  currentImage = '',
  onImageUpdate,
  className = ''
}) => {
  const [image, setImage] = useState(currentImage);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (currentImage) {
      setImage(currentImage);
    }
  }, [currentImage]);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      setError('Please select a valid image file (JPEG, JPG, or PNG)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should not exceed 5MB');
      return;
    }

    setError('');
    setIsUploading(true);

    // Create a preview
    const previewUrl = URL.createObjectURL(file);
    setImage(previewUrl);

    // Upload to server
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      const formData = new FormData();
      formData.append('profileImage', file);

      const response = await axios.put(
        '/api/users/update-profile-image',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${userInfo.token}`,
          },
        }
      );

      // Log activity
      try {
        await axios.post(
          '/api/activity/log',
          {
            activityType: 'account_update',
            page: window.location.pathname,
            details: { field: 'profileImage' }
          },
          {
            headers: {
              Authorization: `Bearer ${userInfo.token}`,
            },
          }
        );
      } catch (activityErr) {
        console.error('Failed to log activity:', activityErr);
      }

      // Update user info in localStorage
      const updatedUserInfo = {
        ...userInfo,
        profileImage: response.data.profileImage,
      };
      localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));

      // Call the callback if provided
      if (onImageUpdate) {
        onImageUpdate(response.data.profileImage);
      }
    } catch (err: any) {
      console.error('Error uploading image:', err);
      setError(err.response?.data?.message || 'Failed to upload image');
      // Revert to previous image if upload fails
      setImage(currentImage);
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = () => {
    setImage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onImageUpdate) {
      onImageUpdate('');
    }
  };

  return (
    <div className={`relative ${className}`}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageChange}
        className="hidden"
        accept="image/jpeg,image/jpg,image/png"
      />

      {image ? (
        <div className="relative group">
          <img
            src={image}
            alt="Profile"
            className="w-full h-full object-cover rounded-full cursor-pointer"
            onClick={handleImageClick}
          />
          <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <Camera className="text-white w-6 h-6" />
          </div>
          <button
            type="button"
            onClick={removeImage}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onClick={handleImageClick}
          className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors"
        >
          <Upload className="text-gray-500 w-6 h-6" />
        </div>
      )}

      {isUploading && (
        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default ProfileImageUpload;