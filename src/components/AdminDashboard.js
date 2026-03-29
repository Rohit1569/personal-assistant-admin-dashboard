import React, { useEffect, useState, useCallback } from 'react';
import { fetchStats, fetchUsers, toggleAccess, updateSubscription } from '../api/adminApi';

const AdminDashboard = () => {
    const [stats, setStats] = useState({});
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [filterPlan, setFilterPlan] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [loading, setLoading] = useState(true);

    const loadData = useCallback(async () => {
        try {
            const statsRes = await fetchStats();
            setStats(statsRes.data);
            const usersRes = await fetchUsers({ search, planType: filterPlan, status: filterStatus });
            setUsers(usersRes.data.users);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        }
    }, [search, filterPlan, filterStatus]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleToggleAccess = async (id, currentStatus) => {
        await toggleAccess(id, !currentStatus);
        loadData();
    };

    const handleToggleSubscriptionStatus = async (user) => {
        const newStatus = user.Subscription?.status === 'active' ? 'expired' : 'active';
        await updateSubscription(user.id, { status: newStatus });
        loadData();
    };

    const handleExtendSubscription = async (id, days) => {
        const user = users.find(u => u.id === id);
        const currentEndDate = user.Subscription?.end_date ? new Date(user.Subscription.end_date) : new Date();
        const newEndDate = new Date(currentEndDate.getTime() + days * 24 * 60 * 60 * 1000);
        await updateSubscription(id, { end_date: newEndDate, status: 'active' });
        loadData();
    };

    if (loading) return <div className="p-8 text-center font-black animate-pulse text-gray-400 uppercase tracking-widest">Initialising Dashboard...</div>;

    return (
        <div className="p-8 bg-gray-50 min-h-screen font-sans">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter italic">Console</h1>
                    <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Kiwi AI Administration</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={loadData} className="bg-gray-900 text-white px-6 py-2 rounded-full font-bold text-xs hover:bg-blue-600 transition-all uppercase tracking-widest shadow-lg active:scale-95">Refresh Data</button>
                </div>
            </div>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                <StatCard title="Total Users" value={stats.totalUsers} color="from-blue-600 to-blue-800" />
                <StatCard title="Active Subscriptions" value={stats.activeSubscriptions} color="from-green-600 to-green-800" />
                <StatCard title="Expired" value={stats.expiredSubscriptions} color="from-red-600 to-red-800" />
                <StatCard title="On Free Trial" value={stats.freeTrialUsers} color="from-yellow-500 to-yellow-700" />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-8 bg-white p-6 rounded-3xl shadow-xl border border-gray-100">
                <div className="flex-1 min-w-[300px]">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Search Directory</label>
                    <input 
                        type="text" 
                        placeholder="NAME OR EMAIL..." 
                        className="w-full border-2 border-gray-50 p-3 rounded-2xl focus:border-blue-500 outline-none transition-all font-bold text-sm bg-gray-50"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Plan Type</label>
                    <select className="border-2 border-gray-50 p-3 rounded-2xl outline-none font-bold text-sm bg-gray-50" onChange={(e) => setFilterPlan(e.target.value)}>
                        <option value="">ALL PLANS</option>
                        <option value="free">FREE TRIAL</option>
                        <option value="paid">PAID PLAN</option>
                    </select>
                </div>
                <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Account Status</label>
                    <select className="border-2 border-gray-50 p-3 rounded-2xl outline-none font-bold text-sm bg-gray-50" onChange={(e) => setFilterStatus(e.target.value)}>
                        <option value="">ALL STATUS</option>
                        <option value="active">ACTIVE</option>
                        <option value="expired">EXPIRED</option>
                    </select>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-[2rem] shadow-2xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-900 text-white uppercase text-[10px] tracking-widest">
                                <th className="p-6">User Identification</th>
                                <th className="p-6">Subscription Details</th>
                                <th className="p-6">End Date</th>
                                <th className="p-6">App Access</th>
                                <th className="p-6">Admin Controls</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {users.map(user => (
                                <tr key={user.id} className="hover:bg-blue-50/30 transition-colors">
                                    <td className="p-6">
                                        <div className="font-black text-gray-800 uppercase tracking-tight">{user.name}</div>
                                        <div className="text-[11px] font-bold text-gray-400 tracking-wider mt-0.5">{user.email}</div>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex flex-col gap-1.5">
                                            <span className={`w-fit px-3 py-1 rounded-full text-[9px] font-black tracking-widest ${user.Subscription?.plan_type === 'paid' ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                                {user.Subscription?.plan_type?.toUpperCase() || 'NO PLAN'}
                                            </span>
                                            <button 
                                                onClick={() => handleToggleSubscriptionStatus(user)}
                                                className={`w-fit px-3 py-1 rounded-full text-[9px] font-black tracking-widest transition-all hover:scale-105 active:scale-95 ${user.Subscription?.status === 'active' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}
                                            >
                                                {user.Subscription?.status?.toUpperCase() || 'N/A'} (TOGGLE)
                                            </button>
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <div className="text-xs font-black text-gray-700">
                                            {user.Subscription?.end_date ? new Date(user.Subscription.end_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '---'}
                                        </div>
                                    </td>
                                    <td className="p-6">
                                        <button 
                                            onClick={() => handleToggleAccess(user.id, user.is_active)}
                                            className={`text-[10px] px-4 py-2 rounded-xl font-black tracking-widest transition-all shadow-md active:scale-95 ${user.is_active ? 'bg-green-100 text-green-700 border-2 border-green-200' : 'bg-red-600 text-white shadow-red-200'}`}
                                        >
                                            {user.is_active ? 'ENABLED' : 'BLOCKED'}
                                        </button>
                                    </td>
                                    <td className="p-6">
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => handleExtendSubscription(user.id, 30)}
                                                className="text-[10px] bg-white text-blue-600 border-2 border-blue-100 px-4 py-2 rounded-xl font-black tracking-widest hover:bg-blue-600 hover:text-white transition-all active:scale-95 shadow-sm"
                                            >
                                                +30 DAYS
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {users.length === 0 && (
                    <div className="p-20 text-center">
                        <div className="text-gray-300 font-black text-2xl uppercase tracking-tighter">No Units Found</div>
                        <p className="text-gray-400 text-sm mt-2 uppercase tracking-widest font-bold">Try adjusting your filters</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const StatCard = ({ title, value, color }) => (
    <div className={`p-8 rounded-[2rem] shadow-xl text-white bg-gradient-to-br transition-transform hover:scale-105 duration-300 ${color}`}>
        <div className="text-[10px] opacity-70 uppercase font-black tracking-[0.2em]">{title}</div>
        <div className="text-4xl font-black mt-3 tracking-tighter">{value || 0}</div>
    </div>
);

export default AdminDashboard;
