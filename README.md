# Student Authentication System (MERN Stack)

## Folder Structure
- `backend/`: Node.js, Express, MongoDB (Mongoose), JWT auth
- `frontend/`: React (Vite), React Router, Axios, Dashboard

## Prerequisites
- Node.js installed
- MongoDB installed and running on `127.0.0.1:27017` (or change the `MONGODB_URI` in `backend/.env`)

## Installation and Running

**Step 1: Install Dependencies for Root, Backend, and Frontend**
Open your terminal in the root folder (`Student-auth-system`) and run:
```bash
npm run install-all
```

**Step 2: Run Both Backend and Frontend Concurrently**
From the root folder, simply run:
```bash
npm run dev
```

This will:
- Start the backend server on port 5000 (`http://localhost:5000`)
- Start the frontend React app on port 3000 (`http://localhost:3000`)

## Features:
- **Registration**: Allows new students to sign up with Name, Email, Password, and Course.
- **Login**: Verifies credentials and returns a JWT stored in localStorage.
- **Protected Dashboard**: Accessible only if a valid JWT is present. Fetches the student's current details.
- **Update Course**: Students can change their course from the dashboard.
- **Update Password**: Validates the old password before updating it to a new one.
- **Logout**: Clears localStorage and redirects to login.
