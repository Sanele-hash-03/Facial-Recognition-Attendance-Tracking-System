import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Papa from 'papaparse';
import { Link } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const [logs, setLogs] = useState([]);
  const [chartData, setChartData] = useState({ labels: [], datasets: [] });
  const [zones, setZones] = useState({ "Main Lobby": 0, "Office A": 0, "Warehouse": 0, "Breakroom": 0 });

  // Dynamic API URL for environment switching
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      // Updated to use the dynamic API_BASE_URL
      const res = await axios.get(`${API_BASE_URL}/attendance/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(res.data);
      prepareChartData(res.data);
      updateMapZones(res.data);
    } catch (err) {
      console.error("Fetch error", err);
      // Optional: Redirect to login if token is expired/invalid
      if (err.response?.status === 401) {
          localStorage.removeItem('adminToken');
          window.location.href = '/login';
      }
    }
  };

  const updateMapZones = (data) => {
    const counts = { "Main Lobby": 0, "Office A": 0, "Warehouse": 0, "Breakroom": 0 };
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    data.forEach(log => {
      if (log.status === 'Clocked In' && new Date(log.createdAt) > oneHourAgo) {
        if (counts[log.location] !== undefined) counts[log.location]++;
      }
    });
    setZones(counts);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const prepareChartData = (data) => {
    const counts = {};
    data.forEach(log => {
      if (log.status === 'Clocked In') {
        counts[log.date] = (counts[log.date] || 0) + 1;
      }
    });
    const sortedDates = Object.keys(counts).sort().slice(-7);
    setChartData({
      labels: sortedDates,
      datasets: [{
        label: 'Daily Clock-ins',
        data: sortedDates.map(date => counts[date]),
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 1,
        borderRadius: 8
      }],
    });
  };

  const downloadCSV = () => {
    const csvData = logs.map(log => ({
      Employee: log.userId?.name || log.name,
      ID: log.userId?.employeeId || log.employeeId,
      Date: log.date,
      Status: log.status,
      Late: log.isLate ? 'YES' : 'NO',
      Location: log.location,
      Timestamp: new Date(log.createdAt).toLocaleString(),
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `attendance_report_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-800 italic uppercase">Admin Live Facility</h2>
          <div className="flex gap-6 mt-4">
            <span className="text-blue-600 font-bold border-b-2 border-blue-600 pb-1 cursor-default text-sm">
              Live Overview
            </span>
            <Link 
              to="/admin/users" 
              className="text-slate-400 hover:text-slate-600 font-bold text-sm transition-all pb-1 border-b-2 border-transparent hover:border-slate-300"
            >
              Staff Management
            </Link>
          </div>
        </div>
        <button 
          onClick={downloadCSV} 
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-full font-bold shadow-lg transition-all"
        >
          Export CSV Report
        </button>
      </div>

      {/* ZONE GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 h-40 mb-10">
        {Object.entries(zones).map(([name, count]) => (
          <div key={name} className={`rounded-3xl border-2 flex flex-col items-center justify-center transition-all duration-500 ${count > 0 ? 'bg-blue-600 border-blue-400 text-white shadow-xl scale-[1.02]' : 'bg-white border-slate-100 text-slate-400'}`}>
            <span className="text-[10px] uppercase font-bold tracking-widest">{name}</span>
            <span className="text-4xl font-black">{count}</span>
            <span className="text-[10px] opacity-60">ACTIVE NOW</span>
          </div>
        ))}
      </div>

      {/* CHARTS AND FEED */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm h-80 border border-slate-100">
          <h3 className="text-sm font-bold mb-4 text-slate-500 uppercase">Attendance Trends (7 Days)</h3>
          <Bar data={chartData} options={{ maintainAspectRatio: false }} />
        </div>
        
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 overflow-y-auto h-80">
          <h3 className="text-sm font-bold mb-4 text-slate-500 uppercase tracking-tight">Real-Time Terminal Feed</h3>
          <div className="space-y-3">
            {logs.slice(0, 8).map(log => (
              <div key={log._id} className="text-xs p-3 bg-slate-50 rounded-xl flex justify-between items-center border border-slate-100">
                <div>
                  <p className="font-bold text-slate-700">{log.name}</p>
                  <p className="text-slate-400 text-[10px]">{new Date(log.createdAt).toLocaleTimeString()}</p>
                </div>
                <span className="text-blue-600 font-black text-[10px] uppercase bg-blue-50 px-2 py-1 rounded-lg">
                  {log.location}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
        <table className="min-w-full">
          <thead className="bg-slate-900 text-white text-[11px] uppercase tracking-widest">
            <tr>
              <th className="p-5 text-left">Employee</th>
              <th className="p-5 text-left">ID Number</th>
              <th className="p-5 text-left">Status & Punctuality</th>
              <th className="p-5 text-left">Time & Station</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logs.map((log) => (
              <tr key={log._id} className="hover:bg-blue-50/30 transition-colors">
                <td className="p-5 font-bold text-slate-700">{log.userId?.name || log.name}</td>
                <td className="p-5 text-slate-500 font-mono text-xs">{log.userId?.employeeId || log.employeeId}</td>
                <td className="p-5">
                  <div className="flex flex-col">
                    <span className={`px-3 py-1 rounded-md text-[10px] font-black uppercase w-fit ${
                      log.status === 'Clocked In' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {log.status}
                    </span>
                    {log.isLate && log.status === 'Clocked In' && (
                      <span className="mt-1 text-[10px] font-black text-red-500 animate-pulse flex items-center gap-1">
                        ⚠️ LATE ARRIVAL
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-5 text-slate-500 text-sm">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700">{new Date(log.createdAt).toLocaleTimeString()}</span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">{log.location}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;