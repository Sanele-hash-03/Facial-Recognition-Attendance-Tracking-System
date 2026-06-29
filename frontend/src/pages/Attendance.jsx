import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FaceCapture from '../components/FaceCapture';
import axios from 'axios';

const Attendance = () => {
    const [status, setStatus] = useState({ type: '', message: 'Waiting for face...' });
    const [selectedLocation, setSelectedLocation] = useState('Main Lobby');
    const navigate = useNavigate();

    // Determine the API URL based on the environment
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    const speakSuccess = () => {
        window.speechSynthesis.cancel(); // Clear previous speech
        const utterance = new SpeechSynthesisUtterance("Face recognized. Welcome.");
        window.speechSynthesis.speak(utterance);
    };

    const speakError = (msg) => {
        window.speechSynthesis.cancel(); // Clear previous speech
        const utterance = new SpeechSynthesisUtterance(msg);
        window.speechSynthesis.speak(utterance);
    };

    const handleCapture = async (descriptor) => {
        setStatus({ type: 'info', message: 'Verifying Identity...' });

        try {
            // Updated to use the dynamic API_BASE_URL
            const response = await axios.post(`${API_BASE_URL}/attendance/mark`, {
                capturedDescriptor: descriptor,
                location: selectedLocation
            });

            if (response.data.success) {
                speakSuccess();
                // Store session for the user dashboard
                localStorage.setItem('employeeSession', JSON.stringify(response.data.user));
                
                setStatus({ type: 'success', message: '✅ Access Granted!' });

                setTimeout(() => {
                    navigate('/user-dashboard');
                }, 800);
            }
        } catch (err) {
            const errorMsg = err.response?.data?.message || "Recognition failed";
            setStatus({ type: 'error', message: errorMsg });
            speakError("Access denied");
            
            // Reset message after 3 seconds so the next person can try
            setTimeout(() => {
                setStatus({ type: '', message: 'Waiting for face...' });
            }, 3000);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] p-4">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center">
                <h1 className="text-3xl font-black text-slate-800 mb-2 italic">Biometric Check-In</h1>
                <p className="text-slate-400 text-sm mb-6">Position your face within the frame</p>
                
                {/* 📍 STATION SELECTOR */}
                <div className="mb-6 flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <span className="pl-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Station:</span>
                    <select 
                        value={selectedLocation} 
                        onChange={(e) => setSelectedLocation(e.target.value)}
                        className="bg-white border-none rounded-xl px-4 py-1 text-sm font-bold text-blue-600 shadow-sm outline-none cursor-pointer"
                    >
                        <option value="Main Lobby">Main Lobby</option>
                        <option value="Office A">Office A</option>
                        <option value="Warehouse">Warehouse</option>
                        <option value="Breakroom">Breakroom</option>
                    </select>
                </div>
                
                <div className="relative group">
                    <FaceCapture onCapture={handleCapture} />
                    {/* Visual overlay hint */}
                    <div className="absolute inset-0 border-2 border-blue-500/20 rounded-2xl pointer-events-none group-hover:border-blue-500/50 transition-all"></div>
                </div>

                <div className={`mt-6 px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-sm ${
                    status.type === 'error' ? 'bg-red-100 text-red-600 border border-red-200' : 
                    status.type === 'info' ? 'bg-blue-100 text-blue-600 border border-blue-200' : 
                    status.type === 'success' ? 'bg-green-100 text-green-600 border border-green-200' :
                    'bg-slate-100 text-slate-500 border border-slate-200'
                }`}>
                    {status.message}
                </div>
            </div>
        </div>
    );
};

export default Attendance;