import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, MessageSquare, Settings, LogOut, BarChart2, Clock, User, BookOpen, RefreshCw, Package } from 'lucide-react';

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
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('openSettings');
        navigate('/auth');
    };

    const navItems = [
        { id: 'dashboard', name: 'Dashboard', icon: <LayoutDashboard size={18} /> },
        { id: 'mentees', name: 'My Mentees', icon: <Users size={18} /> },
        { id: 'sessions', name: 'Mentoring Sessions', icon: <Calendar size={18} /> },
        { id: 'messages', name: 'Messages', icon: <MessageSquare size={18} /> },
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
                        userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'M'
                    )}
                </div>
                <h2 className="text-lg font-semibold text-white truncate">{userInfo.name}</h2>
                <p className="text-xs text-gray-400">Mentor</p>
            </div>
            <nav className="flex-grow p-3 space-y-1">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveView(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${activeView === item.id ? 'bg-purple-700 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </button>
                ))}
            </nav>
            <div className="p-3 border-t border-gray-700">
                <button
                    onClick={() => setActiveView('settings')}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${activeView === 'settings' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
                >
                    <Settings size={18} />
                    <span>Settings</span>
                </button>
                <button
                    onClick={() => navigate('/')}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-gray-400 hover:bg-blue-900/30 hover:text-blue-300 mt-2"
                >
                    <LogOut size={18} className="rotate-180" />
                    <span>Home Page</span>
                </button>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors text-gray-400 hover:bg-red-900/30 hover:text-red-300 mt-2"
                >
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

const MainDashboardView: React.FC = () => {
    const [stats, setStats] = useState([
        { title: "Active Mentees", value: "0", change: "Loading..." },
        { title: "Upcoming Sessions", value: "0", change: "Loading..." },
        { title: "Hours Mentored", value: "0", change: "Loading..." },
        { title: "Satisfaction Rate", value: "0%", change: "Loading..." },
    ]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [superAdminData, setSuperAdminData] = useState<any>(null);
    const api = useApi();

    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);

    const fetchMentorStats = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            // Fetch real-time data from superadmin analytics
            const superAdminResult = await api('/api/analytics/superadmin', {
                method: 'GET',
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });

            console.log('SuperAdmin analytics fetched:', superAdminResult);
            setSuperAdminData(superAdminResult.data);

            // Also fetch mentor-specific stats
            const mentorResult = await api('/api/mentor/stats', {
                method: 'GET',
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });

            console.log('Mentor statistics fetched:', mentorResult);

            // Combine data from both sources for comprehensive real-time view
            setStats([
                {
                    title: "Active Mentees",
                    value: mentorResult.activeMentees?.toString() || "0",
                    change: mentorResult.menteeChange || "Real-time data"
                },
                {
                    title: "Upcoming Sessions",
                    value: mentorResult.upcomingSessions?.toString() || "0",
                    change: mentorResult.nextSession || "Real-time data"
                },
                {
                    title: "Hours Mentored",
                    value: mentorResult.hoursMentored?.toString() || "0",
                    change: mentorResult.hoursChange || "Real-time data"
                },
                {
                    title: "Satisfaction Rate",
                    value: `${mentorResult.satisfactionRate || 0}%`,
                    change: mentorResult.satisfactionDetails || "Real-time data"
                },
            ]);
        } catch (err: any) {
            console.error('Error fetching statistics:', err);
            setError(err.message || 'Failed to load statistics');

            // Fallback to basic mentor stats if superadmin data fails
            try {
                const mentorResult = await api('/api/mentor/stats', {
                    method: 'GET',
                    headers: {
                        'Cache-Control': 'no-cache'
                    }
                });

                setStats([
                    { title: "Active Mentees", value: mentorResult.activeMentees?.toString() || "0", change: mentorResult.menteeChange || "Data available" },
                    { title: "Upcoming Sessions", value: mentorResult.upcomingSessions?.toString() || "0", change: mentorResult.nextSession || "Data available" },
                    { title: "Hours Mentored", value: mentorResult.hoursMentored?.toString() || "0", change: mentorResult.hoursChange || "Data available" },
                    { title: "Satisfaction Rate", value: `${mentorResult.satisfactionRate || 0}%`, change: mentorResult.satisfactionDetails || "Data available" },
                ]);
            } catch (fallbackErr) {
                console.error('Fallback mentor stats also failed:', fallbackErr);
            }
        } finally {
            setLoading(false);
        }
    }, [api]);
    
    useEffect(() => {
        // Initial data fetch
        fetchMentorStats();

        // Set up auto-refresh every 5 minutes to reduce shaking
        const interval = window.setInterval(() => {
            fetchMentorStats();
        }, 300000);

        setRefreshInterval(interval);

        // Clean up on component unmount
        return () => {
            if (refreshInterval) {
                window.clearInterval(refreshInterval);
            }
        };
    }, [fetchMentorStats]);
    
    const handleRefresh = () => {
        fetchMentorStats();
    };

    return (
        <>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2">Mentor Dashboard</h2>
                    <p className="text-gray-400">Welcome back! Here's an overview of your mentoring activities.</p>
                </div>
                <button 
                    onClick={handleRefresh} 
                    className="flex items-center bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                    <RefreshCw size={16} className="mr-2" /> Refresh Data
                </button>
            </div>
            
            {error ? (
                <div className="bg-red-900/20 text-red-300 p-4 rounded-lg mb-8">
                    {error}
                    <button 
                        onClick={handleRefresh}
                        className="ml-4 px-3 py-1 bg-red-800 text-white rounded-md hover:bg-red-700 transition"
                    >
                        Retry
                    </button>
                </div>
            ) : null}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map(stat => (
                    <div key={stat.title} className={`bg-slate-800 p-5 rounded-xl border border-slate-700 ${loading ? 'animate-pulse' : ''}`}>
                        <p className="text-sm text-gray-400">{stat.title}</p>
                        <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                        <p className="text-xs text-purple-400 mt-2">{stat.change}</p>
                    </div>
                ))}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-white">Upcoming Sessions</h3>
                        <button className="text-purple-400 text-sm hover:text-purple-300">View All</button>
                    </div>
                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="animate-pulse flex items-center p-3 border border-slate-700 rounded-lg">
                                    <div className="w-10 h-10 bg-slate-700 rounded-full mr-3"></div>
                                    <div className="flex-1">
                                        <div className="h-4 bg-slate-700 rounded w-3/4 mb-2"></div>
                                        <div className="h-3 bg-slate-700 rounded w-1/2"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                                <div className="w-10 h-10 bg-blue-600 rounded-full mr-3 flex items-center justify-center">
                                    <User size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="font-semibold text-white">Alex Johnson</p>
                                    <div className="flex items-center text-xs text-gray-400">
                                        <Clock size={12} className="mr-1" /> Tomorrow, 2:00 PM - 3:00 PM
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                                <div className="w-10 h-10 bg-green-600 rounded-full mr-3 flex items-center justify-center">
                                    <User size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="font-semibold text-white">Sarah Miller</p>
                                    <div className="flex items-center text-xs text-gray-400">
                                        <Clock size={12} className="mr-1" /> Thursday, 10:00 AM - 11:00 AM
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                                <div className="w-10 h-10 bg-purple-600 rounded-full mr-3 flex items-center justify-center">
                                    <User size={20} className="text-white" />
                                </div>
                                <div>
                                    <p className="font-semibold text-white">David Chen</p>
                                    <div className="flex items-center text-xs text-gray-400">
                                        <Clock size={12} className="mr-1" /> Friday, 3:30 PM - 4:30 PM
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-white">Recent Messages</h3>
                        <button className="text-purple-400 text-sm hover:text-purple-300">View All</button>
                    </div>
                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="animate-pulse flex items-center p-3 border border-slate-700 rounded-lg">
                                    <div className="w-10 h-10 bg-slate-700 rounded-full mr-3"></div>
                                    <div className="flex-1">
                                        <div className="h-4 bg-slate-700 rounded w-3/4 mb-2"></div>
                                        <div className="h-3 bg-slate-700 rounded w-1/2"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                                <div className="w-10 h-10 bg-blue-600 rounded-full mr-3 flex items-center justify-center">
                                    <User size={20} className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <p className="font-semibold text-white">Alex Johnson</p>
                                        <span className="text-xs text-gray-400">2h ago</span>
                                    </div>
                                    <p className="text-sm text-gray-400 truncate">I've implemented the changes you suggested and it's working great!</p>
                                </div>
                            </div>
                            <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                                <div className="w-10 h-10 bg-green-600 rounded-full mr-3 flex items-center justify-center">
                                    <User size={20} className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <p className="font-semibold text-white">Sarah Miller</p>
                                        <span className="text-xs text-gray-400">Yesterday</span>
                                    </div>
                                    <p className="text-sm text-gray-400 truncate">Can we reschedule our session to Thursday instead?</p>
                                </div>
                            </div>
                            <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                                <div className="w-10 h-10 bg-purple-600 rounded-full mr-3 flex items-center justify-center">
                                    <User size={20} className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <p className="font-semibold text-white">David Chen</p>
                                        <span className="text-xs text-gray-400">2 days ago</span>
                                    </div>
                                    <p className="text-sm text-gray-400 truncate">Thank you for your feedback on my pitch deck!</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-white">Mentoring Resources</h3>
                    <button className="text-purple-400 text-sm hover:text-purple-300">Browse All</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                        <BookOpen className="text-purple-400 mb-2" size={24} />
                        <h4 className="font-semibold text-white mb-1">Effective Mentoring Guide</h4>
                        <p className="text-sm text-gray-400">Best practices for impactful mentoring relationships</p>
                    </div>
                    <div className="p-4 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                        <BookOpen className="text-blue-400 mb-2" size={24} />
                        <h4 className="font-semibold text-white mb-1">Startup Funding 101</h4>
                        <p className="text-sm text-gray-400">Essential knowledge for advising early-stage startups</p>
                    </div>
                    <div className="p-4 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                        <BookOpen className="text-green-400 mb-2" size={24} />
                        <h4 className="font-semibold text-white mb-1">Tech Industry Trends</h4>
                        <p className="text-sm text-gray-400">Latest developments across technology sectors</p>
                    </div>
                </div>
            </div>
        </>
    );
};

const MenteesView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [mentees, setMentees] = useState<Array<{id: number; name: string; company: string; industry: string; stage: string; sessions: number;}>>([]);
    
    useEffect(() => {
        // Simulate API call
        setTimeout(() => {
            setMentees([
                { id: 1, name: 'Alex Johnson', company: 'TechStart', industry: 'SaaS', stage: 'Seed', sessions: 8 },
                { id: 2, name: 'Sarah Miller', company: 'GreenGrow', industry: 'AgriTech', stage: 'Pre-Seed', sessions: 5 },
                { id: 3, name: 'David Chen', company: 'HealthPlus', industry: 'HealthTech', stage: 'Seed', sessions: 12 },
                { id: 4, name: 'Emily Wong', company: 'FinEdge', industry: 'FinTech', stage: 'Series A', sessions: 3 },
                { id: 5, name: 'Michael Brown', company: 'EcoSolutions', industry: 'CleanTech', stage: 'Pre-Seed', sessions: 6 },
            ]);
            setLoading(false);
        }, 1000);
    }, []);
    
    return (
        <div>
            <h2 className="text-3xl font-bold text-white mb-2">My Mentees</h2>
            <p className="text-gray-400 mb-8">Manage your mentoring relationships and track progress.</p>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="p-4 flex justify-between items-center border-b border-slate-700">
                    <h3 className="font-semibold text-white">Current Mentees</h3>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            placeholder="Search mentees..." 
                            className="px-3 py-1 bg-slate-700 text-white rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                        />
                        <button className="px-3 py-1 bg-purple-600 text-white rounded-md text-sm hover:bg-purple-700 transition">
                            Add New
                        </button>
                    </div>
                </div>
                
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-700/50 text-gray-400 text-sm">
                            <tr>
                                <th className="p-4">Name</th>
                                <th className="p-4">Company</th>
                                <th className="p-4">Industry</th>
                                <th className="p-4">Stage</th>
                                <th className="p-4">Sessions</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mentees.map((mentee: any) => (
                                <tr key={mentee.id} className="border-t border-slate-700 hover:bg-slate-700/50">
                                    <td className="p-4 font-semibold text-white">{mentee.name}</td>
                                    <td className="p-4">{mentee.company}</td>
                                    <td className="p-4"><span className="text-xs bg-gray-600 px-2 py-1 rounded-full">{mentee.industry}</span></td>
                                    <td className="p-4">{mentee.stage}</td>
                                    <td className="p-4">{mentee.sessions}</td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button className="text-purple-400 hover:text-purple-300 text-sm">Schedule</button>
                                            <button className="text-blue-400 hover:text-blue-300 text-sm">Message</button>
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

const SessionsView: React.FC = () => {
    return (
        <div>
            <h2 className="text-3xl font-bold text-white mb-2">Mentoring Sessions</h2>
            <p className="text-gray-400 mb-4">Schedule and manage your mentoring sessions.</p>

            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <h3 className="font-semibold text-white mb-3">Upcoming</h3>
                    <p className="text-3xl font-bold text-white">5</p>
                    <p className="text-sm text-gray-400">Sessions scheduled</p>
                </div>
                <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <h3 className="font-semibold text-white mb-3">This Week</h3>
                    <p className="text-3xl font-bold text-white">3</p>
                    <p className="text-sm text-gray-400">Sessions this week</p>
                </div>
                <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <h3 className="font-semibold text-white mb-3">Completed</h3>
                    <p className="text-3xl font-bold text-white">48</p>
                    <p className="text-sm text-gray-400">Total sessions</p>
                </div>
            </div>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden mb-8">
                <div className="p-4 flex justify-between items-center border-b border-slate-700">
                    <h3 className="font-semibold text-white">Upcoming Sessions</h3>
                    <button className="px-3 py-1 bg-purple-600 text-white rounded-md text-sm hover:bg-purple-700 transition">
                        Schedule New
                    </button>
                </div>
                
                <table className="w-full text-left">
                    <thead className="bg-slate-700/50 text-gray-400 text-sm">
                        <tr>
                            <th className="p-4">Mentee</th>
                            <th className="p-4">Date & Time</th>
                            <th className="p-4">Duration</th>
                            <th className="p-4">Topic</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-t border-slate-700 hover:bg-slate-700/50">
                            <td className="p-4 font-semibold text-white">Alex Johnson</td>
                            <td className="p-4">Tomorrow, 2:00 PM</td>
                            <td className="p-4">60 min</td>
                            <td className="p-4">Product Development</td>
                            <td className="p-4">
                                <div className="flex gap-2">
                                    <button className="text-green-400 hover:text-green-300 text-sm">Join</button>
                                    <button className="text-yellow-400 hover:text-yellow-300 text-sm">Reschedule</button>
                                    <button className="text-red-400 hover:text-red-300 text-sm">Cancel</button>
                                </div>
                            </td>
                        </tr>
                        <tr className="border-t border-slate-700 hover:bg-slate-700/50">
                            <td className="p-4 font-semibold text-white">Sarah Miller</td>
                            <td className="p-4">Thursday, 10:00 AM</td>
                            <td className="p-4">45 min</td>
                            <td className="p-4">Funding Strategy</td>
                            <td className="p-4">
                                <div className="flex gap-2">
                                    <button className="text-green-400 hover:text-green-300 text-sm">Join</button>
                                    <button className="text-yellow-400 hover:text-yellow-300 text-sm">Reschedule</button>
                                    <button className="text-red-400 hover:text-red-300 text-sm">Cancel</button>
                                </div>
                            </td>
                        </tr>
                        <tr className="border-t border-slate-700 hover:bg-slate-700/50">
                            <td className="p-4 font-semibold text-white">David Chen</td>
                            <td className="p-4">Friday, 3:30 PM</td>
                            <td className="p-4">60 min</td>
                            <td className="p-4">Pitch Deck Review</td>
                            <td className="p-4">
                                <div className="flex gap-2">
                                    <button className="text-green-400 hover:text-green-300 text-sm">Join</button>
                                    <button className="text-yellow-400 hover:text-yellow-300 text-sm">Reschedule</button>
                                    <button className="text-red-400 hover:text-red-300 text-sm">Cancel</button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="p-4 border-b border-slate-700">
                    <h3 className="font-semibold text-white">Past Sessions</h3>
                </div>
                
                <table className="w-full text-left">
                    <thead className="bg-slate-700/50 text-gray-400 text-sm">
                        <tr>
                            <th className="p-4">Mentee</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Topic</th>
                            <th className="p-4">Feedback</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-t border-slate-700 hover:bg-slate-700/50">
                            <td className="p-4 font-semibold text-white">Emily Wong</td>
                            <td className="p-4">May 15, 2023</td>
                            <td className="p-4">Market Analysis</td>
                            <td className="p-4"><span className="text-xs bg-green-900/30 text-green-400 px-2 py-1 rounded-full">★★★★★</span></td>
                            <td className="p-4">
                                <button className="text-blue-400 hover:text-blue-300 text-sm">View Notes</button>
                            </td>
                        </tr>
                        <tr className="border-t border-slate-700 hover:bg-slate-700/50">
                            <td className="p-4 font-semibold text-white">Michael Brown</td>
                            <td className="p-4">May 10, 2023</td>
                            <td className="p-4">Business Model</td>
                            <td className="p-4"><span className="text-xs bg-green-900/30 text-green-400 px-2 py-1 rounded-full">★★★★☆</span></td>
                            <td className="p-4">
                                <button className="text-blue-400 hover:text-blue-300 text-sm">View Notes</button>
                            </td>
                        </tr>
                        <tr className="border-t border-slate-700 hover:bg-slate-700/50">
                            <td className="p-4 font-semibold text-white">Alex Johnson</td>
                            <td className="p-4">May 5, 2023</td>
                            <td className="p-4">Team Building</td>
                            <td className="p-4"><span className="text-xs bg-green-900/30 text-green-400 px-2 py-1 rounded-full">★★★★★</span></td>
                            <td className="p-4">
                                <button className="text-blue-400 hover:text-blue-300 text-sm">View Notes</button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const MessagesView: React.FC = () => {
    return (
        <div>
            <h2 className="text-3xl font-bold text-white mb-2">Messages</h2>
            <p className="text-gray-400 mb-8">Communicate with your mentees.</p>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="flex h-[600px]">
                    <div className="w-1/3 border-r border-slate-700">
                        <div className="p-4 border-b border-slate-700">
                            <input 
                                type="text" 
                                placeholder="Search messages..." 
                                className="w-full px-3 py-2 bg-slate-700 text-white rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
                            />
                        </div>
                        <div className="overflow-y-auto h-[calc(600px-57px)]">
                            <div className="p-3 border-b border-slate-700 bg-slate-700/50 hover:bg-slate-700 cursor-pointer">
                                <div className="flex items-center">
                                    <div className="w-10 h-10 bg-blue-600 rounded-full mr-3 flex items-center justify-center">
                                        <User size={20} className="text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between">
                                            <p className="font-semibold text-white">Alex Johnson</p>
                                            <span className="text-xs text-gray-400">2h ago</span>
                                        </div>
                                        <p className="text-sm text-gray-400 truncate">I've implemented the changes you suggested and it's working great!</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-3 border-b border-slate-700 hover:bg-slate-700/50 cursor-pointer">
                                <div className="flex items-center">
                                    <div className="w-10 h-10 bg-green-600 rounded-full mr-3 flex items-center justify-center">
                                        <User size={20} className="text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between">
                                            <p className="font-semibold text-white">Sarah Miller</p>
                                            <span className="text-xs text-gray-400">Yesterday</span>
                                        </div>
                                        <p className="text-sm text-gray-400 truncate">Can we reschedule our session to Thursday instead?</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-3 border-b border-slate-700 hover:bg-slate-700/50 cursor-pointer">
                                <div className="flex items-center">
                                    <div className="w-10 h-10 bg-purple-600 rounded-full mr-3 flex items-center justify-center">
                                        <User size={20} className="text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between">
                                            <p className="font-semibold text-white">David Chen</p>
                                            <span className="text-xs text-gray-400">2 days ago</span>
                                        </div>
                                        <p className="text-sm text-gray-400 truncate">Thank you for your feedback on my pitch deck!</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-2/3 flex flex-col">
                        <div className="p-4 border-b border-slate-700 flex items-center">
                            <div className="w-10 h-10 bg-blue-600 rounded-full mr-3 flex items-center justify-center">
                                <User size={20} className="text-white" />
                            </div>
                            <div>
                                <p className="font-semibold text-white">Alex Johnson</p>
                                <p className="text-xs text-gray-400">TechStart • Online</p>
                            </div>
                        </div>
                        <div className="flex-1 p-4 overflow-y-auto">
                            <div className="space-y-4">
                                <div className="flex justify-start">
                                    <div className="bg-slate-700 rounded-lg p-3 max-w-[70%]">
                                        <p className="text-white">Hi! I wanted to ask about the product development strategy we discussed.</p>
                                        <p className="text-xs text-gray-400 mt-1">10:30 AM</p>
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <div className="bg-purple-600 rounded-lg p-3 max-w-[70%]">
                                        <p className="text-white">Of course! What specific aspect are you struggling with?</p>
                                        <p className="text-xs text-purple-300 mt-1">10:32 AM</p>
                                    </div>
                                </div>
                                <div className="flex justify-start">
                                    <div className="bg-slate-700 rounded-lg p-3 max-w-[70%]">
                                        <p className="text-white">I'm not sure if we should prioritize feature X or feature Y for our next sprint.</p>
                                        <p className="text-xs text-gray-400 mt-1">10:35 AM</p>
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <div className="bg-purple-600 rounded-lg p-3 max-w-[70%]">
                                        <p className="text-white">Based on what you've told me about your user feedback, I'd recommend focusing on feature X first. It addresses a more critical pain point.</p>
                                        <p className="text-xs text-purple-300 mt-1">10:40 AM</p>
                                    </div>
                                </div>
                                <div className="flex justify-start">
                                    <div className="bg-slate-700 rounded-lg p-3 max-w-[70%]">
                                        <p className="text-white">That makes sense. I've implemented the changes you suggested and it's working great!</p>
                                        <p className="text-xs text-gray-400 mt-1">2:15 PM</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 border-t border-slate-700">
                            <div className="flex">
                                <input 
                                    type="text" 
                                    placeholder="Type a message..." 
                                    className="flex-1 px-4 py-2 bg-slate-700 text-white rounded-l-md focus:outline-none focus:ring-1 focus:ring-purple-500"
                                />
                                <button className="px-4 py-2 bg-purple-600 text-white rounded-r-md hover:bg-purple-700 transition">
                                    Send
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AnalyticsView: React.FC = () => {
    return (
        <div>
            <h2 className="text-3xl font-bold text-white mb-2">Analytics</h2>
            <p className="text-gray-400 mb-8">Track your mentoring impact and performance.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Mentoring Hours</h3>
                    <div className="h-64 flex items-center justify-center">
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">48</p>
                            <p className="text-gray-400">Total Hours</p>
                            <div className="mt-4 flex justify-center gap-4">
                                <div className="text-center">
                                    <p className="text-xl font-bold text-white">12</p>
                                    <p className="text-xs text-gray-400">This Month</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xl font-bold text-white">36</p>
                                    <p className="text-xs text-gray-400">Previous</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Mentee Satisfaction</h3>
                    <div className="h-64 flex items-center justify-center">
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">94%</p>
                            <p className="text-gray-400">Average Rating</p>
                            <div className="mt-4 flex justify-center">
                                <div className="flex text-yellow-400 text-2xl">
                                    <span>★</span><span>★</span><span>★</span><span>★</span><span className="text-gray-600">★</span>
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">Based on 26 session reviews</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Mentoring Focus Areas</h3>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">Product Development</span>
                                <span className="text-gray-400">40%</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-purple-600 h-2 rounded-full" style={{ width: '40%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">Funding Strategy</span>
                                <span className="text-gray-400">25%</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '25%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">Pitch Preparation</span>
                                <span className="text-gray-400">20%</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-green-600 h-2 rounded-full" style={{ width: '20%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">Team Building</span>
                                <span className="text-gray-400">15%</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '15%' }}></div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Mentee Industries</h3>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">SaaS</span>
                                <span className="text-gray-400">30%</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">HealthTech</span>
                                <span className="text-gray-400">25%</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-red-600 h-2 rounded-full" style={{ width: '25%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">FinTech</span>
                                <span className="text-gray-400">20%</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-green-600 h-2 rounded-full" style={{ width: '20%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">AgriTech</span>
                                <span className="text-gray-400">15%</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '15%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">CleanTech</span>
                                <span className="text-gray-400">10%</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-teal-600 h-2 rounded-full" style={{ width: '10%' }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const MentorDashboard: React.FC = () => {
    const [activeView, setActiveView] = useState('dashboard');
    
    const renderActiveView = () => {
        switch(activeView) {
            case 'dashboard': return <MainDashboardView />;
            case 'mentees': return <MenteesView />;
            case 'sessions': return <SessionsView />;
            case 'messages': return <MessagesView />;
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
            case 'settings': return <DashboardSettingsView />;
            default: return <MainDashboardView />;
        }
    };
    
    return (
        <div className="flex min-h-screen bg-slate-900 overflow-hidden">
            <div className="sticky top-0 h-screen">
                <Sidebar activeView={activeView} setActiveView={setActiveView} />
            </div>
            <div className="flex-1 p-8 overflow-y-auto">
                {renderActiveView()}
            </div>
        </div>
    );
};

export default MentorDashboard;