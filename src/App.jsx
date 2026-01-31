import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase/firebase'; // Verifying connection to Firebase

// --- Component Imports ---
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Timetable from './components/Timetable';
import Notices from './components/Notices';
import Upload from './components/Upload';
import Admin from './components/Admin';

/**
 * AdminProtectedRoute
 * Only allows users with role: 'admin' (Staff) to access specific pages.
 * Redirects students back to their dashboard if they try to force access.
 */
const AdminProtectedRoute = ({ user, userRole, isLoading }) => {
  if (isLoading) return <div className="flex justify-center items-center h-screen">Loading System...</div>;
  
  if (!user) {
    return <Navigate to="/" replace />; // Not logged in? Go to Login
  }
  
  if (userRole !== 'admin') {
    return <Navigate to="/dashboard" replace />; // Student trying to access Admin area? Kick them out
  }

  return <Outlet />; // Access granted
};

/**
 * ProtectedRoute
 * Ensures only logged-in users (Students OR Staff) can see the internal pages.
 */
const ProtectedRoute = ({ user, isLoading }) => {
  if (isLoading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  
  return user ? <Outlet /> : <Navigate to="/" replace />;
};

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Monitor Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // User is logged in, now check their Role in the Database
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          setUserRole(userDoc.data().role);
        }
        setUser(currentUser);
      } else {
        // User is logged out
        setUser(null);
        setUserRole(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (isLoading) return <div className="flex justify-center items-center h-screen text-xl font-bold text-blue-900">Departmental Portal Loading...</div>;

  return (
    <BrowserRouter>
      <Routes>
        
        {/* Route 1: Login Page (Entry Point) */}
        {/* If already logged in, redirect immediately to Dashboard */}
        <Route path="/" element={!user ? <Login /> : <Navigate to="/dashboard" />} />

        {/* Route Group: Accessible by ALL Logged In Users (Students & Staff) */}
        <Route element={<ProtectedRoute user={user} isLoading={isLoading} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/timetable" element={<Timetable />} />
            <Route path="/notices" element={<Notices />} />
        </Route>

        {/* Route Group: RESTRICTED to Staff Only (Admin) */}
        <Route element={<AdminProtectedRoute user={user} userRole={userRole} isLoading={isLoading} />}>
          <Route path="/upload" element={<Upload />} />
          <Route path="/admin-dashboard" element={<Admin />} />
        </Route>
        
        {/* Catch-All: Redirect unknown URLs back to home */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;