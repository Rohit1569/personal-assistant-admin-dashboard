import React, { useState } from 'react';
import axios from 'axios';

const Login = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            console.log('Attempting login for:', email);
            const res = await axios.post('http://localhost:5002/api/auth/login', { 
                email, 
                password,
                deviceId: 'ADMIN_WEB_PANEL' 
            });
            
            console.log('Login response:', res.data);
            
            // Check the exact structure of your response (it has status: 'SUCCESS')
            if (res.data.status !== 'SUCCESS') {
                setError(res.data.message || 'Login failed');
                return;
            }

            const user = res.data.user;
            
            // Note: If you haven't set role = 'admin' in DB yet, this will block you.
            // Check your authService.js login method - it must return the full user object including role.
            if (user.role && user.role !== 'admin') {
                setError('Access denied. You are not an admin.');
                return;
            }

            localStorage.setItem('adminToken', res.data.token);
            onLogin();
        } catch (err) {
            console.error('Login error detail:', err.response?.data || err.message);
            setError(err.response?.data?.message || 'Invalid credentials');
        }
    };

    return (
        <div className="flex items-center justify-center h-screen bg-gray-900 px-4">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="bg-blue-600 w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg transform -rotate-6">
                        <span className="text-white text-3xl font-black">K</span>
                    </div>
                    <h2 className="text-3xl font-black text-gray-800 uppercase tracking-tighter italic">Kiwi Admin</h2>
                    <p className="text-gray-500 text-sm font-medium mt-1 uppercase tracking-widest">Management Console</p>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 mb-6 text-sm rounded animate-pulse">
                        <span className="font-bold">Error:</span> {error}
                    </div>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 ml-1">Email Address</label>
                        <input 
                            type="email" 
                            className="w-full border-2 border-gray-100 p-3 rounded-xl focus:border-blue-500 focus:ring-0 outline-none transition-all" 
                            placeholder="admin@kiwi.ai"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 ml-1">Password</label>
                        <input 
                            type="password" 
                            className="w-full border-2 border-gray-100 p-3 rounded-xl focus:border-blue-500 focus:ring-0 outline-none transition-all" 
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <button 
                    type="submit" 
                    className="w-full bg-gray-900 text-white font-black py-4 rounded-xl mt-8 hover:bg-blue-600 transition-all shadow-lg active:scale-95 uppercase tracking-widest text-sm"
                >
                    ENTER DASHBOARD
                </button>

                <p className="text-center text-gray-400 text-[10px] mt-8 uppercase tracking-widest">
                    Secured by Kiwi AI Authentication Systems
                </p>
            </form>
        </div>
    );
};

export default Login;
