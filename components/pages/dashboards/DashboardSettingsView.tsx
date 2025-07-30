
import React, { useState, useCallback } from 'react';
import { Shield, Eye, EyeOff, CheckCircle, AlertTriangle, KeyRound } from 'lucide-react';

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
        
        const response = await fetch(url, { ...options, headers });
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || 'Request failed');
        return data;
    }, []);

    return fetchApi;
};

export const DashboardSettingsView: React.FC = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const api = useApi();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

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
        <div className="bg-white p-6 rounded-xl shadow-lg max-w-2xl mx-auto">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Account Settings</h2>
                <p className="text-sm text-gray-500">Update your account password. Logged in as: {userInfo.email}</p>
            </div>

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
                    <button type="submit" disabled={loading} className="w-full flex items-center justify-center py-3 px-4 bg-gray-900 text-white font-semibold rounded-lg shadow-md hover:bg-gray-800 transition-colors disabled:opacity-50">
                        <KeyRound size={18} className="mr-2" />
                        {loading ? 'Updating Password...' : 'Update Password'}
                    </button>
                </div>
            </form>
        </div>
    );
};
