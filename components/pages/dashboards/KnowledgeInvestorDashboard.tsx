import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Lightbulb, BarChart2, Settings, LogOut, Search, Clock, Calendar, GraduationCap, RefreshCw, Package, Home, Video } from 'lucide-react';
import { DashboardSettingsView } from './DashboardSettingsView';
import ProductDisplay from '../../ProductDisplay';
import { HomePage } from '../HomePage';
import MeetingManagement from '../../MeetingManagement';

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
                    ...options.headers || {},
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
        { id: 'knowledge-sharing', name: 'Knowledge Sharing', icon: <BookOpen size={18} /> },
        { id: 'mentorship', name: 'Mentorship', icon: <GraduationCap size={18} /> },
        { id: 'meetings', name: 'Meetings', icon: <Video size={18} /> },
        { id: 'insights', name: 'Insights', icon: <Lightbulb size={18} /> },
        { id: 'analytics', name: 'Analytics', icon: <BarChart2 size={18} /> },
        { id: 'products', name: 'Browse Products', icon: <Package size={18} /> },
    ];
    
    return (
        <div className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
            <div className="p-5 text-center border-b border-gray-700">
                <div className="w-16 h-16 rounded-full bg-purple-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg overflow-hidden">
                    {userInfo.profileImage ? (
                        <img src={`/${userInfo.profileImage}`} alt={userInfo.name} className="w-full h-full object-cover" />
                    ) : (
                        userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'K'
                    )}
                </div>
                <h2 className="text-lg font-semibold text-white truncate">{userInfo.name || 'Knowledge Investor'}</h2>
                <p className="text-xs text-gray-400">Knowledge Investor</p>
            </div>
            <nav className="flex-grow p-3 space-y-1">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveView(item.id)}
                        className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === item.id ? 'bg-purple-600 text-white shadow-inner' : 'hover:bg-gray-700'}`}
                    >
                       <span className="mr-3">{item.icon}</span> {item.name}
                    </button>
                ))}
            </nav>
            <div className="p-3 border-t border-gray-700">
                <button onClick={() => setActiveView('settings')} className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === 'settings' ? 'bg-purple-600 text-white' : 'hover:bg-gray-700'}`}>
                    <Settings size={18} className="mr-3"/> Settings
                </button>
                <button onClick={() => navigate('/')} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors text-blue-400 hover:bg-blue-900/50">
                    <Home className="mr-3" size={18}/> Home Page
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
    const [error, setError] = useState<string | null>(null);
    const api = useApi();
    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);
    const [stats, setStats] = useState([
        { title: "Knowledge Contributions", value: "0", change: "Loading..." },
        { title: "Mentorship Hours", value: "0", change: "Loading..." },
        { title: "Insights Shared", value: "0", change: "Loading..." },
        { title: "Impact Score", value: "0", change: "Loading..." },
    ]);

    // Initial empty state - will be populated with real data only

    const [isRefreshing, setIsRefreshing] = useState(false);

    const fetchKnowledgeData = useCallback(async (forceRefresh = false) => {
        // Prevent multiple simultaneous calls
        if (isRefreshing && !forceRefresh) return;

        setIsRefreshing(true);
        setLoading(true);
        setError(null);
        try {
            // Real API call with no-cache to ensure fresh data
            const response = await api('/api/knowledge-investor/stats', {
                method: 'GET',
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });

            console.log('Knowledge Investor API response:', response);

            if (response && response.data) {
                setStats(response.data);
            } else {
                // Handle empty response
                throw new Error('No data received from server');
            }
        } catch (error: any) {
            console.error('Error fetching dashboard data:', error);
            setError(error.message || 'Failed to load dashboard data. Please try again.');
            // Keep previous stats if available instead of using mock data
        } finally {
            setLoading(false);
            setIsRefreshing(false);
        }
    }, [api, isRefreshing]);

    const handleRefresh = () => {
        fetchKnowledgeData();
    };

    useEffect(() => {
        // Initial data fetch
        fetchKnowledgeData();

        // Set up auto-refresh interval - increased to 5 minutes to reduce shaking
        const intervalId = window.setInterval(() => fetchKnowledgeData(), 300000); // refresh every 5 minutes
        setRefreshInterval(intervalId);

        return () => {
            if (refreshInterval) {
                window.clearInterval(refreshInterval);
            }
        };
    }, [fetchKnowledgeData]);

    return (
    <>
        <div className="flex justify-between items-center mb-8">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Knowledge Investor Dashboard</h2>
                <p className="text-gray-400">Track your knowledge contributions and impact.</p>
            </div>
            <button 
                onClick={handleRefresh} 
                className="flex items-center bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
                <RefreshCw size={16} className="mr-2" /> Refresh Data
            </button>
        </div>
        
        {error && (
            <div className="bg-red-900/20 text-red-300 p-4 rounded-lg mb-8">
                {error}
                <button 
                    onClick={handleRefresh}
                    className="ml-4 px-3 py-1 bg-red-800 text-white rounded-md hover:bg-red-700 transition"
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
                    <p className="text-xs text-purple-400 mt-2">{stat.change}</p>
                </div>
            ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4">Upcoming Mentorship Sessions</h3>
                <div className="space-y-4">
                    <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                        <div className="w-10 h-10 bg-purple-600 rounded-full mr-3 flex items-center justify-center">
                            <Calendar size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">AI Ethics Discussion Group</p>
                            <div className="flex items-center text-xs text-gray-400">
                                <Clock size={12} className="mr-1" /> Tomorrow, 2:00 PM - 3:30 PM
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                        <div className="w-10 h-10 bg-blue-600 rounded-full mr-3 flex items-center justify-center">
                            <Calendar size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">Blockchain Technology Workshop</p>
                            <div className="flex items-center text-xs text-gray-400">
                                <Clock size={12} className="mr-1" /> Friday, 10:00 AM - 12:00 PM
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4">Recent Insights</h3>
                <div className="space-y-4">
                    <div className="flex items-start p-3 border border-slate-700 rounded-lg">
                        <div className="w-10 h-10 bg-green-600 rounded-full mr-3 flex-shrink-0 flex items-center justify-center">
                            <Lightbulb size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">The Future of Decentralized Finance</p>
                            <p className="text-sm text-gray-400">Shared with 45 founders and investors</p>
                            <p className="text-xs text-gray-500 mt-1">2 days ago</p>
                        </div>
                    </div>
                    <div className="flex items-start p-3 border border-slate-700 rounded-lg">
                        <div className="w-10 h-10 bg-yellow-600 rounded-full mr-3 flex-shrink-0 flex items-center justify-center">
                            <Lightbulb size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">Sustainable Tech Innovations</p>
                            <p className="text-sm text-gray-400">Shared with 32 founders and investors</p>
                            <p className="text-xs text-gray-500 mt-1">1 week ago</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </>
    );
};

const KnowledgeSharingView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [resources, setResources] = useState<any[]>([]);
    const api = useApi();

    useEffect(() => {
        const fetchResources = async () => {
            try {
                // Simulate API call
                setTimeout(() => {
                    setResources([
                        { id: 1, title: "The Future of Decentralized Finance", type: "Article", views: 245, shares: 45, date: "Jun 10, 2023" },
                        { id: 2, title: "Sustainable Tech Innovations", type: "Whitepaper", views: 189, shares: 32, date: "Jun 5, 2023" },
                        { id: 3, title: "AI Ethics Framework", type: "Guide", views: 312, shares: 67, date: "May 28, 2023" },
                        { id: 4, title: "Blockchain Technology: Beyond Cryptocurrency", type: "Research", views: 278, shares: 51, date: "May 15, 2023" },
                        { id: 5, title: "Quantum Computing for Business", type: "Presentation", views: 156, shares: 29, date: "May 3, 2023" },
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
                <h2 className="text-3xl font-bold text-white">Knowledge Sharing</h2>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                        <input type="text" placeholder="Search resources..." className="bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-white w-64"/>
                    </div>
                    <button className="p-2.5 bg-purple-600 rounded-lg hover:bg-purple-700 text-white font-medium">
                        Share New Knowledge
                    </button>
                </div>
            </div>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-900/50 text-sm uppercase">
                            <tr>
                                <th className="p-4">Title</th>
                                <th className="p-4">Type</th>
                                <th className="p-4">Views</th>
                                <th className="p-4">Shares</th>
                                <th className="p-4">Date Published</th>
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
                                    <td className="p-4">{resource.views}</td>
                                    <td className="p-4">{resource.shares}</td>
                                    <td className="p-4">{resource.date}</td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button className="text-purple-400 hover:text-purple-300 text-sm">Edit</button>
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

const MentorshipView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [mentees, setMentees] = useState<any[]>([]);
    const api = useApi();

    useEffect(() => {
        const fetchMentees = async () => {
            try {
                // Simulate API call
                setTimeout(() => {
                    setMentees([
                        { id: 1, name: "Alex Johnson", focus: "Blockchain Development", sessions: 8, nextSession: "Jun 15, 2023", progress: 75 },
                        { id: 2, name: "Maria Garcia", focus: "AI Ethics", sessions: 5, nextSession: "Jun 18, 2023", progress: 60 },
                        { id: 3, name: "David Lee", focus: "Sustainable Tech", sessions: 3, nextSession: "Jun 20, 2023", progress: 40 },
                        { id: 4, name: "Priya Patel", focus: "Quantum Computing", sessions: 6, nextSession: "Jun 22, 2023", progress: 65 },
                    ]);
                    setLoading(false);
                }, 1000);
            } catch (error) {
                console.error('Error fetching mentees:', error);
                setLoading(false);
            }
        };

        fetchMentees();
        const intervalId = setInterval(() => fetchMentees(), 30000);
        return () => clearInterval(intervalId);
    }, [api]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white">Mentorship Program</h2>
                <button className="p-2.5 bg-purple-600 rounded-lg hover:bg-purple-700 text-white font-medium">
                    Add New Mentee
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <p className="text-sm text-gray-400">Total Mentees</p>
                    <p className="text-3xl font-bold text-white mt-1">{loading ? "..." : "4"}</p>
                    <p className="text-xs text-purple-400 mt-2">2 new this month</p>
                </div>
                <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <p className="text-sm text-gray-400">Total Sessions</p>
                    <p className="text-3xl font-bold text-white mt-1">{loading ? "..." : "22"}</p>
                    <p className="text-xs text-purple-400 mt-2">6 upcoming</p>
                </div>
                <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <p className="text-sm text-gray-400">Hours Contributed</p>
                    <p className="text-3xl font-bold text-white mt-1">{loading ? "..." : "42"}</p>
                    <p className="text-xs text-purple-400 mt-2">+8 this month</p>
                </div>
                <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <p className="text-sm text-gray-400">Satisfaction Rate</p>
                    <p className="text-3xl font-bold text-white mt-1">{loading ? "..." : "96%"}</p>
                    <p className="text-xs text-purple-400 mt-2">Above average</p>
                </div>
            </div>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden mb-8">
                <div className="p-4 bg-slate-900/50">
                    <h3 className="text-xl font-bold text-white">Current Mentees</h3>
                </div>
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-900/30 text-sm uppercase">
                            <tr>
                                <th className="p-4">Name</th>
                                <th className="p-4">Focus Area</th>
                                <th className="p-4">Sessions</th>
                                <th className="p-4">Next Session</th>
                                <th className="p-4">Progress</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mentees.map(mentee => (
                                <tr key={mentee.id} className="border-t border-slate-700 hover:bg-slate-700/50">
                                    <td className="p-4 font-semibold text-white">{mentee.name}</td>
                                    <td className="p-4"><span className="text-xs bg-gray-600 px-2 py-1 rounded-full">{mentee.focus}</span></td>
                                    <td className="p-4">{mentee.sessions}</td>
                                    <td className="p-4">{mentee.nextSession}</td>
                                    <td className="p-4">
                                        <div className="flex items-center">
                                            <div className="w-full bg-gray-700 rounded-full h-2 mr-2">
                                                <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${mentee.progress}%` }}></div>
                                            </div>
                                            <span className="text-xs text-gray-400">{mentee.progress}%</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button className="text-purple-400 hover:text-purple-300 text-sm">Schedule</button>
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

const InsightsView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [insights, setInsights] = useState<any[]>([]);
    const api = useApi();

    useEffect(() => {
        const fetchInsights = async () => {
            try {
                // Simulate API call
                setTimeout(() => {
                    setInsights([
                        { id: 1, title: "The Impact of Quantum Computing on Cybersecurity", category: "Technology", audience: "Founders & Investors", impact: 87, date: "Jun 8, 2023" },
                        { id: 2, title: "Sustainable Business Models in the Digital Age", category: "Business", audience: "Founders", impact: 92, date: "Jun 1, 2023" },
                        { id: 3, title: "Ethical Considerations in AI Development", category: "Ethics", audience: "All", impact: 78, date: "May 25, 2023" },
                        { id: 4, title: "The Future of Remote Work Technologies", category: "Workplace", audience: "Organizations", impact: 85, date: "May 18, 2023" },
                        { id: 5, title: "Blockchain Applications Beyond Finance", category: "Technology", audience: "Investors", impact: 90, date: "May 10, 2023" },
                    ]);
                    setLoading(false);
                }, 1000);
            } catch (error) {
                console.error('Error fetching insights:', error);
                setLoading(false);
            }
        };

        fetchInsights();
        const intervalId = setInterval(() => fetchInsights(), 30000);
        return () => clearInterval(intervalId);
    }, [api]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white">Insights & Thought Leadership</h2>
                <button className="p-2.5 bg-purple-600 rounded-lg hover:bg-purple-700 text-white font-medium">
                    Create New Insight
                </button>
            </div>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-900/50 text-sm uppercase">
                            <tr>
                                <th className="p-4">Title</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Target Audience</th>
                                <th className="p-4">Impact Score</th>
                                <th className="p-4">Date Published</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {insights.map(insight => (
                                <tr key={insight.id} className="border-t border-slate-700 hover:bg-slate-700/50">
                                    <td className="p-4 font-semibold text-white">{insight.title}</td>
                                    <td className="p-4"><span className="text-xs bg-gray-600 px-2 py-1 rounded-full">{insight.category}</span></td>
                                    <td className="p-4">{insight.audience}</td>
                                    <td className="p-4">
                                        <div className="flex items-center">
                                            <span className={`text-lg font-bold ${insight.impact >= 90 ? 'text-green-400' : insight.impact >= 80 ? 'text-blue-400' : 'text-yellow-400'}`}>
                                                {insight.impact}
                                            </span>
                                            <span className="text-xs text-gray-400 ml-1">/100</span>
                                        </div>
                                    </td>
                                    <td className="p-4">{insight.date}</td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button className="text-purple-400 hover:text-purple-300 text-sm">Edit</button>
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
            <h2 className="text-3xl font-bold text-white mb-6">Knowledge Impact Analytics</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Knowledge Reach by Category</h3>
                    {loading ? (
                        <div className="h-64 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col justify-center">
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Technology</span>
                                        <span className="text-gray-400">42%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '42%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Business</span>
                                        <span className="text-gray-400">28%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '28%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Ethics</span>
                                        <span className="text-gray-400">15%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '15%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Workplace</span>
                                        <span className="text-gray-400">10%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '10%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Other</span>
                                        <span className="text-gray-400">5%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-red-600 h-2 rounded-full" style={{ width: '5%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Audience Engagement</h3>
                    {loading ? (
                        <div className="h-64 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col justify-center">
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Founders</span>
                                        <span className="text-gray-400">45%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Investors</span>
                                        <span className="text-gray-400">30%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-teal-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Organizations</span>
                                        <span className="text-gray-400">15%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-orange-600 h-2 rounded-full" style={{ width: '15%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Mentors</span>
                                        <span className="text-gray-400">10%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-pink-600 h-2 rounded-full" style={{ width: '10%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Knowledge Impact</h3>
                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">87</p>
                            <p className="text-gray-400">Average Impact Score</p>
                            <div className="mt-4 grid grid-cols-2 gap-2">
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-2xl font-bold text-white">92</p>
                                    <p className="text-xs text-gray-400">Highest Score</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-2xl font-bold text-white">78</p>
                                    <p className="text-xs text-gray-400">Lowest Score</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Mentorship Impact</h3>
                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">96%</p>
                            <p className="text-gray-400">Satisfaction Rate</p>
                            <div className="mt-4 grid grid-cols-2 gap-2">
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-2xl font-bold text-white">42</p>
                                    <p className="text-xs text-gray-400">Hours</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-2xl font-bold text-white">4</p>
                                    <p className="text-xs text-gray-400">Mentees</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Content Reach</h3>
                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">1,180</p>
                            <p className="text-gray-400">Total Views</p>
                            <div className="mt-4">
                                <p className="text-2xl font-bold text-green-400">+15%</p>
                                <p className="text-xs text-gray-400">Growth this month</p>
                                <p className="text-sm text-purple-400 mt-2">224 shares across platform</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const KnowledgeInvestorDashboard: React.FC = () => {
    const [activeView, setActiveView] = useState('dashboard');
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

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
            case 'knowledge-sharing': return <KnowledgeSharingView />;
            case 'mentorship': return <MentorshipView />;
            case 'meetings': return <MeetingManagement userInfo={userInfo} />;
            case 'insights': return <InsightsView />;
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