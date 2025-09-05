import React, { useState } from 'react';
import { Eye, EyeOff, Shield, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SuperAdminLoginPage: React.FC = () => {
    // Use provided SuperAdmin credentials as defaults (user can change)
    const [email, setEmail] = useState('superadmin@metavertex.com');
    const [password, setPassword] = useState('SuperAdmin123!');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            let data: any = {};
            try {
                data = await response.json();
            } catch {}

            if (!response.ok) {
                throw new Error(data?.message || 'Authentication failed');
            }

            // Backend returns flat shape { token, name, userType, uniqueId }
            localStorage.setItem('userInfo', JSON.stringify(data));

            if (data.userType === 'SuperAdmin') {
                navigate('/superadmin-dashboard');
            } else {
                setError('Access denied. Only Super Admins can log in here.');
            }
        } catch (err: any) {
            setError(err?.message || 'An error occurred during login.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-[#1a1a2e]">
            <form className="bg-[#161625] text-white p-8 rounded-2xl shadow-lg w-full max-w-sm border border-red-500/30" onSubmit={handleLogin}>
                <div className="text-center mb-6">
                    <div className="inline-block p-3 bg-red-500/10 rounded-full">
                        <Shield size={40} className="text-red-500" />
                    </div>
                    <h1 className="text-3xl font-bold mt-4">Super Admin Access</h1>
                    <p className="text-red-400 text-sm mt-1">Restricted access for system administrators only.</p>
                </div>
                
                {error && <p className="text-red-400 text-center mb-4 bg-red-500/10 p-3 rounded-lg">{error}</p>}
                
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2" htmlFor="email">Super Admin Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 bg-[#0f0f1a] border border-gray-700 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2" htmlFor="password">Super Admin Password</label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full p-3 bg-[#0f0f1a] border border-gray-700 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>
                </div>
                
                <button
                    type="submit"
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-bold p-3 rounded-lg mt-8 transition-transform transform hover:scale-105 disabled:opacity-60"
                    disabled={loading}
                >
                    {loading ? 'Signing In...' : 'Sign In'}
                </button>

                <p className="text-center text-sm text-gray-500 mt-6">
                    For regular users, please <a href="/auth" className="text-red-400 hover:underline">Sign In Here</a>.
                </p>

                {/* Social Platform Links */}
                <div className="mt-6 pt-4 border-t border-gray-600">
                    <p className="text-center text-sm text-gray-400 mb-3">Connect with us on social platforms</p>
                    <div className="flex justify-center space-x-4">
                        <a href="#" className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-all duration-300 hover:scale-110">
                            <Facebook size={16} />
                        </a>
                        <a href="#" className="w-8 h-8 bg-blue-400 rounded-full flex items-center justify-center hover:bg-blue-500 transition-all duration-300 hover:scale-110">
                            <Twitter size={16} />
                        </a>
                        <a href="#" className="w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700 transition-all duration-300 hover:scale-110">
                            <Instagram size={16} />
                        </a>
                        <a href="#" className="w-8 h-8 bg-blue-700 rounded-full flex items-center justify-center hover:bg-blue-800 transition-all duration-300 hover:scale-110">
                            <Linkedin size={16} />
                        </a>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default SuperAdminLoginPage;
