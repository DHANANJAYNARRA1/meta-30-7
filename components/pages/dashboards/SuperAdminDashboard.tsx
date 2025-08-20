import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, UserCheck, UserPlus, BarChart2, Settings, RefreshCw, Search, Trash2, Eye, X, Shield, Briefcase, MessageSquare, Phone, Database, Home, Circle, BarChartHorizontal, TrendingUp, Wallet, Building, PieChart, User, FileText } from 'lucide-react';
import WebSocketClient from '../../../websocketClient';
import { DashboardSettingsView } from './DashboardSettingsView';
import CreateAdminForm from '../../../components/AdminForm';
import { userAPI } from '../../../api';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    BarElement,
    LineElement,
    PointElement, // Ensure PointElement is registered
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    Title
} from 'chart.js';

// Register the components
ChartJS.register(
    ArcElement,
    BarElement,
    LineElement,
    PointElement, // Register PointElement to fix the error
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    Title
);
// Fixing ErrorBoundary class

interface ErrorBoundaryProps {
    children: React.ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return <div>Something went wrong while rendering the chart.</div>;
        }

        return this.props.children;
    }
}

type ApiOptions = Omit<RequestInit, 'headers'> & {
    headers?: Record<string, string>;
};

const useApi = () => {
    const getAuthToken = () => {
        const userInfo = localStorage.getItem('userInfo');
        return userInfo ? JSON.parse(userInfo).token : null;
    };

    const fetchApi = useCallback(async (endpoint: string, options: ApiOptions = {}) => {
        const token = getAuthToken();
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...options.headers,
        };
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }

        console.log(`Making API request to: ${endpoint}`);
        try {
            const response = await fetch(endpoint, { ...options, headers });
            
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
            console.error(`API request error for ${endpoint}:`, error);
            if (error instanceof Error) {
                throw error;
            } else {
                throw new Error(`Unknown error occurred while fetching ${endpoint}`);
            }
        }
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
        { id: 'analytics', name: 'Website Analytics', icon: <BarChart2 size={18}/> },
        { id: 'productInterest', name: 'Product Interest Analysis', icon: <PieChart size={18}/> },
        { id: 'superadminDashboard', name: 'Superadmin Dashboard', icon: <Home size={18}/> },
        { id: 'founderDashboard', name: 'Founder Dashboard', icon: <Briefcase size={18}/> },
        { id: 'mentorDashboard', name: 'Mentor Dashboard', icon: <Phone size={18}/> },
        { id: 'investorDashboard', name: 'Investor Dashboard', icon: <TrendingUp size={18}/> },
        { id: 'organizationDashboard', name: 'Organization Dashboard', icon: <Building size={18}/> },
        { id: 'knowledgeInvestor', name: 'Knowledge Investor Dashboard', icon: <Database size={18}/> },
        { id: 'financeInvestor', name: 'Finance Investor Dashboard', icon: <Wallet size={18}/> },
        { id: 'settings', name: 'Dashboard Settings', icon: <Settings size={18}/> },
    ];
    
    return (
        <div className="w-64 bg-[#0d1c32] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
            <div className="p-5 text-center border-b border-gray-700/50">
                <div className="w-16 h-16 rounded-full bg-indigo-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg overflow-hidden">
                    <Shield size={32} className="text-white" />
                </div>
                <h1 className="text-2xl font-black tracking-tighter text-white">SuperAdmin Panel</h1>
                <div className="mt-2 mb-1">
                    <p className="text-sm text-indigo-300">Welcome, <span className="font-semibold text-white">{userInfo.name || 'Admin'}</span>!</p>
                </div>
                <p className="text-xs text-gray-400 mt-1">ID: <span className="font-mono bg-indigo-800 px-2 py-0.5 rounded-md text-blue-200">{userInfo.uniqueId || 'SA-ADMIN'}</span></p>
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

const UsersManagementTab: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const api = useApi();
    const socketRef = useRef<typeof WebSocketClient | null>(null);

    const fetchUsers = useCallback(async () => {
        console.log('Fetching users...');
        setLoading(true); setError('');
        try {
            const data = await api('/api/users');
            console.log('Users API response:', data);
            
            if (!Array.isArray(data)) {
                console.error('Expected array of users but got:', typeof data);
                setError('Invalid data format received from server');
                setUsers([]);
                return;
            }
            
            const filteredUsers = data.filter((u:any) => u.userType !== 'SuperAdmin' && u.userType !== 'Admin');
            console.log(`Filtered ${data.length} users to ${filteredUsers.length} non-admin users`);
            setUsers(filteredUsers);
        } catch (err: any) { 
            console.error('Error fetching users:', err);
            setError(err.message || 'Failed to fetch users.'); 
        } 
        finally { setLoading(false); }
    }, [api]);
    
    useEffect(() => { 
        fetchUsers(); 
        
        // Initialize WebSocket connection
        const token = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : '';
        if (token) {
            // Store WebSocket client in ref to prevent recreation on re-renders
            if (!socketRef.current) {
                socketRef.current = WebSocketClient;
            }
            
            // Connect only if not already connected
            if (!socketRef.current.isConnected()) {
                console.log('Initializing WebSocket connection for user management');
                socketRef.current.connect(token)
                    .then(() => {
                        console.log('WebSocket connection established successfully');
                    })
                    .catch(err => {
                        console.error('Failed to establish WebSocket connection:', err);
                        // Continue without WebSocket - app will work with polling
                    });
            }
            
            // Listen for user deletion events
            const unsubscribe = socketRef.current.on('user:deleted', (data: any) => {
                console.log('Real-time user deletion event received:', data);
                // Update users list by removing the deleted user
                setUsers(prevUsers => prevUsers.filter(user => user._id !== data.user._id));
            });
            
            // Return cleanup function that uses the unsubscribe function
            return () => {
                unsubscribe();
            };
        }
        
        // Cleanup WebSocket connection on component unmount
        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [fetchUsers]);

    // Status change functionality is handled elsewhere
    
    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                // Use the userAPI instead of direct fetch
                await userAPI.deleteUser(id);
                console.log('User deleted successfully');
                fetchUsers();
            } catch (err: any) { 
                console.error('Delete error:', err);
                alert(`Failed to delete user: ${err.message}`); 
            }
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
                             <th scope="col" className="px-6 py-3">Unique ID</th>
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
                                <td className="px-6 py-4 font-medium text-gray-900">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                                            {user.profileImage ? (
                                                <img src={`${window.location.hostname === 'localhost' ? 'http://localhost:5001' : ''}${user.profileImage}`} alt={user.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <User size={20} className="text-gray-400" />
                                            )}
                                        </div>
                                        <span>{user.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4">{user.userType}</td>
                                <td className="px-6 py-4">
                                     <span className="font-mono text-xs font-semibold inline-flex items-center px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-800">{user.uniqueId || 'N/A'}</span>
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
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateAdmin, setShowCreateAdmin] = useState(false);
    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);
    const api = useApi();
    const socketRef = useRef<typeof WebSocketClient | null>(null);
    
    // Define fetchDashboardStats to update dashboard statistics
    const fetchDashboardStats = useCallback(async () => {
        try {
            // Fetch user statistics
            await api('/api/users/analytics/website');
            
            // Fetch recent activities
            const recentActivitiesData = await api('/api/activity?limit=10');
            
            // Format recent activities for display
            recentActivitiesData.map((activity: any, index: number) => {
                let action = 'Unknown Action';
                let status = 'Completed';
                
                // Map activity types to readable actions
                switch(activity.activityType) {
                    case 'login':
                        action = 'User Login';
                        break;
                    case 'logout':
                        action = 'User Logout';
                        break;
                    case 'page_visit':
                        action = `Page Visit: ${activity.page || 'Unknown'}`;
                        break;
                    default:
                        action = activity.activityType || 'System Activity';
                }
                
                return {
                    id: activity._id || index,
                    action,
                    user: activity.user?.name || 'System',
                    timestamp: activity.createdAt,
                    status
                };
            });
            
            console.log('Dashboard statistics updated after admin action');
        } catch (err: any) {
            console.error('Error updating dashboard stats:', err);
        }
    }, [api]);

    const fetchAdmins = useCallback(async () => {
        console.log('Fetching admins...');
        setLoading(true);
        setError('');
        try {
            const users = await api('/api/users');
            console.log('Admin fetch - Users API response:', users);
            
            if (!Array.isArray(users)) {
                console.error('Expected array of users but got:', typeof users);
                setError('Invalid data format received from server');
                setAdmins([]);
                return;
            }
            
            const filteredAdmins = users.filter((u: any) => u.userType === 'Admin');
            console.log(`Filtered ${users.length} users to ${filteredAdmins.length} admin users`);
            setAdmins(filteredAdmins);
        } catch (err: any) {
            console.error('Error fetching admins:', err);
            setError(err.message || 'Failed to fetch admins');
        } finally { setLoading(false); }
    }, [api]);

    useEffect(() => {
        // Fetch admins immediately on component mount
        fetchAdmins();
        
        // Initialize WebSocket connection
        const token = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo') || '{}').token : '';
        if (token) {
            // Store WebSocket client in ref to prevent recreation on re-renders
            if (!socketRef.current) {
                socketRef.current = WebSocketClient;
            }
            
            // Connect only if not already connected
            if (!socketRef.current.isConnected()) {
                console.log('Initializing WebSocket connection for admin management');
                socketRef.current.connect(token)
                    .then(() => {
                        console.log('WebSocket connection established successfully for admin management');
                    })
                    .catch(err => {
                        console.error('Failed to establish WebSocket connection for admin management:', err);
                        // Continue without WebSocket - app will work with polling
                    });
            }
            
            // Store unsubscribe functions to clean up properly
            const unsubscribeFunctions: (() => void)[] = [];
            
            // Listen for admin creation events
            const unsubscribeCreated = socketRef.current.on('admin:created', (data: any) => {
                console.log('Real-time admin creation event received:', data);
                // Update admins list by adding the new admin
                setAdmins(prevAdmins => [data.admin, ...prevAdmins]);
            });
            unsubscribeFunctions.push(unsubscribeCreated);
            
            // Listen for user deletion events (which could include admins)
            const unsubscribeDeleted = socketRef.current.on('user:deleted', (data: any) => {
                console.log('Real-time user deletion event received:', data);
                if (data.user.userType === 'Admin') {
                    // Update admins list by removing the deleted admin
                    setAdmins(prevAdmins => prevAdmins.filter(admin => admin._id !== data.user._id));
                }
            });
            unsubscribeFunctions.push(unsubscribeDeleted);
            
            // Set up auto-refresh interval (every 60 seconds) as a fallback
            // Increased from 30 to 60 seconds to reduce server load
            const interval = window.setInterval(() => {
                fetchAdmins();
            }, 60000);
            
            setRefreshInterval(interval);
            
            // Clean up interval and WebSocket listeners on component unmount
            return () => {
                // Clear the refresh interval
                if (refreshInterval) {
                    window.clearInterval(refreshInterval);
                }
                
                // Unsubscribe from all WebSocket events
                unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
                
                // Note: We don't disconnect the socket here to prevent issues with other components
                // that might be using the same socket connection
            };
        } else {
            // If no token, just set up the refresh interval
            const interval = window.setInterval(() => {
                fetchAdmins();
            }, 60000);
            
            setRefreshInterval(interval);
            
            return () => {
                if (refreshInterval) {
                    window.clearInterval(refreshInterval);
                }
            };
        }
    }, [fetchAdmins]);
    
    // Cleanup is handled in the main useEffect
    
    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this admin?')) {
            try {
                // Use the userAPI instead of direct api call for consistency
                await userAPI.deleteUser(id);
                console.log('Admin deleted successfully');
                // Refresh the admin list
                fetchAdmins();
                // Also refresh dashboard stats to update user counts
                fetchDashboardStats();
            } catch (err: any) { 
                console.error('Delete error:', err);
                alert(`Failed to delete admin: ${err.message}`); 
            }
        }
    };

    const handleViewDetails = (admin: any) => {
        // Display admin details in a modal or alert for now
        const permissionsText = admin.permissions && admin.permissions.length > 0 
            ? admin.permissions.join(', ') 
            : 'None';
            
        alert(`Admin Details:\n\nName: ${admin.name}\nEmail: ${admin.email}\nID: ${admin.uniqueId}\nPermissions: ${permissionsText}\nCreated: ${new Date(admin.createdAt).toLocaleDateString()}`);
    };

    // Add event listener for custom admin:created event
    useEffect(() => {
        const handleAdminCreated = (event: any) => {
            console.log('Received admin:created custom event:', event.detail);
            if (event.detail && event.detail.admin) {
                // Update the admins list with the new admin
                setAdmins(prevAdmins => {
                    // Check if admin already exists to prevent duplicates
                    const exists = prevAdmins.some(admin => admin._id === event.detail.admin._id);
                    if (!exists) {
                        return [event.detail.admin, ...prevAdmins];
                    }
                    return prevAdmins;
                });
            }
        };
        
        // Add event listener
        window.addEventListener('admin:created', handleAdminCreated);
        
        // Clean up
        return () => {
            window.removeEventListener('admin:created', handleAdminCreated);
        };
    }, []);
    
    const CreateAdminFormWrapper = () => {
        const handleSuccess = () => {
            console.log('Admin creation successful');
            setShowCreateAdmin(false);
            
            // Refresh the admin list
            fetchAdmins();
            // Also refresh dashboard stats to update user counts
            fetchDashboardStats();
        };
        
        const handleCancel = () => {
            setShowCreateAdmin(false);
        };

        return (
            <div className="mb-6">
                <CreateAdminForm onSuccess={handleSuccess} onCancel={handleCancel} />
            </div>
        );
    }
    
    const filteredAdmins = admins.filter(admin =>
        admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.uniqueId?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-200">Admin Management</h3>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={fetchAdmins} 
                        className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition" 
                        disabled={loading}
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                    <div className="relative">
                        <input 
                            type="text" 
                            placeholder="Search admins..." 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                            className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg w-64 text-white focus:ring-2 focus:ring-indigo-500" 
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    </div>
                    <button
                        onClick={() => setShowCreateAdmin(!showCreateAdmin)}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 transition"
                    >
                        {showCreateAdmin ? <X size={18}/> : <UserPlus size={18}/>} {showCreateAdmin ? 'Cancel' : 'New Admin'}
                    </button>
                </div>
            </div>
            {showCreateAdmin && <CreateAdminFormWrapper />}
            <div className="bg-white/10 backdrop-blur-sm rounded-xl shadow-lg overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-300">
                    <thead className="text-xs text-gray-300 uppercase bg-gray-800/70">
                        <tr>
                            <th className="px-6 py-3">Name</th>
                            <th className="px-6 py-3">Email</th>
                            <th className="px-6 py-3">Unique ID</th>
                            <th className="px-6 py-3">Permissions</th>
                            <th className="px-6 py-3">Assign Task</th>
                            <th className="px-6 py-3 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && <tr><td colSpan={6} className="text-center p-6 text-gray-400">Loading...</td></tr>}
                        {error && <tr><td colSpan={6} className="text-center p-6 text-red-400">Error: {error}</td></tr>}
                        {!loading && filteredAdmins.length === 0 && <tr><td colSpan={6} className="text-center p-6 text-gray-400">No admins found</td></tr>}
                        {filteredAdmins.map(admin => (
                            <tr key={admin._id} className="border-b border-gray-700/30 hover:bg-gray-700/20">
                                <td className="px-6 py-4 font-medium text-gray-200">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-700 flex items-center justify-center">
                                            {admin.profileImage ? (
                                                <img src={`${window.location.hostname === 'localhost' ? 'http://localhost:5001' : ''}${admin.profileImage}`} alt={admin.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <User size={20} className="text-gray-400" />
                                            )}
                                        </div>
                                        <span>{admin.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">{admin.email}</td>
                                <td className="px-6 py-4"><span className="font-mono bg-gray-700 px-2 py-1 rounded-md text-xs text-gray-300">{admin.uniqueId}</span></td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-1">
                                        {admin.permissions && admin.permissions.length > 0 ? 
                                            admin.permissions.map((p:string) => (
                                                <span key={p} className="text-xs bg-indigo-900/60 text-indigo-200 px-2 py-0.5 rounded-full font-semibold">
                                                    {p.charAt(0).toUpperCase() + p.slice(1)}
                                                </span>
                                            )) : 
                                            <span className="text-xs text-gray-500">None</span>
                                        }
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <button 
                                        className="px-3 py-1 bg-gray-700 text-gray-200 text-xs font-semibold rounded-md hover:bg-gray-600 transition"
                                        onClick={() => alert('Task assignment feature coming soon!')}
                                    >
                                        Assign Task
                                    </button>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-center gap-2">
                                        <button 
                                            onClick={() => handleViewDetails(admin)} 
                                            className="p-1.5 text-gray-400 hover:text-indigo-400 transition"
                                            title="View Details"
                                        >
                                            <Eye size={16}/>
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(admin._id)} 
                                            className="p-1.5 text-gray-400 hover:text-red-400 transition"
                                            title="Delete Admin"
                                        >
                                            <Trash2 size={16}/>
                                        </button>
                                    </div>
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
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);
    const api = useApi();

    const fetchAnalyticsData = useCallback(async () => {
        setLoading(true);
        setErrorMessage(null);
        try {
            // Make API call to fetch real-time website analytics
            const result = await api('/api/users/analytics/website', {
                method: 'GET',
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });
            
            console.log('Website analytics fetched:', result);
            setData(result);
        } catch (err: any) {
            console.error('Error fetching website analytics:', err);
            setErrorMessage(err.message || 'Failed to fetch website analytics');
            
            // Use mock data as fallback if API fails
            setData({
                navigationStatistics: {
                    totalPageViews: 352,
                    bySection: [
                        { name: 'Home Page', views: 124, percentage: 35 },
                        { name: 'Products Page', views: 87, percentage: 25 },
                        { name: 'Services Page', views: 75, percentage: 21 },
                        { name: 'Solutions Page', views: 45, percentage: 13 },
                        { name: 'About Us Page', views: 21, percentage: 6 }
                    ]
                },
                userEngagement: {
                    totalUsers: { regular: 124, admin: 8 },
                    summary: {
                        productInterests: 13,
                        serviceRequests: 4,
                        totalEngagements: 17
                    },
                    signedInUsers: {
                        today: 12,
                        thisWeek: 34,
                        thisMonth: 86
                    },
            donutChart: {
                signedIn: 132,
                total: 180
            }
        },
        userTypeDistribution: {
            breakdown: [
                { category: 'Investors', value: 4, percentage: 30 },
                { category: 'Founders', value: 3, percentage: 25 },
                { category: 'Regular Users', value: 5, percentage: 45 }
            ]
        }
    });
        } finally {
            setLoading(false);
        }
    }, [api]);
    
    // Initial data fetch
    useEffect(() => {
        fetchAnalyticsData();
        
        // Set up auto-refresh every 30 seconds
        const interval = window.setInterval(() => {
            fetchAnalyticsData();
        }, 30000);
        
        setRefreshInterval(interval);
        
        // Clean up on component unmount
        return () => {
            if (refreshInterval) {
                window.clearInterval(refreshInterval);
            }
        };
    }, [fetchAnalyticsData]);
    
    // Refresh is handled directly with the RefreshCw button

    if (loading) return <div className="text-center p-10 text-white">Loading Analytics...</div>;
    
    if (!data) {
        return (
            <div className="text-center p-10">
                <div className="text-red-400 text-xl mb-2">Failed to load analytics</div>
                {errorMessage && (
                    <div className="text-red-300 text-sm bg-red-900/20 p-3 rounded-md inline-block">
                        {errorMessage}
                    </div>
                )}
                <div className="mt-4">
                    <button 
                        onClick={fetchAnalyticsData} 
                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2 mx-auto"
                    >
                        <RefreshCw size={16} /> Try Again
                    </button>
                </div>
            </div>
        );
    }

    const { navigationStatistics, userEngagement, userTypeDistribution } = data;

    return (
        <div className="bg-[#f0f2f5] p-6 rounded-xl">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-2xl font-bold text-gray-800">Website Analytics</h3>
                    <p className="text-gray-600">Track user visits, navigation, and registrations</p>
                </div>
                <button onClick={fetchAnalyticsData} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center gap-2">
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> 
                    Refresh Data
                </button>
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

const SuperAdminDashboardView: React.FC<{ userData?: any }> = ({ userData }) => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeUsers: 0,
        pendingVerifications: 0,
        totalAdmins: 0,
        systemHealth: 'Good',
        recentActivities: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const api = useApi();
    const socketRef = useRef<typeof WebSocketClient | null>(null);
    
    const fetchDashboardStats = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            // Fetch user statistics
            const userStats = await api('/api/users/analytics/website');
            
            // Fetch activity statistics
            // We'll use this data later when implementing activity statistics visualization
            // const activityStats = await api('/api/activity/stats');
            
            // Fetch recent activities
            const recentActivitiesData = await api('/api/activity?limit=10');
            
            // Format recent activities for display
            const formattedActivities = recentActivitiesData.map((activity: any, index: number) => {
                let action = 'Unknown Action';
                let status = 'Completed';
                
                // Map activity types to readable actions
                switch(activity.activityType) {
                    case 'login':
                        action = 'User Login';
                        break;
                    case 'logout':
                        action = 'User Logout';
                        break;
                    case 'page_visit':
                        action = `Page Visit: ${activity.page || 'Unknown'}`;
                        break;
                    case 'data_update':
                        action = 'Data Updated';
                        break;
                    case 'account_creation':
                        action = 'Account Created';
                        break;
                    case 'status_change':
                        action = 'Status Changed';
                        status = activity.details?.newStatus || 'Updated';
                        break;
                    case 'account_update':
                        action = 'Account Updated';
                        break;
                    default:
                        action = activity.activityType || 'System Activity';
                }
                
                return {
                    id: activity._id || index,
                    action,
                    user: activity.user?.name || 'System',
                    timestamp: activity.createdAt,
                    status
                };
            });
            
            // Count pending verifications
            const pendingUsers = await api('/api/users?status=Pending');
            const pendingCount = Array.isArray(pendingUsers) ? pendingUsers.length : 0;
            
            // Count admin users
            const adminUsers = await api('/api/users?userType=Admin');
            const adminCount = Array.isArray(adminUsers) ? adminUsers.length : 0;
            
            // Combine all data
            const dashboardData = {
                totalUsers: userStats.userEngagement?.totalUsers?.regular + userStats.userEngagement?.totalUsers?.admin || 0,
                activeUsers: userStats.userEngagement?.signedInUsers?.today || 0,
                pendingVerifications: pendingCount,
                totalAdmins: adminCount,
                systemHealth: 'Good', // This could be determined by server metrics in a real implementation
                recentActivities: formattedActivities
            };
            
            setStats(dashboardData);
            setLoading(false);
        } catch (err: any) {
            console.error('Error fetching dashboard stats:', err);
            setError(err.message || 'Failed to fetch dashboard statistics');
            setLoading(false);
        }
    }, [api]);
    
    useEffect(() => {
        fetchDashboardStats();
        
        // Initialize WebSocket connection
        if (!socketRef.current) {
            socketRef.current = WebSocketClient;
            
            // Listen for user activity events
            socketRef.current.on('user_activity', (data: any) => {
                console.log('Received user activity update:', data);
                fetchDashboardStats(); // Refresh dashboard data when new activity occurs
            });
            
            // Listen for user registration events
            socketRef.current.on('user:registered', () => {
                fetchDashboardStats(); // Refresh when a new user registers
            });
            
            // Listen for user status change events
            socketRef.current.on('user:status_changed', () => {
                fetchDashboardStats(); // Refresh when user status changes
            });
            
            // Listen for user deletion events
            socketRef.current.on('user:deleted', () => {
                console.log('User deleted event received, refreshing dashboard stats');
                fetchDashboardStats(); // Refresh when a user is deleted
            });
        }
        
        // Set up auto-refresh interval as fallback
        const interval = window.setInterval(() => {
            fetchDashboardStats();
        }, 60000); // Refresh every 60 seconds as fallback
        
        return () => {
            window.clearInterval(interval);
            // Clean up WebSocket listeners when component unmounts
            if (socketRef.current) {
                // Use the unsubscribe functions returned by the 'on' method
                // or create a method to properly remove listeners
                const socket = socketRef.current;
                // Use the off method directly from the WebSocketClient instance
                if (typeof socket.on === 'function') {
                    socket.off('user_activity');
                    socket.off('user:registered');
                    socket.off('user:status_changed');
                    socket.off('user:deleted');
                }
            }
        };
    }, [fetchDashboardStats]);
    
    if (loading && !stats.totalUsers) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
                    <p className="text-gray-400">Loading dashboard data...</p>
                </div>
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="text-center p-10 bg-red-900/20 rounded-lg border border-red-700">
                <h3 className="text-xl font-bold text-red-400 mb-2">Error Loading Dashboard</h3>
                <p className="text-gray-400">{error}</p>
                <button 
                    onClick={fetchDashboardStats}
                    className="mt-4 px-4 py-2 bg-red-700 text-white rounded-lg hover:bg-red-600 transition"
                >
                    Retry
                </button>
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <div className="mb-6 bg-gradient-to-r from-blue-900/40 to-indigo-900/40 p-6 rounded-xl border border-blue-800/30 shadow-lg">
                <h1 className="text-2xl font-bold text-white" id="superadmin-welcome-greeting">
                    Welcome back, <span className="text-indigo-400">{userData?.name || 'Super Admin'}</span>! <span className="font-mono bg-indigo-900/60 px-2 py-1 rounded text-blue-300 text-sm ml-2">{userData?.uniqueId || 'SUP001'}</span>
                </h1>
                <p className="text-gray-300 mt-2">Your super admin dashboard is ready for you. Today is {new Date().toLocaleDateString()}.</p>
            </div>
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">SuperAdmin Dashboard</h2>
                <button 
                    onClick={fetchDashboardStats}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                    <span className={loading ? 'animate-spin inline-block' : 'inline-block'}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                            <path d="M3 3v5h5"></path>
                            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path>
                            <path d="M16 21h5v-5"></path>
                        </svg>
                    </span> Refresh
                </button>
            </div>
            
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 p-6 rounded-lg border border-blue-800/30 shadow-lg">
                    <h3 className="text-blue-300 text-sm font-semibold uppercase">Total Users</h3>
                    <p className="text-4xl font-bold text-white mt-2">{stats.totalUsers}</p>
                    <p className="text-blue-300 text-sm mt-1">{stats.activeUsers} active users</p>
                </div>
                
                <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 p-6 rounded-lg border border-purple-800/30 shadow-lg">
                    <h3 className="text-purple-300 text-sm font-semibold uppercase">Pending Verifications</h3>
                    <p className="text-4xl font-bold text-white mt-2">{stats.pendingVerifications}</p>
                    <p className="text-purple-300 text-sm mt-1">Require attention</p>
                </div>
                
                <div className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/20 p-6 rounded-lg border border-indigo-800/30 shadow-lg">
                    <h3 className="text-indigo-300 text-sm font-semibold uppercase">Admin Users</h3>
                    <p className="text-4xl font-bold text-white mt-2">{stats.totalAdmins}</p>
                    <p className="text-indigo-300 text-sm mt-1">Platform administrators</p>
                </div>
                
                <div className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/20 p-6 rounded-lg border border-emerald-800/30 shadow-lg">
                    <h3 className="text-emerald-300 text-sm font-semibold uppercase">System Health</h3>
                    <p className="text-4xl font-bold text-white mt-2">{stats.systemHealth}</p>
                    <p className="text-emerald-300 text-sm mt-1">All systems operational</p>
                </div>
            </div>
            
            {/* Recent Activity */}
            <div className="bg-slate-800/50 rounded-lg border border-slate-700 shadow-lg overflow-hidden">
                <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
                    <span className="text-xs text-slate-400">Last 24 hours</span>
                </div>
                <div className="divide-y divide-slate-700/50">
                    {stats.recentActivities.map((activity: any) => (
                        <div key={activity.id} className="p-4 flex justify-between items-center hover:bg-slate-700/30 transition-colors">
                            <div>
                                <p className="text-white font-medium">{activity.action}</p>
                                <p className="text-sm text-slate-400">By {activity.user}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-slate-300">{new Date(activity.timestamp).toLocaleTimeString()}</p>
                                <p className={`text-xs font-medium px-2 py-1 rounded-full inline-block ${activity.status === 'Approved' ? 'bg-green-900/30 text-green-400' : activity.status === 'Rejected' ? 'bg-red-900/30 text-red-400' : 'bg-blue-900/30 text-blue-400'}`}>
                                    {activity.status}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="p-4 bg-indigo-900/30 rounded-lg border border-indigo-800/30 hover:bg-indigo-800/30 transition-colors text-left">
                    <h3 className="text-white font-semibold mb-1">Manage Admins</h3>
                    <p className="text-sm text-indigo-300">Add, remove or modify admin permissions</p>
                </button>
                
                <button className="p-4 bg-purple-900/30 rounded-lg border border-purple-800/30 hover:bg-purple-800/30 transition-colors text-left">
                    <h3 className="text-white font-semibold mb-1">System Settings</h3>
                    <p className="text-sm text-purple-300">Configure platform settings and preferences</p>
                </button>
                
                <button className="p-4 bg-blue-900/30 rounded-lg border border-blue-800/30 hover:bg-blue-800/30 transition-colors text-left">
                    <h3 className="text-white font-semibold mb-1">View Reports</h3>
                    <p className="text-sm text-blue-300">Access detailed analytics and reports</p>
                </button>
            </div>
        </div>
    );
};

const ProductInterestAnalytics: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [totalCategories, setTotalCategories] = useState(0);
    const [totalUsers, setTotalUsers] = useState(0);
    const [engagementRate, setEngagementRate] = useState(0);
    const [growthRate, setGrowthRate] = useState({ current: 0, previous: 0, change: 0 });

    const fetchProductInterestStats = useCallback(async () => {
        setLoading(true);
        try {
            // Simulate API call
            const stats = await new Promise((resolve) =>
                setTimeout(() => resolve({
                    totalCategories: 10,
                    totalUsers: 500,
                    engagementRate: 75,
                    growthRate: { current: 5, previous: 4, change: 1 },
                }), 1000)
            );
            const { totalCategories, totalUsers, engagementRate, growthRate } = stats as any;
            setTotalCategories(totalCategories);
            setTotalUsers(totalUsers);
            setEngagementRate(engagementRate);
            setGrowthRate(growthRate);
        } catch (error) {
            console.error('Failed to fetch product interest stats:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProductInterestStats();
    }, [fetchProductInterestStats]);

    // Bar graph data and options
    const barData = {
        labels: ['Products Added', 'Products Liked'],
        datasets: [
            {
                label: 'Percentage',
                data: [40, 60],
                backgroundColor: ['#3b82f6', '#8b5cf6'],
                hoverBackgroundColor: ['#2563eb', '#7c3aed'],
            },
        ],
    };

    const lineData = {
        labels: ['January', 'February', 'March', 'April', 'May', 'June'],
        datasets: [
            {
                label: 'User Growth',
                data: [50, 100, 150, 200, 250, 300],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                fill: true,
            },
        ],
    };

    // Ensure proper cleanup of Chart instances
    useEffect(() => {
        return () => {
            Object.values(ChartJS.instances).forEach((chart: any) => {
                if (chart && typeof chart.destroy === 'function') {
                    chart.destroy();
                }
            });
        };
    }, []);

    return (
        <div className="bg-[#0f172a] text-white p-6 rounded-lg">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Product Interest Analytics</h2>
                <div className="flex gap-2">
                    <button 
                        onClick={fetchProductInterestStats} 
                        className="bg-indigo-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-indigo-700 transition"
                        disabled={loading}
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh Data
                    </button>
                    <button 
                        onClick={exportProductStats} 
                        className="bg-blue-600 text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-blue-700 transition"
                    >
                        <FileText size={16} /> Export Stats
                    </button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-[#1e293b] p-4 rounded-lg">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-400 text-sm">Total Categories</h3>
                            <p className="text-3xl font-bold mt-1">{totalCategories}</p>
                        </div>
                        <div className="bg-indigo-500/20 p-2 rounded-md">
                            <PieChart size={24} className="text-indigo-400" />
                        </div>
                    </div>
                </div>
                
                <div className="bg-[#1e293b] p-4 rounded-lg">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-400 text-sm">Total Users</h3>
                            <p className="text-3xl font-bold mt-1">{totalUsers}</p>
                            <p className="text-xs text-gray-500">Across all products</p>
                        </div>
                        <div className="bg-blue-500/20 p-2 rounded-md">
                            <User size={24} className="text-blue-400" />
                        </div>
                    </div>
                </div>
                
                <div className="bg-[#1e293b] p-4 rounded-lg">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-400 text-sm">User Engagement</h3>
                            <p className="text-3xl font-bold mt-1">{engagementRate}%</p>
                            <p className="text-xs text-gray-500">+0% compared to last month</p>
                        </div>
                        <div className="bg-green-500/20 p-2 rounded-md">
                            <TrendingUp size={24} className="text-green-400" />
                        </div>
                    </div>
                </div>
                
                <div className="bg-[#1e293b] p-4 rounded-lg">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-gray-400 text-sm">Growth Rate</h3>
                            <p className="text-3xl font-bold mt-1">{growthRate.current}%</p>
                            <p className={`text-xs ${growthRate.change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {growthRate.previous}% previous month
                            </p>
                        </div>
                        <div className="bg-purple-500/20 p-2 rounded-md">
                            <BarChartHorizontal size={24} className="text-purple-400" />
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold mb-4">Product Statistics</h3>
                    <ErrorBoundary>
                        <Bar data={barData} options={{
                            plugins: {
                                tooltip: {
                                    callbacks: {
                                        label: function (context) {
                                            const total = context.dataset.data
                                                .filter((v: any) => typeof v === 'number' && v !== null)
                                                .reduce((a: number, b: number) => a + b, 0);
                                            const value = context.raw;
                                            let percentage = '0.00';
                                            if (typeof value === 'number') {
                                                percentage = ((value / total) * 100).toFixed(2);
                                            }
                                            return `${context.label}: ${value} (${percentage}%)`;
                                        },
                                    },
                                },
                            },
                        }} />
                    </ErrorBoundary>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold mb-4">Monthly Trends</h3>
                    <ErrorBoundary>
                        <Line 
                            data={lineData} 
                            options={{
                                responsive: true,
                                plugins: {
                                    tooltip: {
                                        callbacks: {
                                            label: function (context: any) {
                                                const total = (context.dataset.data as number[]).reduce((a: number, b: number) => a + b, 0);
                                                const value = context.raw as number;
                                                const percentage = ((value / total) * 100).toFixed(2);
                                                return `${context.label}: ${value} (${percentage}%)`;
                                            },
                                        },
                                    },
                                },
                            }} // Updated to match expected type
                        />
                    </ErrorBoundary>
                </div>
            </div>
        </div>
    );
};

export const SuperAdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState('superadminDashboard');
    const [userData, setUserData] = useState<any>(null);
    const api = useApi();
    
    useEffect(() => {
        // Fetch user data for welcome message
        const fetchUserData = async () => {
            try {
                const data = await api('/api/users/profile');
                setUserData(data);
            } catch (err) {
                console.error('Failed to fetch user data:', err);
            }
        };
        
        fetchUserData();
        
        const openSettings = localStorage.getItem('openSettings');
        if (openSettings === 'true') {
            setActiveTab('settings');
            localStorage.removeItem('openSettings');
        }
    }, [api]);

    const renderActiveTab = () => {
        switch(activeTab) {
            case 'userMgmt': return <UsersManagementTab />; // Using UsersManagementTab instead of FounderVerificationTab
            case 'adminMgmt': return <AdminManagementTab />;
            case 'analytics': return <WebsiteAnalyticsTab />;
            case 'settings': return <DashboardSettingsView />;
            case 'investorQueries': return <PlaceholderTab title="Investor Queries" />;
            case 'productInterest': return <ProductInterestAnalytics />;
            case 'superadminDashboard': return <SuperAdminDashboardView userData={userData} />;
            case 'organizationDashboard': return <PlaceholderTab title="Organization Dashboard" />;
            case 'knowledgeInvestor': return <KnowledgeInvestorDashboard />;
            case 'financeInvestor': return <FinanceInvestorDashboard />;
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

const exportProductStats = () => {
    console.log('Exporting product stats...');
};

const KnowledgeInvestorDashboard: React.FC = () => {
    return <div>Knowledge Investor Dashboard</div>;
};

const FinanceInvestorDashboard: React.FC = () => {
    return <div>Finance Investor Dashboard</div>;
};

export default SuperAdminDashboard;
