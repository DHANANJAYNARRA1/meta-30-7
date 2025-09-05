import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, BarChart2, Settings, LogOut, Search, Briefcase, Clock, Calendar, RefreshCw, FileText, User, Filter, Package } from 'lucide-react';

import { DashboardSettingsView } from './DashboardSettingsView';
import ProductDisplay from '../../ProductDisplay';

const useApi = () => {
    const makeRequest = async (endpoint: string, options: { method?: string; headers?: Record<string, string>; body?: string } = {}) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const token = userInfo.token;
            
            if (!token) {
                throw new Error('Authentication token not found');
            }
            
            const response = await fetch(endpoint, {
                ...options,
                headers: {
                    ...(options.headers || {}),
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `API request failed with status ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API request error:', error);
            throw error;
        }
    };
    
    return makeRequest;
};

const Sidebar: React.FC<{ activeView: string; setActiveView: (view: string) => void }> = ({ activeView, setActiveView }) => {
    const navigate = useNavigate();
    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('openSettings');
        navigate('/auth');
    };
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

    const navItems = [
        { id: 'dashboard', name: 'Dashboard', icon: <LayoutDashboard size={18} /> },
        { id: 'members', name: 'Members', icon: <Users size={18} /> },
        { id: 'projects', name: 'Projects', icon: <Briefcase size={18} /> },
        { id: 'resources', name: 'Resources', icon: <FileText size={18} /> },
        { id: 'analytics', name: 'Analytics', icon: <BarChart2 size={18} /> },
        { id: 'products', name: 'Browse Products', icon: <Package size={18} /> },
    ];
    
    return (
        <div className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
            <div className="p-5 text-center border-b border-gray-700">
                <div className="w-16 h-16 rounded-full bg-blue-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg overflow-hidden">
                    {userInfo.profileImage ? (
                        <img src={`/${userInfo.profileImage}`} alt={userInfo.name} className="w-full h-full object-cover" />
                    ) : (
                        userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'O'
                    )}
                </div>
                <h2 className="text-lg font-semibold text-white truncate">{userInfo.name || 'Organization'}</h2>
                <p className="text-xs text-gray-400">Organization</p>
            </div>
            <nav className="flex-grow p-3 space-y-1">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveView(item.id)}
                        className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === item.id ? 'bg-blue-600 text-white shadow-inner' : 'hover:bg-gray-700'}`}
                    >
                       <span className="mr-3">{item.icon}</span> {item.name}
                    </button>
                ))}
            </nav>
            <div className="p-3 border-t border-gray-700">
                <button onClick={() => setActiveView('settings')} className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === 'settings' ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'}`}>
                    <Settings size={18} className="mr-3"/> Settings
                </button>
                <button onClick={() => navigate('/')} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors hover:bg-gray-700">
                    <LogOut className="mr-3 rotate-180" size={18}/> Home Page
                </button>
                <button onClick={handleLogout} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors text-red-400 hover:bg-red-900/50">
                    <LogOut className="mr-3" size={18}/> Logout
                </button>
            </div>
        </div>
    );
};

const MainDashboardView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const api = useApi();
    const [stats, setStats] = useState([
        { title: "Total Members", value: "0", change: "Loading..." },
        { title: "Active Projects", value: "0", change: "Loading..." },
        { title: "Resources Shared", value: "0", change: "Loading..." },
        { title: "Engagement Rate", value: "0%", change: "Loading..." },
    ]);

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        setErrorMessage(null);
        try {
            // Make API call to fetch real-time organization dashboard data
            const result = await api('/api/organization/stats', {
                method: 'GET',
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });
            
            console.log('Organization dashboard data fetched:', result);
            
            // Update stats with real data
            setStats([
                { title: "Total Members", value: result.totalMembers.toString(), change: result.memberChange },
                { title: "Active Projects", value: result.activeProjects.toString(), change: result.projectStatus },
                { title: "Resources Shared", value: result.resourcesShared.toString(), change: result.resourceChange },
                { title: "Engagement Rate", value: `${result.engagementRate}%`, change: result.engagementStatus },
            ]);
        } catch (err: any) {
            console.error('Error fetching organization dashboard data:', err);
            setErrorMessage(err.message || 'Failed to fetch organization dashboard data');
            
            // Don't use mock data, just show error state
        } finally {
            setLoading(false);
        }
    }, [api]);
    
    useEffect(() => {
        // Initial data fetch
        fetchDashboardData();
        
        // Set up auto-refresh every 30 seconds
        const interval = window.setInterval(() => {
            fetchDashboardData();
        }, 30000);
        
        setRefreshInterval(interval);
        
        // Clean up on component unmount
        return () => {
            if (refreshInterval) {
                window.clearInterval(refreshInterval);
            }
        };
    }, [api]);

    const handleRefresh = () => {
        fetchDashboardData();
    };

    if (loading && stats[0].value === "0") {
        return <div className="text-center p-10 text-white">Loading dashboard data...</div>;
    }

    return (
    <>
        <div className="flex justify-between items-center mb-6">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Organization Dashboard</h2>
                <p className="text-gray-400">Overview of your organization's activities and metrics.</p>
            </div>
            <button
                onClick={handleRefresh} 
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
                <RefreshCw size={16} className="mr-2" /> Refresh Data
            </button>
        </div>
        
        {errorMessage && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-6">
                <p className="font-medium">Error loading data</p>
                <p className="text-sm">{errorMessage}</p>
                <button 
                    onClick={handleRefresh}
                    className="mt-2 text-xs bg-red-800 hover:bg-red-700 text-white px-3 py-1 rounded transition-colors"
                >
                    Try Again
                </button>
            </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map(stat => (
                <div key={stat.title} className={`${loading ? 'animate-pulse' : ''} bg-slate-800 p-5 rounded-xl border border-slate-700`}>
                    <p className="text-sm text-gray-400">{stat.title}</p>
                    <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                    <p className="text-xs text-blue-400 mt-2">{stat.change}</p>
                </div>
            ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4">Upcoming Events</h3>
                <div className="space-y-4">
                    <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                        <div className="w-10 h-10 bg-blue-600 rounded-full mr-3 flex items-center justify-center">
                            <Calendar size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">Quarterly Planning Meeting</p>
                            <div className="flex items-center text-xs text-gray-400">
                                <Clock size={12} className="mr-1" /> Tomorrow, 10:00 AM - 12:00 PM
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                        <div className="w-10 h-10 bg-green-600 rounded-full mr-3 flex items-center justify-center">
                            <Calendar size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">New Member Orientation</p>
                            <div className="flex items-center text-xs text-gray-400">
                                <Clock size={12} className="mr-1" /> Friday, 2:00 PM - 3:30 PM
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4">Recent Activities</h3>
                <div className="space-y-4">
                    <div className="flex items-start p-3 border border-slate-700 rounded-lg">
                        <div className="w-10 h-10 bg-purple-600 rounded-full mr-3 flex-shrink-0 flex items-center justify-center">
                            <User size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">Sarah Johnson</p>
                            <p className="text-sm text-gray-400">Added a new resource: "Market Research Report Q2"</p>
                            <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
                        </div>
                    </div>
                    <div className="flex items-start p-3 border border-slate-700 rounded-lg">
                        <div className="w-10 h-10 bg-blue-600 rounded-full mr-3 flex-shrink-0 flex items-center justify-center">
                            <User size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">Michael Chen</p>
                            <p className="text-sm text-gray-400">Created a new project: "Product Launch Campaign"</p>
                            <p className="text-xs text-gray-500 mt-1">Yesterday</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </>
    );
};

const MembersView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [members, setMembers] = useState<any[]>([]);
    const api = useApi();

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                // Simulate API call
                setTimeout(() => {
                    setMembers([
                        { id: 1, name: "Sarah Johnson", role: "Project Manager", department: "Operations", joinDate: "Jan 15, 2023", status: "Active" },
                        { id: 2, name: "Michael Chen", role: "Marketing Specialist", department: "Marketing", joinDate: "Mar 3, 2023", status: "Active" },
                        { id: 3, name: "Emily Rodriguez", role: "Financial Analyst", department: "Finance", joinDate: "Feb 12, 2023", status: "Active" },
                        { id: 4, name: "David Kim", role: "HR Coordinator", department: "Human Resources", joinDate: "Apr 20, 2023", status: "On Leave" },
                        { id: 5, name: "Lisa Wong", role: "Research Associate", department: "R&D", joinDate: "May 5, 2023", status: "Active" },
                    ]);
                    setLoading(false);
                }, 1000);
            } catch (error) {
                console.error('Error fetching members:', error);
                setLoading(false);
            }
        };

        fetchMembers();
        const intervalId = setInterval(() => fetchMembers(), 30000);
        return () => clearInterval(intervalId);
    }, [api]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white">Organization Members</h2>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                        <input type="text" placeholder="Search members..." className="bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-white w-64"/>
                    </div>
                    <button className="flex items-center gap-2 p-2.5 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 text-gray-300">
                        <Filter size={16}/> Filter
                    </button>
                    <button className="p-2.5 bg-blue-600 rounded-lg hover:bg-blue-700 text-white font-medium">
                        Add Member
                    </button>
                </div>
            </div>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-900/50 text-sm uppercase">
                            <tr>
                                <th className="p-4">Name</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Department</th>
                                <th className="p-4">Join Date</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {members.map(member => (
                                <tr key={member.id} className="border-t border-slate-700 hover:bg-slate-700/50">
                                    <td className="p-4 font-semibold text-white">{member.name}</td>
                                    <td className="p-4">{member.role}</td>
                                    <td className="p-4"><span className="text-xs bg-gray-600 px-2 py-1 rounded-full">{member.department}</span></td>
                                    <td className="p-4">{member.joinDate}</td>
                                    <td className="p-4">
                                        <span className={`text-xs px-2 py-1 rounded-full ${member.status === 'Active' ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                                            {member.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button className="text-blue-400 hover:text-blue-300 text-sm">Edit</button>
                                            <button className="text-gray-400 hover:text-gray-300 text-sm">View</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

const ProjectsView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState<any[]>([]);
    const api = useApi();

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                // Simulate API call
                setTimeout(() => {
                    setProjects([
                        { id: 1, name: "Product Launch Campaign", lead: "Michael Chen", status: "In Progress", deadline: "Jun 30, 2023", completion: 65 },
                        { id: 2, name: "Market Research Initiative", lead: "Sarah Johnson", status: "Planning", deadline: "Jul 15, 2023", completion: 25 },
                        { id: 3, name: "Financial Reporting System", lead: "Emily Rodriguez", status: "In Progress", deadline: "Aug 10, 2023", completion: 40 },
                        { id: 4, name: "Employee Training Program", lead: "David Kim", status: "Completed", deadline: "May 20, 2023", completion: 100 },
                    ]);
                    setLoading(false);
                }, 1000);
            } catch (error) {
                console.error('Error fetching projects:', error);
                setLoading(false);
            }
        };

        fetchProjects();
        const intervalId = setInterval(() => fetchProjects(), 30000);
        return () => clearInterval(intervalId);
    }, [api]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white">Organization Projects</h2>
                <button className="p-2.5 bg-blue-600 rounded-lg hover:bg-blue-700 text-white font-medium">
                    Create New Project
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {loading ? (
                    Array(3).fill(0).map((_, i) => (
                        <div key={i} className="animate-pulse bg-slate-800 p-6 rounded-xl border border-slate-700">
                            <div className="h-6 bg-slate-700 rounded w-3/4 mb-4"></div>
                            <div className="h-4 bg-slate-700 rounded w-1/2 mb-2"></div>
                            <div className="h-4 bg-slate-700 rounded w-1/3 mb-4"></div>
                            <div className="h-2 bg-slate-700 rounded w-full"></div>
                        </div>
                    ))
                ) : (
                    projects.map(project => (
                        <div key={project.id} className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                            <h3 className="text-xl font-bold text-white mb-2">{project.name}</h3>
                            <p className="text-sm text-gray-400 mb-1">Lead: {project.lead}</p>
                            <p className="text-sm text-gray-400 mb-3">Deadline: {project.deadline}</p>
                            <div className="mb-2">
                                <div className="flex justify-between text-sm mb-1">
                                    <span className={`${project.status === 'Completed' ? 'text-green-400' : project.status === 'Planning' ? 'text-yellow-400' : 'text-blue-400'}`}>
                                        {project.status}
                                    </span>
                                    <span className="text-gray-400">{project.completion}%</span>
                                </div>
                                <div className="bg-gray-700 rounded-full h-2">
                                    <div 
                                        className={`h-2 rounded-full ${project.status === 'Completed' ? 'bg-green-600' : project.status === 'Planning' ? 'bg-yellow-600' : 'bg-blue-600'}`} 
                                        style={{ width: `${project.completion}%` }}
                                    ></div>
                                </div>
                            </div>
                            <div className="flex justify-end mt-4">
                                <button className="text-blue-400 hover:text-blue-300 text-sm mr-3">View Details</button>
                                <button className="text-gray-400 hover:text-gray-300 text-sm">Edit</button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

const ResourcesView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [resources, setResources] = useState<any[]>([]);
    const api = useApi();

    useEffect(() => {
        const fetchResources = async () => {
            try {
                // Simulate API call
                setTimeout(() => {
                    setResources([
                        { id: 1, title: "Market Research Report Q2", type: "Document", author: "Sarah Johnson", date: "Jun 10, 2023", downloads: 24 },
                        { id: 2, title: "Brand Guidelines 2023", type: "PDF", author: "Michael Chen", date: "May 15, 2023", downloads: 42 },
                        { id: 3, title: "Financial Projections Template", type: "Spreadsheet", author: "Emily Rodriguez", date: "Jun 5, 2023", downloads: 18 },
                        { id: 4, title: "Employee Handbook", type: "Document", author: "David Kim", date: "Apr 20, 2023", downloads: 56 },
                        { id: 5, title: "Product Development Roadmap", type: "Presentation", author: "Lisa Wong", date: "Jun 12, 2023", downloads: 15 },
                    ]);
                    setLoading(false);
                }, 1000);
            } catch (error) {
                console.error('Error fetching resources:', error);
                setLoading(false);
            }
        };

        fetchResources();
        const intervalId = setInterval(() => fetchResources(), 30000);
        return () => clearInterval(intervalId);
    }, [api]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white">Organization Resources</h2>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                        <input type="text" placeholder="Search resources..." className="bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-white w-64"/>
                    </div>
                    <button className="p-2.5 bg-blue-600 rounded-lg hover:bg-blue-700 text-white font-medium">
                        Upload Resource
                    </button>
                </div>
            </div>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-900/50 text-sm uppercase">
                            <tr>
                                <th className="p-4">Title</th>
                                <th className="p-4">Type</th>
                                <th className="p-4">Author</th>
                                <th className="p-4">Date Added</th>
                                <th className="p-4">Downloads</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {resources.map(resource => (
                                <tr key={resource.id} className="border-t border-slate-700 hover:bg-slate-700/50">
                                    <td className="p-4 font-semibold text-white">{resource.title}</td>
                                    <td className="p-4">
                                        <span className="text-xs bg-gray-600 px-2 py-1 rounded-full">{resource.type}</span>
                                    </td>
                                    <td className="p-4">{resource.author}</td>
                                    <td className="p-4">{resource.date}</td>
                                    <td className="p-4">{resource.downloads}</td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button className="text-blue-400 hover:text-blue-300 text-sm">Download</button>
                                            <button className="text-gray-400 hover:text-gray-300 text-sm">View</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

const AnalyticsView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const api = useApi();

    useEffect(() => {
        // Simulate API call for analytics data
        setTimeout(() => {
            setLoading(false);
        }, 1000);
        
        const intervalId = setInterval(() => setLoading(false), 30000);
        return () => clearInterval(intervalId);
    }, [api]);

    return (
        <div>
            <h2 className="text-3xl font-bold text-white mb-6">Organization Analytics</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Member Activity</h3>
                    {loading ? (
                        <div className="h-64 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col justify-center">
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Active Members</span>
                                        <span className="text-gray-400">85%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Resource Engagement</span>
                                        <span className="text-gray-400">72%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '72%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Project Participation</span>
                                        <span className="text-gray-400">64%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '64%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Meeting Attendance</span>
                                        <span className="text-gray-400">78%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Department Distribution</h3>
                    {loading ? (
                        <div className="h-64 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col justify-center">
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Operations</span>
                                        <span className="text-gray-400">30%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Marketing</span>
                                        <span className="text-gray-400">25%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-red-600 h-2 rounded-full" style={{ width: '25%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Finance</span>
                                        <span className="text-gray-400">20%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '20%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Human Resources</span>
                                        <span className="text-gray-400">15%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '15%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">R&D</span>
                                        <span className="text-gray-400">10%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-teal-600 h-2 rounded-full" style={{ width: '10%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Resource Usage</h3>
                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">156</p>
                            <p className="text-gray-400">Total Resources</p>
                            <div className="mt-4 grid grid-cols-2 gap-2">
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-2xl font-bold text-white">42</p>
                                    <p className="text-xs text-gray-400">Documents</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-2xl font-bold text-white">38</p>
                                    <p className="text-xs text-gray-400">Presentations</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-2xl font-bold text-white">56</p>
                                    <p className="text-xs text-gray-400">Spreadsheets</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-2xl font-bold text-white">20</p>
                                    <p className="text-xs text-gray-400">Other</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Project Status</h3>
                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">7</p>
                            <p className="text-gray-400">Active Projects</p>
                            <div className="mt-4 grid grid-cols-3 gap-2">
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-xl font-bold text-yellow-400">2</p>
                                    <p className="text-xs text-gray-400">Planning</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-xl font-bold text-blue-400">4</p>
                                    <p className="text-xs text-gray-400">In Progress</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-xl font-bold text-green-400">1</p>
                                    <p className="text-xs text-gray-400">Completed</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Member Growth</h3>
                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">42</p>
                            <p className="text-gray-400">Total Members</p>
                            <div className="mt-4">
                                <p className="text-2xl font-bold text-green-400">+15%</p>
                                <p className="text-xs text-gray-400">Growth this quarter</p>
                                <p className="text-sm text-blue-400 mt-2">6 new members this month</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const OrganizationDashboard: React.FC = () => {
    const [activeView, setActiveView] = useState('dashboard');

    useEffect(() => {
        const openSettings = localStorage.getItem('openSettings');
        if (openSettings === 'true') {
            setActiveView('settings');
            localStorage.removeItem('openSettings');
        }
    }, []);

    const renderContent = () => {
        switch (activeView) {
            case 'settings': return <DashboardSettingsView />;
            case 'members': return <MembersView />;
            case 'projects': return <ProjectsView />;
            case 'resources': return <ResourcesView />;
            case 'analytics': return <AnalyticsView />;
            case 'products': return (
                <div className="p-6">
                    <ProductDisplay
                        title="Browse Products"
                        showLikes={true}
                        showActions={true}
                    />
                </div>
            );
            case 'dashboard':
            default:
                return <MainDashboardView />;
        }
    };

    return (
        <div className="flex bg-slate-900 min-h-screen overflow-hidden">
            <div className="sticky top-0 h-screen">
                <Sidebar activeView={activeView} setActiveView={setActiveView} />
            </div>
            <main className="flex-grow p-8 overflow-y-auto">
                {renderContent()}
            </main>
        </div>
    );
};