
import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, CheckCircle, AlertTriangle, KeyRound, ArrowLeft, User } from 'lucide-react';
import ProfileImageUpload from '../ProfileImageUpload';

type ApiOptions = Omit<RequestInit, 'headers'> & {
    headers?: Record<string, string>;
};

const useApi = () => {
    const getAuthToken = () => {
        const userInfo = localStorage.getItem('userInfo');
        return userInfo ? JSON.parse(userInfo).token : null;
    };

    const fetchApi = useCallback(async (url: string, options: ApiOptions = {}) => {
        const token = getAuthToken();
        const headers: Record<string, string> = { 'Content-Type': 'application/json', ...options.headers };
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
                } catch (e: unknown) {
                    // If parsing fails, use the raw text
                    errorMessage = errorText || `Request failed with status ${response.status}`;
                }
                throw new Error(errorMessage);
            }
            
            // Try to parse the response as JSON
            try {
                const data = await response.json();
                
                // Validate that data is a valid object or array
                if (data === null || (typeof data !== 'object' && !Array.isArray(data))) {
                    console.error('Invalid JSON response format:', data);
                    throw new Error('Invalid JSON response format from server');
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


const SettingsPage: React.FC = () => {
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
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    
    useEffect(() => {
        if (userInfo && userInfo.profileImage) {
            // Remove the leading slash to ensure proper path resolution
            const imagePath = userInfo.profileImage.startsWith('/') 
                ? userInfo.profileImage 
                : `/${userInfo.profileImage}`;
            setProfileImage(imagePath);
        }
    }, []);

    const getDashboardPath = () => {
        if (!userInfo) return '/';
        switch (userInfo.userType) {
            case 'Founder': return '/founder-dashboard';
            case 'Investor': case 'Knowledge Investor': case 'Finance Investor': return '/investor-dashboard';
            case 'Admin': return '/admin-dashboard';
            case 'SuperAdmin': return '/superadmin-dashboard';
            default: return '/';
        }
    };


    const handleSubmit = async (e: React.FormEvent) => {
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
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="w-full max-w-lg">
                <div className="text-center mb-6">
                    <h1 className="text-4xl font-black tracking-tighter text-gray-800">METAVERTEX</h1>
                    <p className="text-gray-500">Account Security</p>
                </div>
                <div className="bg-white rounded-2xl shadow-xl p-8">
                     <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16">
                                <ProfileImageUpload 
                                    currentImage={profileImage} 
                                    onImageUpdate={(imageUrl) => {
                                        console.log('Image updated:', imageUrl);
                                        setProfileImage(imageUrl);
                                    }}
                                    className="w-full h-full"
                                />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">{userInfo.name || 'Account Settings'}</h2>
                                <p className="text-sm text-gray-500">{userInfo.email}</p>
                                <p className="text-xs text-gray-400 mt-1">User Type: {userInfo.userType}</p>
                            </div>
                        </div>
                        <button onClick={() => navigate(getDashboardPath())} className="flex items-center gap-2 text-sm text-indigo-600 font-semibold hover:text-indigo-800 transition-colors">
                           <ArrowLeft size={16} /> Back to Dashboard
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                            <div className="relative">
                                <input type={showCurrent ? 'text' : 'password'} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className="w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition" />
                                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500"><span className="sr-only">Toggle</span>{showCurrent ? <EyeOff /> : <Eye />}</button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                             <div className="relative">
                                <input type={showNew ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} required className="w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition" />
                                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500"><span className="sr-only">Toggle</span>{showNew ? <EyeOff /> : <Eye />}</button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                            <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className="w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition" />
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

                        <button type="submit" disabled={loading} className="w-full flex items-center justify-center py-3 px-4 bg-gray-900 text-white font-semibold rounded-lg shadow-md hover:bg-gray-800 transition-colors disabled:opacity-50">
                            <KeyRound size={18} className="mr-2" />
                            {loading ? 'Updating Password...' : 'Update Password'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
