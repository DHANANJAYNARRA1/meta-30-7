
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, MessageSquare, BarChart2, Settings, LogOut, PlusCircle, ArrowRight } from 'lucide-react';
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
        { id: 'products', name: 'My Products', icon: <Briefcase size={18} /> },
        { id: 'queries', name: 'Investor Queries', icon: <MessageSquare size={18} /> },
        { id: 'analytics', name: 'Analytics', icon: <BarChart2 size={18} /> },
    ];

    return (
        <div className="w-64 bg-[#111827] text-gray-300 flex flex-col min-h-screen flex-shrink-0">
            <div className="p-5 text-center border-b border-gray-700">
                <div className="w-16 h-16 rounded-full bg-indigo-600 mx-auto flex items-center justify-center text-3xl font-bold mb-2 shadow-lg">
                   {userInfo.name ? userInfo.name.charAt(0).toUpperCase() : 'F'}
                </div>
                <h2 className="text-lg font-semibold text-white truncate">{userInfo.name}</h2>
                <p className="text-xs text-gray-400">Founder</p>
            </div>
            <nav className="flex-grow p-3 space-y-1">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveView(item.id)}
                        className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === item.id ? 'bg-indigo-600 text-white shadow-inner' : 'hover:bg-gray-700'}`}
                    >
                       <span className="mr-3">{item.icon}</span> {item.name}
                    </button>
                ))}
            </nav>
            <div className="p-3 border-t border-gray-700">
                <button onClick={() => setActiveView('settings')} className={`w-full flex items-center px-3 py-2.5 text-left text-sm font-medium rounded-lg transition-colors ${activeView === 'settings' ? 'bg-indigo-600 text-white' : 'hover:bg-gray-700'}`}>
                    <Settings size={18} className="mr-3" /> Settings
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
        { title: "Products Listed", value: "3", change: "+1 this month" },
        { title: "Investor Views", value: "1,204", change: "+15%" },
        { title: "Messages Received", value: "28", change: "+5 new" },
        { title: "Profile Completion", value: "85%", change: "Good" },
    ];
    return (
    <>
        <h2 className="text-3xl font-bold text-white mb-2">Welcome Back!</h2>
        <p className="text-gray-400 mb-8">Here's a snapshot of your startup's progress.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map(stat => (
                <div key={stat.title} className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                    <p className="text-sm text-gray-400">{stat.title}</p>
                    <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                    <p className="text-xs text-green-400 mt-2">{stat.change}</p>
                </div>
            ))}
        </div>
         <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 text-center">
            <h3 className="text-xl font-bold text-white">Complete Your Company Profile</h3>
            <p className="text-gray-400 mt-2 mb-4">A complete profile attracts 70% more investor interest. Let's get it to 100%!</p>
            <button className="bg-indigo-600 text-white font-semibold px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 mx-auto">
                Update Profile <ArrowRight size={16} />
            </button>
        </div>
    </>
    );
};

const ProductsView: React.FC = () => (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-white">My Products</h2>
            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                <PlusCircle size={16} /> Add New Product
            </button>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex items-center justify-center h-80">
            <div className="text-center text-gray-400">
                <p>You haven't added any products yet.</p>
                <p className="text-sm">Click 'Add New Product' to get started.</p>
            </div>
        </div>
    </div>
);

export const FounderDashboard: React.FC = () => {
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
            case 'products': return <ProductsView />;
            case 'queries': return <div className="text-white">Investor Queries Coming Soon</div>;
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
