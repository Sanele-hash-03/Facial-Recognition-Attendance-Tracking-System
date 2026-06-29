# FaceLog Pro: Biometric Attendance System

A modern, full-stack attendance tracking solution leveraging **Facial Recognition** to automate workplace clock-in/out processes.

## 🚀 Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS, Face-api.js
- **Backend:** Node.js, Express.js, JWT (JSON Web Tokens)
- **Database:** MongoDB (NoSQL)
- **AI/ML:** Pre-trained SSD Mobilenet V1 models for facial landmarks and descriptors.

## 🛠️ Features

- **Biometric Enrollment:** Capture 128-point facial descriptors for employees.
- **Smart Clock-In:** Real-time face detection with live bounding-box overlay.
- **Admin Dashboard:** Visual attendance trends (Chart.js) and record management.
- **Data Export:** Generate CSV reports for payroll processing.
- **Security:** Bcrypt password hashing and JWT-protected API routes.

## 📦 Installation & Setup

1. **Clone the project**
2. **Setup Backend:**
   ```cmd
   cd backend
   npm install
   # Create a .env file with PORT and MONGO_URI
   node seedAdmin.js  # Create initial admin account
   npm start
   ```
