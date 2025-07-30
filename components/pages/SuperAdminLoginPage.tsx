
import React, { useState } from 'react';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';

export const SuperAdminLoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

   const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');

  try {
    const response = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({ message: 'Invalid credentials. Access denied.' }));
      throw new Error(data.message || 'Something went wrong');
    }

    const userInfo = await response.json();

    localStorage.setItem('userInfo', JSON.stringify(userInfo));
    navigate('/superadmin-dashboard');
  } catch (err: unknown) {
  if (err instanceof Error) {
    console.error(err.message); // Now you can access .message safely
  } else {
    console.error('An unknown error occurred.');
  }
}
};
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 bg-gradient-to-br from-gray-900 to-black p-4">
             <div className="max-w-sm w-full bg-gray-800/50 backdrop-blur-sm p-8 rounded-2xl shadow-2xl border border-red-500/30">
                <div className="text-center mb-8">
                    <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4 animate-pulse" />
                    <h1 className="text-3xl font-bold text-white">Super Admin Access</h1>
                    <p className="text-red-400 text-sm mt-1">Restricted access for system administrators only.</p>
                </div>

                {error && <p className="text-center text-red-400 bg-red-900/50 p-3 rounded-lg mb-4 border border-red-500">{error}</p>}
                
                <form className="space-y-6" onSubmit={handleLogin}>
                    <div>
                        <label className="text-sm font-bold text-gray-300 mb-2 block">Super Admin Email</label>
                        <input 
                            type="email" 
                            placeholder="superadmin@metavertex.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-900/70 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all"
                            required
                         />
                    </div>
                     <div>
                        <label className="text-sm font-bold text-gray-300 mb-2 block">Super Admin Password</label>
                        <div className="relative">
                            <input 
                                type={showPassword ? 'text' : 'password'} 
                                placeholder="••••••••••••" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-900/70 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all"
                                required
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white">
                                {showPassword ? <EyeOff /> : <Eye />}
                            </button>
                        </div>
                    </div>
                    <button type="submit" className="w-full py-3 px-4 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-red-500 transform hover:scale-105">
                        Sign in as a Super Admin
                    </button>
                </form>
                <div className="text-center text-sm text-gray-400 mt-6">
                    <p>For regular users, please <NavLink to="/auth" className="font-medium text-red-400 hover:text-red-300">Sign In Here</NavLink>.</p>
                </div>
            </div>
        </div>
    );
};
