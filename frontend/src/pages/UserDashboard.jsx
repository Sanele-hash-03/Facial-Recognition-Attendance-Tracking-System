import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const UserDashboard = () => {
    const [user, setUser] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());
    const [workingHours, setWorkingHours] = useState('0.00');
    const [weeklyData, setWeeklyData] = useState({ labels: [], datasets: [] });
    const navigate = useNavigate();

    // Dynamic API URL for environment switching
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        const session = JSON.parse(localStorage.getItem('employeeSession'));
        if (session) {
            setUser(session);
            fetchDashboardData(session.id || session._id);

            // Celebration effect on load
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#2563eb', '#10b981', '#ffffff']
            });

            // Auto-logout after 20 seconds of inactivity/viewing
            const redirectTimer = setTimeout(() => handleLogout(), 20000); 
            const clockTimer = setInterval(() => setCurrentTime(new Date()), 1000);

            return () => {
                clearTimeout(redirectTimer);
                clearInterval(clockTimer);
            };
        } else {
            navigate('/');
        }
    }, [navigate]);

    const fetchDashboardData = async (userId) => {
        try {
            // 1. Fetch Today's Stats using dynamic URL
            const statsRes = await axios.get(`${API_BASE_URL}/attendance/stats/${userId}`);
            setWorkingHours(statsRes.data.workingHours);

            // 2. Fetch Weekly Chart Data using dynamic URL
            const weeklyRes = await axios.get(`${API_BASE_URL}/attendance/weekly-stats/${userId}`);
            setWeeklyData({
                labels: weeklyRes.data.map(d => d.day),
                datasets: [{
                    label: 'Hours Worked',
                    data: weeklyRes.data.map(d => d.hours),
                    backgroundColor: 'rgba(37, 99, 235, 0.7)',
                    borderColor: 'rgb(37, 99, 235)',
                    borderWidth: 1,
                    borderRadius: 8,
                }]
            });
        } catch (err) {
            console.error("Dashboard fetch error", err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('employeeSession');
        navigate('/');
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 animate-in fade-in duration-700">
            <div className="max-w-5xl mx-auto space-y-6">
                
                {/* Header Card */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                            {user.name?.charAt(0)}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">Hello, {user.name}</h1>
                            <p className="text-slate-500 text-sm">
                                ID: {user.employeeId} • <span className="text-green-600 font-bold">{user.status || 'Active'}</span>
                            </p>
                        </div>
                    </div>
                    <div className="text-center md:text-right">
                        <p className="text-3xl font-mono font-black text-slate-700">{currentTime.toLocaleTimeString()}</p>
                        <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Today's Summary</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Weekly Chart */}
                    <div className="md:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 h-80">
                        <h3 className="font-bold text-slate-800 mb-4">Weekly Attendance (Last 7 Days)</h3>
                        <div className="h-56">
                            {weeklyData.labels.length > 0 ? (
                                <Bar 
                                    data={weeklyData} 
                                    options={{ 
                                        maintainAspectRatio: false,
                                        plugins: { legend: { display: false } },
                                        scales: { 
                                            y: { 
                                                beginAtZero: true, 
                                                ticks: { callback: (v) => v + 'h' } 
                                            } 
                                        }
                                    }} 
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full">
                                    <p className="text-slate-400 animate-pulse">Fetching your activity...</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Today's Hours Card */}
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-slate-800 mb-4">Current Session</h3>
                            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-center">
                                <p className="text-blue-400 text-xs font-bold uppercase">Time Worked Today</p>
                                <p className="text-4xl font-black text-blue-700">{workingHours}h</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleLogout}
                            className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all active:scale-95 shadow-md mt-4"
                        >
                            Done / Exit
                        </button>
                    </div>
                </div>

                {/* Bottom Banner */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 text-white flex items-center justify-between shadow-lg">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-white/20 rounded-2xl">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <p className="font-medium text-sm md:text-base">Your biometric data is encrypted and secure.</p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default UserDashboard;