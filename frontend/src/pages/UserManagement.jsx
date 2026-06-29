import React, { useEffect, useState } from 'react';
import axios from 'axios';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    // Dynamic API URL for environment switching
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            // Updated to use dynamic URL and added Authorization header
            const res = await axios.get(`${API_BASE_URL}/attendance/users-list`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data);
        } catch (err) { 
            console.error("Error fetching users", err); 
        }
    };

    const handleUpdateShift = async (id, newTime) => {
        try {
            const token = localStorage.getItem('adminToken');
            // Updated to use dynamic URL and added Authorization header
            await axios.put(`${API_BASE_URL}/attendance/user/${id}`, 
                { shiftStart: newTime },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchUsers();
        } catch (err) { 
            console.error("Shift update failed", err);
            alert("Failed to update shift. Please check admin permissions."); 
        }
    };

    useEffect(() => { 
        fetchUsers(); 
    }, []);

    const filteredUsers = users.filter(u => 
        u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.employeeId?.includes(searchTerm)
    );

    return (
        <div className="p-8 bg-slate-50 min-h-screen">
            <div className="max-w-5xl mx-auto">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-black text-slate-800">Staff Management</h2>
                        <p className="text-slate-500">Configure biometric profiles and shift schedules</p>
                    </div>
                    
                    <input 
                        type="text" 
                        placeholder="Search by name or ID..."
                        className="px-4 py-2 rounded-xl border-none shadow-sm focus:ring-2 focus:ring-blue-500 w-64 text-sm"
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-900 text-white text-[10px] uppercase tracking-[0.2em]">
                            <tr>
                                <th className="p-5">Employee Details</th>
                                <th className="p-5">Shift Start (24h)</th>
                                <th className="p-5 text-right">Biometric Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map(user => (
                                    <tr key={user._id} className="hover:bg-blue-50/30 transition-colors">
                                        <td className="p-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                                    {user.name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-700">{user.name}</p>
                                                    <p className="text-xs text-slate-400 font-mono">{user.employeeId}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex items-center gap-2">
                                                <input 
                                                    type="time" 
                                                    defaultValue={user.shiftStart || "09:00"}
                                                    onBlur={(e) => handleUpdateShift(user._id, e.target.value)}
                                                    className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1 text-sm font-bold text-blue-600 focus:outline-none focus:border-blue-500"
                                                />
                                                <span className="text-[10px] text-slate-400 font-bold italic">Auto-saves on blur</span>
                                            </div>
                                        </td>
                                        <td className="p-5 text-right">
                                            <span className="px-3 py-1 rounded-full bg-green-100 text-green-600 text-[10px] font-black uppercase tracking-tighter">
                                                Face Registered
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="p-10 text-center text-slate-400">
                                        No employees found matching your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;