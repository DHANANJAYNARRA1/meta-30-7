
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, BarChart2, Settings, LogOut, Search, Filter, Star, DollarSign } from 'lucide-react';
import { DashboardSettingsView } from './DashboardSettingsView';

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
        { id: 'dealFlow', name: 'Deal Flow', icon: <Search size={18} /> },
        { id: 'portfolio', name: 'My Portfolio', icon: <Briefcase size={18} /> },
        { id: 'analytics', name: 'Analytics', icon: <BarChart2 size={18} /> },
    ];
    
    return (
        <div className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
            <div className="p-5 text-center border-b border-gray-700">
                 <div className="w-16 h-16 rounded-full bg-green-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg">
                   {userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'I'}
                </div>
                <h2 className="text-lg font-semibold text-white truncate">{userInfo.name}</h2>
                <p className="text-xs text-gray-400">Investor</p>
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
     const stats = [
        { title: "Portfolio Value", value: "$1.2M", change: "+5.2% All Time" },
        { title: "Active Deals", value: "8", change: "2 new this week" },
        { title: "Companies Watched", value: "45", change: "+3 recently" },
        { title: "ROI (YTD)", value: "12.8%", change: "Above Target" },
    ];
    return (
    <>
        <h2 className="text-3xl font-bold text-white mb-2">Investor Dashboard</h2>
        <p className="text-gray-400 mb-8">An overview of your investment activities.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map(stat => (
                <div key={stat.title} className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <p className="text-sm text-gray-400">{stat.title}</p>
                    <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                    <p className="text-xs text-green-400 mt-2">{stat.change}</p>
                </div>
            ))}
        </div>
         <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <h3 className="text-xl font-bold text-white">Hot Deal of the Week 🔥</h3>
             <p className="text-gray-400 mt-2">Agri-Innovate Inc. is revolutionizing crop yields with AI-driven soil analysis. They are seeking a $500k seed round.</p>
             <button className="bg-green-600 text-white font-semibold px-5 py-2 rounded-lg hover:bg-green-700 transition-colors mt-4">
                View Details
            </button>
        </div>
    </>
    );
};

const DealFlowView: React.FC = () => {
    const deals = [
        { name: 'HealthBot AI', sector: 'HealthTech', stage: 'Seed', ask: '$750k' },
        { name: 'FinSecure', sector: 'FinTech', stage: 'Series A', ask: '$2.5M' },
        { name: 'GreenLeaf Hydro', sector: 'AgriTech', stage: 'Pre-Seed', ask: '$250k' },
        { name: 'EduVerse', sector: 'EduTech', stage: 'Seed', ask: '$1M' },
    ];
    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                 <h2 className="text-3xl font-bold text-white">Deal Flow</h2>
                 <div className="flex items-center gap-2">
                     <div className="relative"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><input type="text" placeholder="Search startups..." className="bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-white w-64"/></div>
                     <button className="flex items-center gap-2 p-2.5 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 text-gray-300"><Filter size={16}/> Filter</button>
                 </div>
            </div>
             <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <table className="w-full text-left text-gray-300">
                    <thead className="bg-slate-900/50 text-sm uppercase">
                        <tr>
                            <th className="p-4">Company</th><th className="p-4">Sector</th><th className="p-4">Stage</th><th className="p-4">Asking</th><th className="p-4"></th>
                        </tr>
                    </thead>
                    <tbody>
                    {deals.map(deal => (
                        <tr key={deal.name} className="border-t border-slate-700 hover:bg-slate-700/50">
                            <td className="p-4 font-semibold text-white">{deal.name}</td>
                            <td className="p-4"><span className="text-xs bg-gray-600 px-2 py-1 rounded-full">{deal.sector}</span></td>
                            <td className="p-4">{deal.stage}</td>
                            <td className="p-4 font-mono">{deal.ask}</td>
                            <td className="p-4 text-right"><button className="text-green-400 font-semibold text-sm">View</button></td>
                        </tr>
                    ))}
                    </tbody>
                </table>
             </div>
        </div>
    );
};


export const InvestorDashboard: React.FC = () => {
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
            case 'dealFlow': return <DealFlowView />;
            case 'portfolio': return <div className="text-white">My Portfolio Coming Soon</div>;
            case 'analytics': return <div className="text-white">Analytics Coming Soon</div>;
            case 'dashboard':
            default:
                return <MainDashboardView />;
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
