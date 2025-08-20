import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Authentication failed');
            }

            const userInfo = await response.json();
            localStorage.setItem('userInfo', JSON.stringify(userInfo));

            if (userInfo.userType === 'SuperAdmin') {
                navigate('/superadmin-dashboard');
            } else {
                setError('Access denied. Only Super Admins can log in here.');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred during login.');
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gradient-to-br from-gray-800 to-black">
            <form className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-full max-w-md" onSubmit={handleLogin}>
                <h2 className="text-2xl font-bold mb-4 text-center">SuperAdmin Login</h2>
                {error && <p className="text-red-500 text-center mb-4">{error}</p>}
                <label className="block mb-2">
                    Email:
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-2 bg-gray-800 border border-gray-700 rounded mt-1"
                        required
                    />
                </label>
                <label className="block mb-2">
                    Password:
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-2 bg-gray-800 border border-gray-700 rounded mt-1"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-2 top-2 text-gray-500"
                        >
                            {showPassword ? <EyeOff /> : <Eye />}
                        </button>
                    </div>
                </label>
                <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded mt-4"
                >
                    Login
                </button>
            </form>
        </div>
    );
};

export default SuperAdminLoginPage;
