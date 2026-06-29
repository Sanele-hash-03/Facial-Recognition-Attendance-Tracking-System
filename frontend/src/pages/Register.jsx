import React, { useState } from 'react';
import axios from 'axios';
import FaceCapture from '../components/FaceCapture';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    email: '',
    password: ''
  });
  const [faceDescriptor, setFaceDescriptor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Determine the API URL based on the environment
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCapture = (descriptor) => {
    setFaceDescriptor(descriptor);
    setMessage('✅ Face data captured! You can now submit the form.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!faceDescriptor) {
      alert("Please capture your face first!");
      return;
    }

    setLoading(true);
    try {
      // Updated to use the dynamic API_BASE_URL
      const res = await axios.post(`${API_BASE_URL}/auth/register`, {
        ...formData,
        faceDescriptor
      });
      
      alert("Registration Successful!");
      window.location.reload(); 
    } catch (err) {
      console.error("Registration Error:", err);
      alert(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-extrabold text-slate-800 mb-8 text-center">New Employee Enrollment</h1>

      <div className="flex flex-col items-center space-y-8">
        
        {/* SECTION 1: Camera */}
        <div className="w-full flex flex-col items-center bg-slate-50 p-6 rounded-2xl border-2 border-dashed border-slate-300">
          <h2 className="text-lg font-semibold text-slate-600 mb-4">Step 1: Facial Enrollment</h2>
          <FaceCapture onCapture={handleCapture} />
          {message && <p className="mt-4 text-green-600 font-medium">{message}</p>}
        </div>

        {/* SECTION 2: Form Fields */}
        <form onSubmit={handleSubmit} className="w-full max-w-xl bg-white p-8 rounded-2xl shadow-lg border border-slate-100">
          <h2 className="text-lg font-semibold text-slate-600 mb-6">Step 2: Personnel Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input 
              name="name" placeholder="Full Name" 
              className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              onChange={handleInputChange} required 
            />
            <input 
              name="employeeId" placeholder="Employee ID (e.g. EMP001)" 
              className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              onChange={handleInputChange} required 
            />
            <input 
              name="email" type="email" placeholder="Email Address" 
              className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none md:col-span-2"
              onChange={handleInputChange} required 
            />
            <input 
              name="password" type="password" placeholder="System Password (Optional)" 
              className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none md:col-span-2"
              onChange={handleInputChange}
            />
          </div>

          <button 
            type="submit" 
            disabled={!faceDescriptor || loading}
            className={`w-full mt-8 py-4 rounded-xl font-bold text-white shadow-lg transition-all
              ${!faceDescriptor ? 'bg-gray-300 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 active:scale-95'}`}
          >
            {loading ? 'Processing...' : 'Complete Registration'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;