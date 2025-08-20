import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, AlertCircle, RefreshCw, Edit, Save, X } from 'lucide-react';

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
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...options.headers,
        };
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(url, { ...options, headers });
        
        if (!response.ok) {
            try {
                const errorText = await response.text();
                let errorMessage;
                try {
                    // Try to parse error as JSON
                    const errorData = JSON.parse(errorText);
                    errorMessage = errorData.message || `Request failed with status ${response.status}`;
                } catch (e: unknown) {
                    // If parsing fails, use the raw text
                    errorMessage = errorText || `Request failed with status ${response.status}`;
                }
                throw new Error(errorMessage);
            } catch (e: unknown) {
                if (e instanceof Error) {
                    throw new Error(e.message || `Request failed with status ${response.status}`);
                } else {
                    throw new Error(`Request failed with status ${response.status}`);
                }
            }
        }
        
        let data;
        try {
            data = await response.json();
            // Validate that the parsed data is a valid object or array
            if (data === null || (typeof data !== 'object' && !Array.isArray(data))) {
                console.error('Invalid JSON format received:', data);
                throw new Error('Invalid data format received from server');
            }
        } catch (error: unknown) {
            console.error('Error parsing JSON response:', error);
            if (error instanceof Error) {
                throw new Error(`Invalid JSON response from server: ${error.message}`);
            } else {
                throw new Error('Invalid JSON response from server');
            }
        }
        return data;
    }, []);

    return fetchApi;
};

export const UserDetailView: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const api = useApi();

    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isEditingStatus, setIsEditingStatus] = useState(false);
    const [newStatus, setNewStatus] = useState('');
    const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);

    const fetchUser = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await api(`/api/users/${id}`);
            setUser(data);
            setNewStatus(data.status); // Initialize newStatus with current status
        } catch (err: any) {
            setError(err.message || 'Failed to fetch user details.');
        } finally {
            setLoading(false);
        }
    }, [api, id]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const handleStatusUpdate = async () => {
        if (!user || !newStatus || newStatus === user.status) {
            setIsEditingStatus(false);
            return;
        }

        setStatusUpdateLoading(true);
        try {
            await api(`/api/users/${user._id}/status`, {
                method: 'PUT',
                body: JSON.stringify({ status: newStatus }),
            });
            setUser({ ...user, status: newStatus });
            setIsEditingStatus(false);
            alert('User status updated successfully!');
        } catch (err: any) {
            alert(`Failed to update user status: ${err.message}`);
        } finally {
            setStatusUpdateLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center p-10 text-white">Loading user details...</div>;
    }

    if (error) {
        return <div className="text-center p-10 text-red-400">Error: {error}</div>;
    }

    if (!user) {
        return <div className="text-center p-10 text-gray-400">User not found.</div>;
    }

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Verified': return <CheckCircle className="text-green-500" size={20} />;
            case 'Rejected': return <XCircle className="text-red-500" size={20} />;
            case 'Pending': return <AlertCircle className="text-yellow-500" size={20} />;
            default: return null;
        }
    };

    return (
        <div className="bg-slate-800 p-8 rounded-xl shadow-lg border border-slate-700 text-white">
            <div className="flex items-center mb-6">
                <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-slate-700 transition-colors mr-4">
                    <ArrowLeft size={24} />
                </button>
                <h2 className="text-3xl font-bold text-gray-200">User Details: {user.name}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-700 p-6 rounded-lg shadow-inner">
                    <h3 className="text-xl font-semibold mb-4 text-gray-300">Basic Information</h3>
                    <p className="mb-2"><span className="font-medium text-gray-400">Name:</span> {user.name}</p>
                    <p className="mb-2"><span className="font-medium text-gray-400">Email:</span> {user.email}</p>
                    <p className="mb-2"><span className="font-medium text-gray-400">User Type:</span> {user.userType}</p>
                    <p className="mb-2"><span className="font-medium text-gray-400">Registration Date:</span> {new Date(user.createdAt).toLocaleDateString()}</p>
                    {user.lastLogin && <p className="mb-2"><span className="font-medium text-gray-400">Last Login:</span> {new Date(user.lastLogin).toLocaleString()}</p>}
                </div>

                <div className="bg-slate-700 p-6 rounded-lg shadow-inner">
                    <h3 className="text-xl font-semibold mb-4 text-gray-300">Status & Actions</h3>
                    <div className="flex items-center mb-4">
                        <span className="font-medium text-gray-400 mr-2">Current Status:</span>
                        <span className={`text-lg font-bold flex items-center gap-2 ${user.status === 'Verified' ? 'text-green-400' : user.status === 'Rejected' ? 'text-red-400' : 'text-yellow-400'}`}>
                            {getStatusIcon(user.status)} {user.status}
                        </span>
                        {!isEditingStatus && (
                            <button onClick={() => setIsEditingStatus(true)} className="ml-4 p-1.5 rounded-full hover:bg-slate-600 transition-colors">
                                <Edit size={18} className="text-gray-400" />
                            </button>
                        )}
                    </div>

                    {isEditingStatus && (
                        <div className="flex items-center gap-3 mb-4">
                            <select
                                value={newStatus}
                                onChange={(e) => setNewStatus(e.target.value)}
                                className="flex-grow px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="Pending">Pending</option>
                                <option value="Verified">Verified</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                            <button
                                onClick={handleStatusUpdate}
                                disabled={statusUpdateLoading || newStatus === user.status}
                                className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors flex items-center gap-1"
                            >
                                {statusUpdateLoading ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />} Save
                            </button>
                            <button onClick={() => setIsEditingStatus(false)} className="p-2 rounded-lg bg-gray-600 hover:bg-gray-700 text-white transition-colors flex items-center gap-1">
                                <X size={16} /> Cancel
                            </button>
                        </div>
                    )}

                    {/* Add more actions here, e.g., suspend, reset password, etc. */}
                </div>
            </div>

            {/* Additional sections for more detailed user data, e.g., profile details, associated products, activity logs */}
            <div className="bg-slate-700 p-6 rounded-lg shadow-inner mb-8">
                <h3 className="text-xl font-semibold mb-4 text-gray-300">Additional Details (Placeholder)</h3>
                <p className="text-gray-400">This section can be expanded to show more specific user data, such as founder-specific details, product submissions, or investor queries associated with this user.</p>
            </div>
        </div>
    );
};