import React, { useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  sendPasswordResetEmail 
} from "firebase/auth";
import { setDoc, doc } from "firebase/firestore"; 
import { auth, db } from '../firebase/firebase'; 
import { useNavigate } from 'react-router-dom';

// Departmental passkeys for role verification
const STUDENT_PASSKEY = "ICE2026";
const STAFF_PASSKEY = "ICE STAFF";

const Login = () => {
  const navigate = useNavigate();
  
  // State to manage view modes: 'login', 'register', or 'reset'
  const [mode, setMode] = useState('login'); 
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '', 
    matricNumber: '',
    passkey: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Updates form state when user types in inputs
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Main handler for form submission (Login, Register, and Reset)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    const { email, password, confirmPassword, fullName, matricNumber, passkey } = formData;

    try {
      // Logic for existing user authentication
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
        // Navigation is handled by the Auth State Listener in App.jsx
      } 
      
      // Logic for new account registration
      else if (mode === 'register') {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }

        let role = 'student';
        let finalMatric = matricNumber;

        // Determine user role based on the provided passkey
        if (passkey === STUDENT_PASSKEY) {
          role = 'student';
        } else if (passkey === STAFF_PASSKEY) {
          role = 'staff'; 
          finalMatric = "STAFF"; // Staff members do not require a matric number
        } else {
          throw new Error("Invalid Passkey. Please contact the department.");
        }

        // Create user in Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Store additional user profile data in Firestore
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          fullName,
          email,
          matricNumber: finalMatric,
          role: role,
          createdAt: new Date().toISOString()
        });
        
        alert("Registration successful. Redirecting to dashboard...");
      } 
      
      // Logic for password reset email
      else if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email);
        setMessage('A password reset link has been sent to your email.');
        setMode('login'); 
      }

    } catch (err) {
      console.error(err);
      // Remove Firebase error codes for a cleaner user message
      setError(err.message.replace('Firebase: ', '')); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-xl">
        
        {/* Header Section */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-blue-900">
            {mode === 'login' && 'Departmental Timetable System'}
            {mode === 'register' && 'Account Registration'}
            {mode === 'reset' && 'Reset Password'}
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            {mode === 'login' && 'Please sign in to access the portal'}
            {mode === 'register' && 'Enter your details and departmental key'}
            {mode === 'reset' && 'Enter your email to recover access'}
          </p>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded border border-red-400">
            {error}
          </div>
        )}
        {message && (
          <div className="p-3 mb-4 text-sm text-green-700 bg-green-100 rounded border border-green-400">
            {message}
          </div>
        )}

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Registration Specific Fields */}
          {mode === 'register' && (
            <>
              <input 
                type="text" name="fullName" placeholder="Full Name" required onChange={handleChange} 
                className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-900" 
              />
              
              <div className="flex gap-2">
                <input 
                  type="text" name="matricNumber" placeholder="Matric No. (Students Only)" 
                  onChange={handleChange} 
                  className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-900" 
                />
              </div>
            </>
          )}

          {/* Common Fields */}
          <input 
            type="email" name="email" placeholder="Email Address" required onChange={handleChange} 
            className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-900" 
          />
          
          {mode !== 'reset' && (
            <input 
              type="password" name="password" placeholder="Password" required onChange={handleChange} 
              className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-900" 
            />
          )}

          {mode === 'register' && (
            <input 
              type="password" name="confirmPassword" placeholder="Confirm Password" required onChange={handleChange} 
              className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-blue-900" 
            />
          )}

          {/* Passkey Field */}
          {mode === 'register' && (
            <div className="relative">
              <input 
                type="password" name="passkey" placeholder="Enter Departmental Passkey" required onChange={handleChange} 
                className="w-full p-3 border-2 border-yellow-400 bg-yellow-50 rounded focus:outline-none focus:ring-2 focus:ring-yellow-500" 
              />
              <p className="text-xs text-gray-400 mt-1">Required for authentication verification.</p>
            </div>
          )}

          {/* Forgot Password Link */}
          {mode === 'login' && (
            <div className="text-right">
              <button type="button" onClick={() => setMode('reset')} className="text-sm text-blue-600 hover:underline">
                Forgot Password?
              </button>
            </div>
          )}
          
          {/* Submit Button */}
          <button 
            type="submit" disabled={loading} 
            className="w-full py-3 font-bold text-white bg-blue-900 rounded hover:bg-blue-800 transition duration-200 disabled:bg-gray-400"
          >
            {loading ? 'Processing...' : 
              (mode === 'login' ? 'Sign In' : 
               mode === 'register' ? 'Register Account' : 'Send Link')}
          </button>
        </form>

        {/* Toggle View Modes */}
        <div className="mt-6 text-center text-gray-600">
          {mode === 'login' && (
            <p>New user? <button onClick={() => setMode('register')} className="ml-1 font-bold text-blue-900 hover:underline">Create Account</button></p>
          )}
          {mode === 'register' && (
            <p>Already have an account? <button onClick={() => setMode('login')} className="ml-1 font-bold text-blue-900 hover:underline">Sign In</button></p>
          )}
          {mode === 'reset' && (
            <button onClick={() => setMode('login')} className="font-bold text-gray-500 hover:underline">Back to Login</button>
          )}
        </div>

      </div>
    </div>
  );
};

export default Login;