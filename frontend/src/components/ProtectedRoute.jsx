import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
    // Check if the employee successfully scanned their face
    const session = localStorage.getItem('employeeSession');

    if (!session) {
        // If no session exists, send them back to the Clock-In (home) page
        return <Navigate to="/" replace />;
    }

    // If session exists, render the Dashboard
    return children;
};

export default ProtectedRoute;