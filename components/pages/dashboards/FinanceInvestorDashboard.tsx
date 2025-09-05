import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, DollarSign, TrendingUp, BarChart2, Settings, LogOut, Search, Filter, Clock, Briefcase, RefreshCw, Package } from 'lucide-react';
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
    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('openSettings');
        navigate('/auth');
    };
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

    const navItems = [
        { id: 'dashboard', name: 'Dashboard', icon: <LayoutDashboard size={18} /> },
        { id: 'investments', name: 'Investments', icon: <DollarSign size={18} /> },
        { id: 'portfolio', name: 'Portfolio', icon: <Briefcase size={18} /> },
        { id: 'market-trends', name: 'Market Trends', icon: <TrendingUp size={18} /> },
        { id: 'analytics', name: 'Analytics', icon: <BarChart2 size={18} /> },
        { id: 'products', name: 'Browse Products', icon: <Package size={18} /> },
    ];
    
    return (
        <div className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
            <div className="p-5 text-center border-b border-gray-700">
                <div className="w-16 h-16 rounded-full bg-green-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg overflow-hidden">
                    {userInfo.profileImage ? (
                        <img src={`/${userInfo.profileImage}`} alt={userInfo.name} className="w-full h-full object-cover" />
                    ) : (
                        userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'F'
                    )}
                </div>
                <h2 className="text-lg font-semibold text-white truncate">{userInfo.name || 'Finance Investor'}</h2>
                <p className="text-xs text-gray-400">Finance Investor</p>
            </div>
            <nav className="flex-grow p-3 space-y-1">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveView(item.id)}
                        className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === item.id ? 'bg-green-600 text-white shadow-inner' : 'hover:bg-gray-700'}`}
                    >
                       <span className="mr-3">{item.icon}</span> {item.name}
                    </button>
                ))}
            </nav>
            <div className="p-3 border-t border-gray-700">
                <button onClick={() => setActiveView('settings')} className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === 'settings' ? 'bg-green-600 text-white' : 'hover:bg-gray-700'}`}>
                    <Settings size={18} className="mr-3"/> Settings
                </button>
                <button onClick={() => navigate('/')} className="w-full flex items-center px-3 py-2.5 mt-1 text-left text-sm font-medium rounded-lg transition-colors text-blue-400 hover:bg-blue-900/50">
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
    const api = useApi();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [refreshInterval, setRefreshInterval] = useState<number | null>(null);
    const [stats, setStats] = useState([
        { title: "Portfolio Value", value: "$0", change: "Loading..." },
        { title: "Active Investments", value: "0", change: "Loading..." },
        { title: "ROI (YTD)", value: "0%", change: "Loading..." },
        { title: "Available Capital", value: "$0", change: "Loading..." },
    ]);

    // Initial empty state - will be populated with real data only

    const fetchFinanceData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            // Real API call with no-cache to ensure fresh data
            const response = await api('/api/finance-investor/stats', {
                method: 'GET',
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });
            
            console.log('Finance Investor API response:', response);
            
            if (response && response.data) {
                setStats(response.data);
            } else {
                // Handle empty response
                throw new Error('No data received from server');
            }
        } catch (error: any) {
            console.error('Error fetching finance investor data:', error);
            setError(error.message || 'Failed to load dashboard data. Please try again.');
            // Keep previous stats if available instead of using mock data
        } finally {
            setLoading(false);
        }
    }, [api]);

    const handleRefresh = () => {
        fetchFinanceData();
    };

    useEffect(() => {
        // Initial data fetch
        fetchFinanceData();
        
        // Set up auto-refresh interval
        const intervalId = window.setInterval(() => fetchFinanceData(), 30000); // refresh every 30 seconds
        setRefreshInterval(intervalId);
        
        return () => {
            if (refreshInterval) {
                window.clearInterval(refreshInterval);
            }
        };
    }, [fetchFinanceData]);

    return (
    <>
        <div className="flex justify-between items-center mb-8">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Finance Investor Dashboard</h2>
                <p className="text-gray-400">Track your investments and portfolio performance.</p>
            </div>
            <button 
                onClick={handleRefresh} 
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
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
                    <p className="text-xs text-green-400 mt-2">{stat.change}</p>
                </div>
            ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4">Recent Investment Activity</h3>
                <div className="space-y-4">
                    <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                        <div className="w-10 h-10 bg-green-600 rounded-full mr-3 flex items-center justify-center">
                            <DollarSign size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">EcoTech Solutions - Series A</p>
                            <div className="flex items-center text-xs text-gray-400">
                                <Clock size={12} className="mr-1" /> Investment completed - $250,000
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center p-3 border border-slate-700 rounded-lg hover:bg-slate-700/50 transition cursor-pointer">
                        <div className="w-10 h-10 bg-blue-600 rounded-full mr-3 flex items-center justify-center">
                            <DollarSign size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white">MedTech Innovations - Due Diligence</p>
                            <div className="flex items-center text-xs text-gray-400">
                                <Clock size={12} className="mr-1" /> In progress - Target: $180,000
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h3 className="text-xl font-bold text-white mb-4">Portfolio Performance</h3>
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-white">EcoTech Solutions</span>
                            <span className="text-green-400">+18.5%</span>
                        </div>
                        <div className="bg-gray-700 rounded-full h-2">
                            <div className="bg-green-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-white">FinTech Platforms</span>
                            <span className="text-green-400">+12.3%</span>
                        </div>
                        <div className="bg-gray-700 rounded-full h-2">
                            <div className="bg-green-600 h-2 rounded-full" style={{ width: '72%' }}></div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-white">AI Research Labs</span>
                            <span className="text-green-400">+9.7%</span>
                        </div>
                        <div className="bg-gray-700 rounded-full h-2">
                            <div className="bg-green-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-sm mb-1">
                            <span className="text-white">Renewable Energy</span>
                            <span className="text-red-400">-2.1%</span>
                        </div>
                        <div className="bg-gray-700 rounded-full h-2">
                            <div className="bg-red-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </>
    );
};

const InvestmentsView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [investments, setInvestments] = useState<any[]>([]);
    const api = useApi();

    useEffect(() => {
        const fetchInvestments = async () => {
            try {
                // Simulate API call
                setTimeout(() => {
                    setInvestments([
                        { id: 1, company: "EcoTech Solutions", sector: "CleanTech", amount: "$250,000", date: "May 15, 2023", stage: "Series A", status: "Active" },
                        { id: 2, company: "FinTech Platforms", sector: "Finance", amount: "$180,000", date: "Apr 10, 2023", stage: "Seed", status: "Active" },
                        { id: 3, company: "AI Research Labs", sector: "AI/ML", amount: "$320,000", date: "Mar 22, 2023", stage: "Series B", status: "Active" },
                        { id: 4, company: "Renewable Energy", sector: "Energy", amount: "$150,000", date: "Feb 5, 2023", stage: "Seed", status: "Active" },
                        { id: 5, company: "MedTech Innovations", sector: "Healthcare", amount: "$180,000", date: "Pending", stage: "Seed", status: "Due Diligence" },
                        { id: 6, company: "Quantum Computing", sector: "Technology", amount: "$200,000", date: "Pending", stage: "Pre-Seed", status: "Term Sheet" },
                    ]);
                    setLoading(false);
                }, 1000);
            } catch (error) {
                console.error('Error fetching investments:', error);
                setLoading(false);
            }
        };

        fetchInvestments();
        const intervalId = setInterval(() => fetchInvestments(), 30000);
        return () => clearInterval(intervalId);
    }, [api]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white">Investment Portfolio</h2>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                        <input type="text" placeholder="Search investments..." className="bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-white w-64"/>
                    </div>
                    <button className="flex items-center gap-2 p-2.5 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 text-gray-300">
                        <Filter size={16}/> Filter
                    </button>
                    <button className="p-2.5 bg-green-600 rounded-lg hover:bg-green-700 text-white font-medium">
                        Add New Investment
                    </button>
                </div>
            </div>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-900/50 text-sm uppercase">
                            <tr>
                                <th className="p-4">Company</th>
                                <th className="p-4">Sector</th>
                                <th className="p-4">Amount</th>
                                <th className="p-4">Date</th>
                                <th className="p-4">Stage</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {investments.map(investment => (
                                <tr key={investment.id} className="border-t border-slate-700 hover:bg-slate-700/50">
                                    <td className="p-4 font-semibold text-white">{investment.company}</td>
                                    <td className="p-4"><span className="text-xs bg-gray-600 px-2 py-1 rounded-full">{investment.sector}</span></td>
                                    <td className="p-4">{investment.amount}</td>
                                    <td className="p-4">{investment.date}</td>
                                    <td className="p-4">{investment.stage}</td>
                                    <td className="p-4">
                                        <span className={`text-xs px-2 py-1 rounded-full ${investment.status === 'Active' ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                                            {investment.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button className="text-green-400 hover:text-green-300 text-sm">View</button>
                                            <button className="text-gray-400 hover:text-gray-300 text-sm">Edit</button>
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

const PortfolioView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [portfolioData, setPortfolioData] = useState<any>({});
    const api = useApi();

    useEffect(() => {
        const fetchPortfolioData = async () => {
            try {
                // Simulate API call
                setTimeout(() => {
                    setPortfolioData({
                        totalValue: "$1,200,000",
                        allocation: [
                            { sector: "CleanTech", percentage: 25, value: "$300,000" },
                            { sector: "Finance", percentage: 15, value: "$180,000" },
                            { sector: "AI/ML", percentage: 30, value: "$360,000" },
                            { sector: "Healthcare", percentage: 18, value: "$216,000" },
                            { sector: "Energy", percentage: 12, value: "$144,000" },
                        ],
                        performance: [
                            { period: "1M", return: "+2.3%" },
                            { period: "3M", return: "+5.7%" },
                            { period: "6M", return: "+8.2%" },
                            { period: "YTD", return: "+12.4%" },
                            { period: "1Y", return: "+15.8%" },
                        ]
                    });
                    setLoading(false);
                }, 1000);
            } catch (error) {
                console.error('Error fetching portfolio data:', error);
                setLoading(false);
            }
        };

        fetchPortfolioData();
        const intervalId = setInterval(() => fetchPortfolioData(), 30000);
        return () => clearInterval(intervalId);
    }, [api]);

    return (
        <div>
            <h2 className="text-3xl font-bold text-white mb-6">Portfolio Overview</h2>
            
            {loading ? (
                <div className="grid grid-cols-1 gap-6">
                    <div className="animate-pulse bg-slate-800 h-64 rounded-xl border border-slate-700"></div>
                    <div className="animate-pulse bg-slate-800 h-64 rounded-xl border border-slate-700"></div>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                            <h3 className="text-xl font-bold text-white mb-4">Portfolio Value</h3>
                            <div className="text-center">
                                <p className="text-4xl font-bold text-white">{portfolioData.totalValue}</p>
                                <p className="text-green-400 mt-2">+5.2% this month</p>
                                <div className="mt-6">
                                    <h4 className="text-sm font-semibold text-gray-400 mb-2">Performance</h4>
                                    <div className="grid grid-cols-5 gap-2">
                                        {portfolioData.performance.map((item: any) => (
                                            <div key={item.period} className="bg-slate-700/50 p-2 rounded">
                                                <p className="text-xs text-gray-400">{item.period}</p>
                                                <p className={`text-sm font-bold ${item.return.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                                                    {item.return}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="md:col-span-2 bg-slate-800 p-6 rounded-xl border border-slate-700">
                            <h3 className="text-xl font-bold text-white mb-4">Sector Allocation</h3>
                            <div className="space-y-4">
                                {portfolioData.allocation.map((item: any) => (
                                    <div key={item.sector}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-white">{item.sector}</span>
                                            <span className="text-gray-400">{item.percentage}% ({item.value})</span>
                                        </div>
                                        <div className="bg-gray-700 rounded-full h-2">
                                            <div 
                                                className={`h-2 rounded-full ${item.sector === 'CleanTech' ? 'bg-green-600' : 
                                                    item.sector === 'Finance' ? 'bg-blue-600' : 
                                                    item.sector === 'AI/ML' ? 'bg-purple-600' : 
                                                    item.sector === 'Healthcare' ? 'bg-pink-600' : 'bg-yellow-600'}`} 
                                                style={{ width: `${item.percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-white">Investment Recommendations</h3>
                            <button className="text-sm text-green-400 hover:text-green-300">View All</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="border border-slate-700 rounded-lg p-4 hover:bg-slate-700/50 transition cursor-pointer">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-semibold text-white">AgriTech Innovations</h4>
                                    <span className="text-xs bg-green-900/30 text-green-400 px-2 py-1 rounded-full">High Potential</span>
                                </div>
                                <p className="text-sm text-gray-400 mb-2">Sustainable agriculture technology startup with patented irrigation systems.</p>
                                <div className="flex justify-between text-xs text-gray-500">
                                    <span>Seed Round</span>
                                    <span>$150K-$250K</span>
                                </div>
                            </div>
                            <div className="border border-slate-700 rounded-lg p-4 hover:bg-slate-700/50 transition cursor-pointer">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-semibold text-white">Blockchain Security</h4>
                                    <span className="text-xs bg-blue-900/30 text-blue-400 px-2 py-1 rounded-full">Moderate Risk</span>
                                </div>
                                <p className="text-sm text-gray-400 mb-2">Enterprise blockchain security solutions with growing client base.</p>
                                <div className="flex justify-between text-xs text-gray-500">
                                    <span>Series A</span>
                                    <span>$300K-$500K</span>
                                </div>
                            </div>
                            <div className="border border-slate-700 rounded-lg p-4 hover:bg-slate-700/50 transition cursor-pointer">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-semibold text-white">BioTech Research</h4>
                                    <span className="text-xs bg-yellow-900/30 text-yellow-400 px-2 py-1 rounded-full">High Risk/Reward</span>
                                </div>
                                <p className="text-sm text-gray-400 mb-2">Novel drug delivery system with promising clinical trial results.</p>
                                <div className="flex justify-between text-xs text-gray-500">
                                    <span>Series B</span>
                                    <span>$400K-$600K</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

const MarketTrendsView: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [trends, setTrends] = useState<any[]>([]);
    const api = useApi();

    useEffect(() => {
        const fetchTrends = async () => {
            try {
                // Simulate API call
                setTimeout(() => {
                    setTrends([
                        { id: 1, sector: "Artificial Intelligence", trend: "Rising", growth: "+28%", opportunity: "High", notes: "Significant growth in enterprise AI adoption and generative AI applications." },
                        { id: 2, sector: "Clean Energy", trend: "Rising", growth: "+22%", opportunity: "High", notes: "Increasing investment in renewable energy solutions and carbon capture technologies." },
                        { id: 3, sector: "Biotechnology", trend: "Stable", growth: "+15%", opportunity: "Moderate", notes: "Steady growth in personalized medicine and genomics research." },
                        { id: 4, sector: "Fintech", trend: "Rising", growth: "+18%", opportunity: "Moderate", notes: "Growth in digital payment solutions and blockchain applications." },
                        { id: 5, sector: "Cybersecurity", trend: "Rising", growth: "+24%", opportunity: "High", notes: "Increasing demand for advanced security solutions amid rising cyber threats." },
                    ]);
                    setLoading(false);
                }, 1000);
            } catch (error) {
                console.error('Error fetching market trends:', error);
                setLoading(false);
            }
        };

        fetchTrends();
        const intervalId = setInterval(() => fetchTrends(), 30000);
        return () => clearInterval(intervalId);
    }, [api]);

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white">Market Trends & Insights</h2>
                <button className="p-2.5 bg-green-600 rounded-lg hover:bg-green-700 text-white font-medium">
                    Generate Report
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Investment Climate</h3>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">Market Confidence</span>
                                <span className="text-green-400">72/100</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-green-600 h-2 rounded-full" style={{ width: '72%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">Startup Funding</span>
                                <span className="text-green-400">68/100</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-green-600 h-2 rounded-full" style={{ width: '68%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">Exit Opportunities</span>
                                <span className="text-yellow-400">54/100</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '54%' }}></div>
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-white">Regulatory Environment</span>
                                <span className="text-blue-400">65/100</span>
                            </div>
                            <div className="bg-gray-700 rounded-full h-2">
                                <div className="bg-blue-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Economic Indicators</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-700/50 p-4 rounded-lg">
                            <p className="text-sm text-gray-400">Interest Rate</p>
                            <p className="text-2xl font-bold text-white">4.75%</p>
                            <p className="text-xs text-red-400">+0.25% from last quarter</p>
                        </div>
                        <div className="bg-slate-700/50 p-4 rounded-lg">
                            <p className="text-sm text-gray-400">Inflation Rate</p>
                            <p className="text-2xl font-bold text-white">3.2%</p>
                            <p className="text-xs text-green-400">-0.3% from last quarter</p>
                        </div>
                        <div className="bg-slate-700/50 p-4 rounded-lg">
                            <p className="text-sm text-gray-400">GDP Growth</p>
                            <p className="text-2xl font-bold text-white">2.1%</p>
                            <p className="text-xs text-green-400">+0.2% from last quarter</p>
                        </div>
                        <div className="bg-slate-700/50 p-4 rounded-lg">
                            <p className="text-sm text-gray-400">Unemployment</p>
                            <p className="text-2xl font-bold text-white">3.8%</p>
                            <p className="text-xs text-green-400">-0.1% from last month</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <div className="p-4 bg-slate-900/50">
                    <h3 className="text-xl font-bold text-white">Sector Trends</h3>
                </div>
                {loading ? (
                    <div className="p-8 flex justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                    </div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-slate-900/30 text-sm uppercase">
                            <tr>
                                <th className="p-4">Sector</th>
                                <th className="p-4">Trend</th>
                                <th className="p-4">YoY Growth</th>
                                <th className="p-4">Opportunity Level</th>
                                <th className="p-4">Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {trends.map(trend => (
                                <tr key={trend.id} className="border-t border-slate-700 hover:bg-slate-700/50">
                                    <td className="p-4 font-semibold text-white">{trend.sector}</td>
                                    <td className="p-4">
                                        <span className={`text-xs px-2 py-1 rounded-full ${trend.trend === 'Rising' ? 'bg-green-900/30 text-green-400' : trend.trend === 'Stable' ? 'bg-blue-900/30 text-blue-400' : 'bg-red-900/30 text-red-400'}`}>
                                            {trend.trend}
                                        </span>
                                    </td>
                                    <td className="p-4 text-green-400">{trend.growth}</td>
                                    <td className="p-4">
                                        <span className={`text-xs px-2 py-1 rounded-full ${trend.opportunity === 'High' ? 'bg-green-900/30 text-green-400' : trend.opportunity === 'Moderate' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-red-900/30 text-red-400'}`}>
                                            {trend.opportunity}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-gray-400">{trend.notes}</td>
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
            <h2 className="text-3xl font-bold text-white mb-6">Investment Analytics</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Return on Investment</h3>
                    {loading ? (
                        <div className="h-64 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col justify-center">
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">EcoTech Solutions</span>
                                        <span className="text-green-400">18.5% ROI</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">FinTech Platforms</span>
                                        <span className="text-green-400">12.3% ROI</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '72%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">AI Research Labs</span>
                                        <span className="text-green-400">9.7% ROI</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Renewable Energy</span>
                                        <span className="text-red-400">-2.1% ROI</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-red-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Overall Portfolio</span>
                                        <span className="text-green-400">12.4% ROI</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Investment Stage Distribution</h3>
                    {loading ? (
                        <div className="h-64 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                        </div>
                    ) : (
                        <div className="h-64 flex flex-col justify-center">
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Pre-Seed</span>
                                        <span className="text-gray-400">10%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '10%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Seed</span>
                                        <span className="text-gray-400">30%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-teal-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Series A</span>
                                        <span className="text-gray-400">35%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '35%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Series B</span>
                                        <span className="text-gray-400">20%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '20%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-white">Series C+</span>
                                        <span className="text-gray-400">5%</span>
                                    </div>
                                    <div className="bg-gray-700 rounded-full h-2">
                                        <div className="bg-orange-600 h-2 rounded-full" style={{ width: '5%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Risk Assessment</h3>
                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">Moderate</p>
                            <p className="text-gray-400">Overall Portfolio Risk</p>
                            <div className="mt-4 grid grid-cols-3 gap-2">
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-xs text-gray-400">Low Risk</p>
                                    <p className="text-sm font-bold text-white">35%</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-xs text-gray-400">Medium Risk</p>
                                    <p className="text-sm font-bold text-white">45%</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-xs text-gray-400">High Risk</p>
                                    <p className="text-sm font-bold text-white">20%</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Liquidity Analysis</h3>
                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">$450K</p>
                            <p className="text-gray-400">Available Capital</p>
                            <div className="mt-4 grid grid-cols-2 gap-2">
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-xs text-gray-400">Committed</p>
                                    <p className="text-sm font-bold text-white">$380K</p>
                                </div>
                                <div className="bg-slate-700/50 p-2 rounded">
                                    <p className="text-xs text-gray-400">Reserved</p>
                                    <p className="text-sm font-bold text-white">$200K</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                    <h3 className="text-xl font-bold text-white mb-4">Exit Potential</h3>
                    {loading ? (
                        <div className="h-40 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-green-500"></div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <p className="text-4xl font-bold text-white">2</p>
                            <p className="text-gray-400">Potential Exits This Year</p>
                            <div className="mt-4">
                                <p className="text-2xl font-bold text-green-400">$320K</p>
                                <p className="text-xs text-gray-400">Estimated Returns</p>
                                <p className="text-sm text-blue-400 mt-2">+28% over initial investment</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const FinanceInvestorDashboard: React.FC = () => {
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
            case 'investments': return <InvestmentsView />;
            case 'portfolio': return <PortfolioView />;
            case 'market-trends': return <MarketTrendsView />;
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