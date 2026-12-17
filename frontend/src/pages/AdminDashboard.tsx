import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API, { clearSession, getErrorMessage } from '../services/api.ts';
import { formatCurrency } from '../utils/format.ts';

interface DashboardStats {
    totalUsers: number;
    totalRides: number;
    activeRides: number;
    totalRevenue: number;
}

interface User {
    id: number;
    email: string;
    name: string;
    role: 'user' | 'admin';
}

const AdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [activeTab, setActiveTab] = useState<'dashboard' | 'users'>('dashboard');
    const [currentUserId] = useState<number>(() => JSON.parse(localStorage.getItem('user') || '{}').id);

    useEffect(() => {
        const load = async () => {
            try {
                if (activeTab === 'dashboard') {
                    setStats((await API.get('/admindashboard')).data);
                } else {
                    setUsers((await API.get('/admindashboard/users')).data);
                }
                setError('');
            } catch (err) {
                if (axios.isAxiosError(err) && err.response?.status === 403) {
                    navigate('/');
                    return;
                }
                setError(getErrorMessage(err, 'An error occurred'));
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [activeTab, navigate]);

    const openTab = (tab: typeof activeTab) => {
        if (tab === activeTab) return;
        setLoading(true);
        setActiveTab(tab);
    };

    const updateUserRole = async (userId: number, newRole: User['role']) => {
        try {
            await API.put(`/admindashboard/users/${userId}/role`, { role: newRole });
            setUsers(prev => prev.map(user =>
                user.id === userId ? { ...user, role: newRole } : user
            ));
        } catch (err) {
            alert(getErrorMessage(err, 'Failed to update role'));
        }
    };

    const deleteUser = async (userId: number, userEmail: string) => {
        if (!window.confirm(`Are you sure you want to delete user: ${userEmail}? This action cannot be undone.`)) {
            return;
        }
        try {
            await API.delete(`/admindashboard/users/${userId}`);
            setUsers(prev => prev.filter(user => user.id !== userId));
        } catch (err) {
            alert(getErrorMessage(err, 'Failed to delete user'));
        }
    };

    const handleLogout = () => {
        clearSession();
        navigate('/login');
    };

    if (loading && activeTab === 'dashboard') {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-lg">Loading dashboard...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded">
                    <strong>Error:</strong> {error}
                    <button
                        onClick={() => navigate('/')}
                        className="mt-4 block bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                    >
                        Go to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <header className="text-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-4">
                        <div className="flex items-center space-x-4">
                            <h1 className="text-2xl font-bold">UrbanMove Admin Dashboard</h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={handleLogout}
                                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                <div className="mb-8">
                    <nav className="-mb-px flex space-x-8">
                        <button
                            onClick={() => openTab('dashboard')}
                            className={`rounded-none bg-transparent py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === 'dashboard'
                                    ? 'border-blue-500 text-blue-400'
                                    : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
                            }`}
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={() => openTab('users')}
                            className={`rounded-none bg-transparent py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === 'users'
                                    ? 'border-blue-500 text-blue-400'
                                    : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
                            }`}
                        >
                            User Management
                        </button>
                    </nav>
                </div>

                {activeTab === 'dashboard' ? (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            <div className="bg-black overflow-hidden shadow rounded-lg">
                                <div className="p-5">
                                    <div className="flex items-center">
                                        <div className="ml-5">
                                            <div className="text-sm font-medium text-white">Total Users</div>
                                            <div className="text-2xl font-semibold text-white">
                                                {stats?.totalUsers || 0}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-black overflow-hidden shadow rounded-lg">
                                <div className="p-5">
                                    <div className="flex items-center">
                                        <div className="ml-5">
                                            <div className="text-sm font-medium text-white">Total Rides</div>
                                            <div className="text-2xl font-semibold text-white">
                                                {stats?.totalRides || 0}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-black overflow-hidden shadow rounded-lg">
                                <div className="p-5">
                                    <div className="flex items-center">

                                        <div className="ml-5">
                                            <div className="text-sm font-medium text-white">Active Rides</div>
                                            <div className="text-2xl font-semibold text-white">
                                                {stats?.activeRides || 0}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-black overflow-hidden shadow rounded-lg">
                                <div className="p-5">
                                    <div className="flex items-center">

                                        <div className="ml-5">
                                            <div className="text-sm font-medium text-white">Total Revenue</div>
                                            <div className="text-2xl font-semibold text-white">
                                                {stats ? formatCurrency(stats.totalRevenue) : '–'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>


                        <div className="bg-black shadow rounded-lg p-6 mb-8">
                            <h2 className="text-md font-semibold text-white mb-4">Quick Actions</h2>
                            <div className="flex flex-wrap gap-4">
                                <button
                                    onClick={() => navigate('/adminrides')}
                                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg"
                                >
                                    View All Rides
                                </button>

                            </div>
                        </div>

                    </>
                ) : (

                    <div className="bg-black shadow rounded-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <div className="flex justify-between items-center">
                                <h2 className="text-lg font-semibold text-white">User Management</h2>
                                <div className="text-sm text-white">
                                    Total: {users.length} users
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div className="p-6 text-center">Loading users...</div>
                        ) : users.length === 0 ? (
                            <div className="p-6 text-center text-white  ">No users found</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-black">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                            ID
                                        </th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-white uppercase tracking-wider">
                                            Name
                                        </th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-white uppercase tracking-wider">
                                            Email
                                        </th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-white uppercase tracking-wider">
                                            Role
                                        </th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-white uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                    </thead>
                                    <tbody className="bg-black divide-y divide-gray-200">
                                    {users.map((user) => (
                                        <tr key={user.id} className="hover:bg-gray-950">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                                                {user.id}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-white">
                                                    {user.name || 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-white">
                                                {user.email}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <select
                                                    value={user.role}
                                                    aria-label={`Role of ${user.email}`}
                                                    disabled={user.id === currentUserId}
                                                    onChange={(e) => updateUserRole(user.id, e.target.value as 'user' | 'admin')}
                                                    className="text-sm border border-gray-300 rounded px-2 py-1 bg-black"
                                                >
                                                    <option value="user">User</option>
                                                    <option value="admin">Admin</option>
                                                </select>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => deleteUser(user.id, user.email)}
                                                    disabled={user.id === currentUserId}
                                                    className="text-red-400 hover:text-red-300 disabled:opacity-40">
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}


                        <div className="px-6 py-4 border-t border-gray-200 bg-black">
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <div className="text-sm text-white">Total Users</div>
                                    <div className="text-xl font-semibold">{users.length}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-white">Admins</div>
                                    <div className="text-xl font-semibold text-green-600">
                                        {users.filter(u => u.role === 'admin').length}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-sm text-white">Regular Users</div>
                                    <div className="text-xl font-semibold text-blue-600">
                                        {users.filter(u => u.role === 'user').length}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;