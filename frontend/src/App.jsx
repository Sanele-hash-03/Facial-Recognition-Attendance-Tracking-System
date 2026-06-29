import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import Attendance from './pages/Attendance';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import UserDashboard from './pages/UserDashboard';
import ProtectedRoute from './components/ProtectedRoute'; 
import UserManagement from './pages/UserManagement';

const Navbar = ({ isAdmin, setIsAdmin }) => {
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(false);
  
  // Dynamic API URL from environment variables
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  
  const employeeSession = JSON.parse(localStorage.getItem('employeeSession'));

  useEffect(() => {
    const checkHealth = async () => {
      try {
        // Normalizes the URL to prevent double slashes (e.g., .../api//health)
        const cleanBaseUrl = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
        
        const res = await fetch(`${cleanBaseUrl}/health`, {
          method: 'GET',
          headers: { 'Accept': 'application/json' }
        });
        
        setIsOnline(res.ok);
      } catch (err) {
        console.error("Health check failed:", err);
        setIsOnline(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 15000); 
    return () => clearInterval(interval);
  }, [API_BASE_URL]);

  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAdmin(false);
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 text-white shadow-xl p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Link to="/" className="text-xl font-extrabold tracking-tighter text-blue-400">
            FACE<span className="text-white">TRACK</span>
          </Link>
          <div className="hidden md:flex items-center bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
            <span className={`h-2 w-2 rounded-full mr-2 ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">
              {isOnline ? 'System Live' : 'Server Offline'}
            </span>
          </div>
        </div>
        
        <div className="space-x-8 flex items-center font-medium">
          {/* Public Link */}
          {!isAdmin && <Link to="/" className="hover:text-blue-400 transition-colors">Clock-In</Link>}
          
          {/* Session link for face-authenticated users */}
          {employeeSession && !isAdmin && (
            <Link to="/user-dashboard" className="text-green-400 hover:underline">My Session</Link>
          )}

          {isAdmin ? (
            <>
              <Link to="/register" className="hover:text-blue-400 transition-colors font-bold text-sm">Enrollment</Link>
              <Link to="/admin" className="hover:text-blue-400 transition-colors font-bold text-sm">Attendance</Link>
              <Link to="/admin/users" className="hover:text-blue-400 transition-colors font-bold text-sm">Staff</Link>
              <button 
                onClick={handleAdminLogout} 
                className="bg-red-600 hover:bg-red-700 px-4 py-1.5 rounded-lg text-sm transition-all shadow-md"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="text-slate-400 hover:text-white text-sm transition-colors">
              Admin Access
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

function App() {
  const [isAdmin, setIsAdmin] = useState(false);

  // Check for admin token on initial load
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    setIsAdmin(!!token);
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100 flex flex-col">
        <Navbar isAdmin={isAdmin} setIsAdmin={setIsAdmin} />
        
        <main className="container mx-auto px-4 py-10 flex-grow">
          <div className="bg-white shadow-2xl rounded-2xl overflow-hidden min-h-[75vh]">
            <Routes>
              {/* Public Entry Point */}
              <Route path="/" element={<Attendance />} />
              
              {/* Login Page */}
              <Route path="/login" element={<Login setIsAdmin={setIsAdmin} />} />

              {/* Admin Protected Routes */}
              <Route path="/register" element={isAdmin ? <Register /> : <Navigate to="/login" />} />
              <Route path="/admin" element={isAdmin ? <AdminDashboard /> : <Navigate to="/login" />} />
              <Route path="/admin/users" element={isAdmin ? <UserManagement /> : <Navigate to="/login" />} />

              {/* Face-Authenticated User Route */}
              <Route 
                path="/user-dashboard" 
                element={
                  <ProtectedRoute>
                    <UserDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Default Redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>

        <footer className="text-center py-6 text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} Facial Recognition Attendance System | Secure Workplace Solutions
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;