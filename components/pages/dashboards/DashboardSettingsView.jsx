import React, { useState, useCallback, useEffect } from 'react';
import { Shield, Eye, EyeOff, CheckCircle, AlertTriangle, KeyRound, User } from 'lucide-react';
import ProfileImageUpload from '../../ProfileImageUpload.jsx';

const useApi = () => {
    const getAuthToken = () => {
        const userInfo = localStorage.getItem('userInfo');
        return userInfo ? JSON.parse(userInfo).token : null;
    };

    const fetchApi = useCallback(async (url, options = {}) => {
        const token = getAuthToken();
        const headers = { 'Content-Type': 'application/json', ...options.headers };
        if (token) headers.Authorization = `Bearer ${token}`;
        
        try {
            const response = await fetch(url, { ...options, headers });
            
            // Check if response is OK before trying to parse JSON
            if (!response.ok) {
                const errorText = await response.text();
                let errorMessage;
                try {
                    // Try to parse error as JSON
                    const errorJson = JSON.parse(errorText);
                    errorMessage = errorJson.message || `Request failed with status ${response.status}`;
                } catch (e) {
                    // If parsing fails, use the raw text
                    errorMessage = errorText || `Request failed with status ${response.status}`;
                }
                throw new Error(errorMessage);
            }
            
            // Try to parse the response as JSON
            try {
                const data = await response.json();
                // Validate that the parsed data is a valid object or array
                if (data === null || (typeof data !== 'object' && !Array.isArray(data))) {
                    console.error('Invalid JSON format received:', data);
                    throw new Error('Invalid data format received from server');
                }
                return data;
            } catch (error) {
                console.error('Error parsing JSON response:', error);
                if (error instanceof Error) {
                    throw new Error(`Invalid JSON response from server: ${error.message}`);
                } else {
                    throw new Error('Invalid JSON response from server');
                }
            }
        } catch (error) {
            console.error(`API request error for ${url}:`, error);
            if (error instanceof Error) {
                throw error;
            } else {
                throw new Error(`Unknown error occurred while fetching ${url}`);
            }
        }
    }, []);

    return fetchApi;
};

export const DashboardSettingsView = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [profileImage, setProfileImage] = useState('');

    const api = useApi();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    
    useEffect(() => {
        if (userInfo && userInfo.profileImage) {
            setProfileImage(`/${userInfo.profileImage}`);
        }
    }, [userInfo]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (newPassword !== confirmPassword) {
            setError("New passwords do not match.");
            return;
        }
        if (newPassword.length < 6) {
            setError("New password must be at least 6 characters long.");
            return;
        }

        setLoading(true);
        try {
            const data = await api('/api/users/update-password', {
                method: 'PUT',
                body: JSON.stringify({ currentPassword, newPassword })
            });
            setSuccess(data.message);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileImageUpdate = (newImagePath) => {
        setProfileImage(newImagePath);
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg max-w-2xl mx-auto">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Account Settings</h2>
                <p className="text-sm text-gray-500">Update your profile and account settings</p>
            </div>
            
            <div className="mb-8 flex flex-col items-center">
                <ProfileImageUpload 
                    currentImage={profileImage || ''}
                    onImageUpdate={handleProfileImageUpdate}
                />
                <div className="mt-3 text-center">
                    <h3 className="font-semibold text-lg">{String(userInfo.name || 'Unknown')}</h3>
                    <p className="text-gray-500">{String(userInfo.email || 'No email')}</p>
                    <p className="text-sm bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full inline-block mt-1">{String(userInfo.userType || 'User')}</p>
                </div>
            </div>
            
            <div className="border-t border-gray-200 pt-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Change Password</h3>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                    <div className="relative">
                        <input type={showCurrent ? 'text' : 'password'} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition" />
                        <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500"><span className="sr-only">Toggle</span>{showCurrent ? <EyeOff /> : <Eye />}</button>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                     <div className="relative">
                        <input type={showNew ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition" />
                        <button type="button" onClick={() => setShowNew(!showNew)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500"><span className="sr-only">Toggle</span>{showNew ? <EyeOff /> : <Eye />}</button>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                    <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition" />
                </div>
                
                {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-3 rounded-md flex items-center gap-3">
                        <AlertTriangle size={20} />
                        <span>{error}</span>
                    </div>
                )}
                {success && (
                    <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-3 rounded-md flex items-center gap-3">
                        <CheckCircle size={20} />
                        <span>{success}</span>
                    </div>
                )}

                <div className="pt-2">
                    <button type="submit" disabled={loading || !currentPassword || !newPassword || !confirmPassword} className="w-full flex items-center justify-center py-3 px-4 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        <KeyRound size={18} className="mr-2" />
                        {loading ? 'Saving Changes...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    </div>
);
};
