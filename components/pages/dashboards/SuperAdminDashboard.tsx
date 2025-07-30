
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, UserCheck, UserPlus, BarChart2, Settings, RefreshCw, Search, Trash2, Eye, X, Check, Shield, Briefcase, MessageSquare, Phone, Database, Home, Users, MoreVertical, Edit, Circle, Donut, BarChartHorizontal, TrendingUp, Wallet, FileText, PieChart } from 'lucide-react';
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
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...options.headers,
        };
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(url, { ...options, headers });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || `Request failed with status ${response.status}`);
        }
        return data;
    }, []);

    return fetchApi;
};

const Sidebar: React.FC<{activeTab: string; setActiveTab: (tab: string) => void}> = ({ activeTab, setActiveTab}) => {
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('openSettings');
        navigate('/auth');
    };
    
    const navItems = [
        { id: 'userMgmt', name: 'User Management', icon: <UserCheck size={18}/> },
        { id: 'adminMgmt', name: 'Admin Management', icon: <Shield size={18}/> },
        { id: 'investorQueries', name: 'Investor Queries', icon: <MessageSquare size={18}/> },
        { id: 'founderResponses', name: 'Founder Responses', icon: <Briefcase size={18}/> },
        { id: 'productSubmissions', name: 'Product Submissions', icon: <FileText size={18}/> },
        { id: 'serviceRequests', name: 'Service Requests', icon: <Settings size={18}/> },
        { id: 'zoomCalls', name: 'Zoom Calls', icon: <Phone size={18}/> },
        { id: 'docReview', name: 'Document Review', icon: <FileText size={18}/> },
        { id: 'analytics', name: 'Website Analytics', icon: <BarChart2 size={18}/> },
    ];
    
    return (
        <div className="w-64 bg-[#0d1c32] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
            <div className="p-5 text-center border-b border-gray-700/50">
                <h1 className="text-2xl font-black tracking-tighter text-white">Admin Panel</h1>
            </div>
             <nav className="flex-grow p-3 space-y-1">
                <p className="px-3 pt-2 pb-1 text-xs text-gray-500 uppercase font-semibold">Dashboard</p>
                 {navItems.map(item => (
                     <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-inner' : 'hover:bg-gray-700'}`}
                    >
                       <span className="mr-3">{item.icon}</span> {item.name}
                    </button>
                 ))}
            </nav>
            <div className="p-3 border-t border-gray-700/50">
                <p className="px-3 pt-2 pb-1 text-xs text-gray-500 uppercase font-semibold">Navigation</p>
                <button onClick={() => navigate('/')} className="w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors hover:bg-gray-700">
                    <Home className="mr-3" size={18}/> Home Page
                </button>
                <button onClick={handleLogout} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors text-red-400 hover:bg-red-900/50">
                    <LogOut className="mr-3" size={18}/> Logout
                </button>
                <div className='text-center text-xs text-gray-600 mt-4'>metavertex.co.uk</div>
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
            setUsers(data.filter((u:any) => u.userType !== 'SuperAdmin' && u.userType !== 'Admin'));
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
    
    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api(`/api/users/${id}`, { method: 'DELETE' });
                fetchUsers();
            } catch (err: any) { alert(`Failed to delete user: ${err.message}`); }
        }
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-200">Founder Verification</h3>
                 <div className="flex items-center gap-4">
                    <button onClick={fetchUsers} className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition" disabled={loading}>
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                    <div className="relative">
                        <input type="text" placeholder="Search founders..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg w-64 text-white focus:ring-2 focus:ring-indigo-500" />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    </div>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-600">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">User Type</th>
                             <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3">Registration Date</th>
                            <th scope="col" className="px-6 py-3 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && <tr><td colSpan={6} className="text-center p-6">Loading...</td></tr>}
                        {error && <tr><td colSpan={6} className="text-center p-6 text-red-500">{error}</td></tr>}
                        {!loading && filteredUsers.length === 0 && <tr><td colSpan={6} className="text-center p-6">No users found</td></tr>}
                        {filteredUsers.map(user => (
                            <tr key={user._id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-medium text-gray-900">{user.name}</td>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4">{user.userType}</td>
                                <td className="px-6 py-4">
                                     <span className={`text-xs font-semibold inline-flex items-center px-2.5 py-0.5 rounded-full ${
                                            user.status === 'Verified' ? 'bg-green-100 text-green-800' : 
                                            user.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-purple-100 text-purple-800'}`}>{user.status}</span>
                                </td>
                                <td className="px-6 py-4">{new Date(user.createdAt).toLocaleDateString()}</td>
                                <td className="px-6 py-4 flex items-center justify-center gap-2">
                                    <button onClick={() => alert("View Details clicked")} className="text-indigo-600 hover:text-indigo-800 p-1 font-semibold">View Details</button>
                                    <button onClick={() => handleDelete(user._id)} className="text-red-600 hover:text-red-800 p-1 font-semibold">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const AdminManagementTab: React.FC = () => {
    const [admins, setAdmins] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreateAdmin, setShowCreateAdmin] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const api = useApi();

    const fetchAdmins = useCallback(async () => {
        setLoading(true);
        try {
            const users = await api('/api/users');
            setAdmins(users.filter((u: any) => u.userType === 'Admin'));
        } catch (err: any) {
            setError(err.message || 'Failed to fetch admins');
        } finally { setLoading(false); }
    }, [api]);

    useEffect(() => { fetchAdmins(); }, [fetchAdmins]);
    
    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this admin?')) {
            try {
                await api(`/api/users/${id}`, { method: 'DELETE' });
                fetchAdmins();
            } catch (err: any) { alert(`Failed to delete admin: ${err.message}`); }
        }
    };

    const CreateAdminForm = () => {
        // This component would live in a modal in a real app
        const [formData, setFormData] = useState({ name: '', email: '', password: '' });
        const [permissions, setPermissions] = useState<string[]>([]);
        const [formError, setFormError] = useState('');
        const [submitting, setSubmitting] = useState(false);
        const allPermissions = ["products", "users", "analytics", "requests"];

        const handleSubmit = async (e: React.FormEvent) => {
            e.preventDefault();
            setSubmitting(true); setFormError('');
            try {
                await api('/api/users/create-admin', { method: 'POST', body: JSON.stringify({ ...formData, permissions }) });
                setShowCreateAdmin(false);
                fetchAdmins();
            } catch (err: any) { setFormError(err.message); } 
            finally { setSubmitting(false); }
        };

        return (
            <div className="bg-white p-6 rounded-xl shadow-lg border mb-6">
                <h4 className="text-xl font-bold text-gray-800 mb-4">Create New Admin</h4>
                {formError && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{formError}</div>}
                <form onSubmit={handleSubmit} className="space-y-4">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input type="text" placeholder="Full Name" required onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg"/>
                        <input type="email" placeholder="Email" required onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg"/>
                        <input type="password" placeholder="Password" required onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg"/>
                    </div>
                     <div className="flex flex-wrap gap-4 items-center">
                        <label className="font-medium text-gray-700">Permissions:</label>
                        {allPermissions.map(p => (
                            <label key={p} className="flex items-center gap-2"><input type="checkbox" onChange={() => setPermissions(prev => prev.includes(p) ? prev.filter(i => i !== p) : [...prev, p])}/> {p.charAt(0).toUpperCase() + p.slice(1)}</label>
                        ))}
                    </div>
                    <div className="flex justify-end gap-3"><button type="button" onClick={() => setShowCreateAdmin(false)} className="px-4 py-2 bg-gray-200 rounded-lg">Cancel</button><button type="submit" disabled={submitting} className="px-4 py-2 bg-indigo-600 text-white rounded-lg">{submitting ? "Creating..." : "Create"}</button></div>
                </form>
            </div>
        );
    }
    
    const filteredAdmins = admins.filter(admin =>
        admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.uniqueId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-200">Admin Management</h3>
                <div className="flex items-center gap-2">
                    <div className="relative"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><input type="text" placeholder="Search admins..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white w-64"/></div>
                    <button onClick={fetchAdmins} className="p-2.5 bg-slate-700 text-white rounded-lg hover:bg-slate-600"><RefreshCw size={16} className={loading ? 'animate-spin' : ''}/></button>
                    <button onClick={() => setShowCreateAdmin(!showCreateAdmin)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2">{showCreateAdmin ? <X size={16}/> : <UserPlus size={16}/>} {showCreateAdmin ? 'Cancel' : 'Create Admin'}</button>
                </div>
            </div>
            {showCreateAdmin && <CreateAdminForm />}
            <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
                 <table className="w-full text-sm text-left text-gray-600">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th className="px-6 py-3">Name</th><th className="px-6 py-3">Email</th><th className="px-6 py-3">Unique ID</th><th className="px-6 py-3">Permissions</th><th className="px-6 py-3">Assign Task</th><th className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && <tr><td colSpan={6} className="text-center p-6">Loading...</td></tr>}
                        {error && <tr><td colSpan={6} className="text-center p-6 text-red-500">{error}</td></tr>}
                        {!loading && filteredAdmins.length === 0 && <tr><td colSpan={6} className="text-center p-6">No admins found</td></tr>}
                        {filteredAdmins.map(admin => (
                            <tr key={admin._id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-medium text-gray-900">{admin.name}</td>
                                <td className="px-6 py-4">{admin.email}</td>
                                <td className="px-6 py-4"><span className="font-mono bg-gray-100 px-2 py-1 rounded-md text-xs">{admin.uniqueId}</span></td>
                                <td className="px-6 py-4 flex flex-wrap gap-1">
                                    {admin.permissions.length > 0 ? admin.permissions.map((p:string) => <span key={p} className="text-xs bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full font-semibold">{p}</span>) : <span className="text-xs text-gray-400">None</span>}
                                </td>
                                 <td className="px-6 py-4"><button className="px-3 py-1 bg-gray-200 text-gray-800 text-xs font-semibold rounded-md hover:bg-gray-300">Assign Task</button></td>
                                <td className="px-6 py-4 flex items-center gap-2">
                                    <a href={`mailto:${admin.email}`} className="p-1.5 text-gray-500 hover:text-indigo-600"><Eye size={16}/></a>
                                    <button onClick={() => handleDelete(admin._id)} className="p-1.5 text-gray-500 hover:text-red-600"><Trash2 size={16}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                 </table>
            </div>
        </div>
    );
};

const WebsiteAnalyticsTab: React.FC = () => {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const api = useApi();

    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        try {
            const result = await api('/api/users/analytics/website');
            setData(result);
        } catch (error) { console.error(error); } 
        finally { setLoading(false); }
    }, [api]);

    useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

    if (loading) return <div className="text-center p-10 text-white">Loading Analytics...</div>;
    if (!data) return <div className="text-center p-10 text-red-400">Failed to load analytics.</div>;

    const { navigationStatistics, userEngagement, userTypeDistribution } = data;

    return (
        <div className="bg-[#f0f2f5] p-6 rounded-xl">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-2xl font-bold text-gray-800">Website Analytics</h3>
                    <p className="text-gray-600">Track user visits, navigation, and registrations</p>
                </div>
                <button onClick={fetchAnalytics} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2"><RefreshCw size={16} /> Refresh Data</button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h4 className="font-bold text-gray-800 mb-4">Navigation Statistics</h4>
                        <p className="text-sm text-gray-500 mb-1">Page visits by section</p>
                        <div className="flex items-end gap-2">
                             <p className="text-2xl font-bold">{navigationStatistics.totalPageViews}</p>
                             <p className="text-gray-500 text-sm mb-1">Total page views</p>
                        </div>
                        <div className="space-y-4 mt-4">
                            {navigationStatistics.bySection.map((item: any) => (
                                <div key={item.name}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="font-medium text-gray-700">{item.name}</span>
                                        <span className="text-gray-500">{item.views} views ({item.percentage}%)</span>
                                    </div>
                                    <div className="bg-gray-200 rounded-full h-2.5"><div className="bg-blue-600 h-2.5 rounded-full" style={{width: `${item.percentage}%`}}></div></div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                         <h4 className="font-bold text-gray-800 mb-4">User Type Distribution</h4>
                         <p className="text-sm text-gray-500 mb-4">Breakdown of registered users by category</p>
                         <div className="space-y-4">
                            {userTypeDistribution.breakdown.map((item: any) => (
                                <div key={item.category}>
                                     <div className="flex justify-between text-sm mb-1">
                                        <div className="font-medium text-gray-700 flex items-center"><Circle size={8} className="mr-2 text-indigo-500 fill-current" />{item.category}</div>
                                        <span>{item.value} users ({item.percentage}%)</span>
                                    </div>
                                    <div className="bg-gray-200 rounded-full h-2.5"><div className="bg-indigo-500 h-2.5 rounded-full" style={{width: `${item.percentage}%`}}></div></div>
                                </div>
                            ))}
                         </div>
                    </div>
                </div>
                <div className="space-y-6">
                     <div className="bg-green-100 p-6 rounded-lg shadow-sm border border-green-200">
                        <h4 className="font-bold text-green-800 mb-2">User Engagement</h4>
                        <p className="text-sm text-green-700 mb-4">Signed-in users & activity periods</p>
                        <div className="flex items-baseline gap-2">
                             <h3 className="text-3xl font-bold text-green-800">{userEngagement.totalUsers.regular + userEngagement.totalUsers.admin}</h3>
                             <p className="font-semibold">Total Users</p>
                        </div>
                        <p className="text-xs text-green-600">{userEngagement.totalUsers.regular} Regular, {userEngagement.totalUsers.admin} Admin</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {Object.entries(userEngagement.summary).map(([key, value]) => (
                            <div key={key} className="bg-purple-50 p-4 rounded-lg text-center border border-purple-100">
                                <p className="text-2xl font-bold text-purple-800">{value as number}</p>
                                <p className="text-xs font-semibold text-purple-700 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                            </div>
                        ))}
                    </div>
                     <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h4 className="font-bold text-gray-800 mb-2">Visits by Time Period</h4>
                         <div className="flex justify-around text-center">
                            <div><p className="text-2xl font-bold">{userEngagement.signedInUsers.today}</p><p className="text-xs text-gray-500">Today</p></div>
                            <div><p className="text-2xl font-bold">{userEngagement.signedInUsers.thisWeek}</p><p className="text-xs text-gray-500">This Week</p></div>
                             <div><p className="text-2xl font-bold">{userEngagement.signedInUsers.thisMonth}</p><p className="text-xs text-gray-500">This Month</p></div>
                        </div>
                     </div>
                     <div className="bg-white p-6 rounded-lg shadow-sm flex items-center gap-4">
                        <div className="relative">
                            <svg className="w-24 h-24 transform -rotate-90"><circle className="text-gray-200" strokeWidth="10" stroke="currentColor" fill="transparent" r="40" cx="48" cy="48"/><circle className="text-blue-600" strokeWidth="10" strokeDasharray={2 * Math.PI * 40} strokeDashoffset={(2 * Math.PI * 40) * (1 - userEngagement.donutChart.signedIn / userEngagement.donutChart.total)} strokeLinecap="round" stroke="currentColor" fill="transparent" r="40" cx="48" cy="48"/></svg>
                            <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-blue-800">{Math.round(userEngagement.donutChart.signedIn / userEngagement.donutChart.total * 100)}%</span>
                        </div>
                         <div><h4 className="font-bold text-gray-800">Signed-in Users</h4><p className="text-sm text-gray-500">{userEngagement.donutChart.signedIn} out of {userEngagement.donutChart.total} total users are active.</p></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PlaceholderTab: React.FC<{title: string}> = ({title}) => (
    <div className="text-center p-10 bg-slate-800 rounded-lg shadow-md border border-slate-700">
        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-400">This feature is under development and coming soon.</p>
    </div>
);


export const SuperAdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState('userMgmt');
    
    useEffect(() => {
        const openSettings = localStorage.getItem('openSettings');
        if (openSettings === 'true') {
            setActiveTab('settings');
            localStorage.removeItem('openSettings');
        }
    }, []);

    const renderActiveTab = () => {
        switch(activeTab) {
            case 'userMgmt': return <FounderVerificationTab />;
            case 'adminMgmt': return <AdminManagementTab />;
            case 'analytics': return <WebsiteAnalyticsTab />;
            case 'settings': return <DashboardSettingsView />;
            case 'investorQueries': return <PlaceholderTab title="Investor Queries" />;
            case 'founderResponses': return <PlaceholderTab title="Founder Responses" />;
            case 'productSubmissions': return <PlaceholderTab title="Product Submissions" />;
            case 'serviceRequests': return <PlaceholderTab title="Service Requests" />;
            case 'zoomCalls': return <PlaceholderTab title="Zoom Calls" />;
            case 'docReview': return <PlaceholderTab title="Document Review" />;
            default: return <PlaceholderTab title="Coming Soon"/>;
        }
    };
    
    return (
        <div className="flex bg-[#1e293b] min-h-screen">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
            <main className={`flex-grow p-6 transition-colors duration-300 ${activeTab === 'analytics' ? 'bg-[#f0f2f5]' : 'bg-[#1e293b]'}`}>
                {renderActiveTab()}
            </main>
        </div>
    );
};
