
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, Users, Settings, LogOut, RefreshCw, Search, Trash2 } from 'lucide-react';
import { DashboardSettingsView } from './DashboardSettingsView';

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
        if (!response.ok) throw new Error(data.message || `Request failed with status ${response.status}`);
        return data;
    }, []);

    return fetchApi;
};

const Sidebar: React.FC<{ activeView: string; setActiveView: (view: string) => void }> = ({ activeView, setActiveView }) => {
    const navigate = useNavigate();
    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('openSettings');
        navigate('/auth');
    };
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

    return (
        <div className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
            <div className="p-5 text-center border-b border-gray-700">
                <div className="w-16 h-16 rounded-full bg-purple-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg">
                   {userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'A'}
                </div>
                <h2 className="text-lg font-semibold text-white truncate">{userInfo.name}</h2>
                <p className="text-xs text-gray-400">Admin</p>
            </div>
            <nav className="flex-grow p-3 space-y-1">
                <button onClick={() => setActiveView('userMgmt')} className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === 'userMgmt' ? 'bg-purple-600 text-white shadow-inner' : 'hover:bg-gray-700'}`}>
                    <Users className="mr-3" size={18} /> User Management
                </button>
            </nav>
            <div className="p-3 border-t border-gray-700">
                <button onClick={() => setActiveView('settings')} className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === 'settings' ? 'bg-purple-600 text-white' : 'hover:bg-gray-700'}`}>
                    <Settings className="mr-3" size={18} /> Settings
                </button>
                 <button onClick={() => navigate('/')} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors hover:bg-gray-700">
                    <LogOut className="mr-3 rotate-180" size={18}/> Home Page
                </button>
                <button onClick={handleLogout} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors text-red-400 hover:bg-red-900/50">
                    <LogOut className="mr-3" size={18} /> Logout
                </button>
            </div>
        </div>
    );
};

const FounderVerificationTab: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const api = useApi();

    const fetchUsers = useCallback(async () => {
        setLoading(true); setError('');
        try {
            const data = await api('/api/users');
            setUsers(data.filter((u: any) => u.userType !== 'Admin' && u.userType !== 'SuperAdmin'));
        } catch (err: any) { setError(err.message || 'Failed to fetch users.'); } 
        finally { setLoading(false); }
    }, [api]);
    
    useEffect(() => { fetchUsers(); }, [fetchUsers]);

    const handleStatusChange = async (id: string, status: string) => {
        try {
            await api(`/api/users/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
            fetchUsers();
        } catch (err: any) { alert(`Failed to update status: ${err.message}`); }
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-3xl font-bold text-white">Founder Verification</h2>
                    <p className="text-gray-400 text-sm mt-1">Review and verify new user registrations.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <input type="text" placeholder="Search founders..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg w-64 text-white focus:ring-2 focus:ring-purple-500" />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    </div>
                    <button onClick={fetchUsers} className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition" disabled={loading}>
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                </div>
            </div>
            <div className="bg-slate-800 rounded-xl shadow-lg overflow-x-auto border border-slate-700">
                <table className="w-full text-sm text-left text-gray-300">
                    <thead className="text-xs text-gray-400 uppercase bg-slate-900/50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">User Type</th>
                            <th scope="col" className="px-6 py-3">Registration Date</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && <tr><td colSpan={6} className="text-center p-6 text-gray-400">Loading users...</td></tr>}
                        {error && <tr><td colSpan={6} className="text-center p-6 text-red-400">{error}</td></tr>}
                        {!loading && filteredUsers.length === 0 && <tr><td colSpan={6} className="text-center p-6 text-gray-400">No users found.</td></tr>}
                        {filteredUsers.map(user => (
                            <tr key={user._id} className="border-b border-slate-700 hover:bg-slate-700/50">
                                <td className="px-6 py-4 font-medium text-white">{user.name}</td>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4">{user.userType}</td>
                                <td className="px-6 py-4">{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    <select value={user.status} onChange={(e) => handleStatusChange(user._id, e.target.value)} className={`text-xs font-semibold border-0 rounded-full px-2 py-1 appearance-none focus:ring-0 cursor-pointer bg-slate-700 ${
                                            user.status === 'Verified' ? 'text-green-400' : 
                                            user.status === 'Rejected' ? 'text-red-400' : 'text-yellow-400'}`}>
                                        <option value="Pending">Pending</option>
                                        <option value="Verified">Verified</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </td>
                                <td className="px-6 py-4 text-center">
                                     <button className="text-purple-400 hover:text-purple-300 p-1">View Details</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


export const AdminDashboard: React.FC = () => {
    const [activeView, setActiveView] = useState('userMgmt');

    useEffect(() => {
        const openSettings = localStorage.getItem('openSettings');
        if (openSettings === 'true') {
            setActiveView('settings');
            localStorage.removeItem('openSettings');
        }
    }, []);

    const renderContent = () => {
        switch (activeView) {
            case 'settings':
                return <DashboardSettingsView />;
            case 'userMgmt':
            default:
                return <FounderVerificationTab />;
        }
    };

    return (
        <div className="flex bg-slate-900 min-h-screen">
            <Sidebar activeView={activeView} setActiveView={setActiveView} />
            <main className="flex-grow p-8">
                {renderContent()}
            </main>
        </div>
    );
};
