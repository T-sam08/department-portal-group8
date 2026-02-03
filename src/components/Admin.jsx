import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/firebase';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

const Admin = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Data States
  const [users, setUsers] = useState([]);
  const [notices, setNotices] = useState([]);
  const [timetables, setTimetables] = useState([]);
  
  // UI State: 'users' | 'notices' | 'timetables'
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);

  // --- ICONS ---
  const MenuIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>;
  const CloseIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
  const HomeIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
  const CalendarIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
  const NoticeIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
  const UploadIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
  const AdminIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
  const LogoutIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;
  const TrashIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

  // Fetch All Data (Users, Notices, Timetables)
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        // 1. Get Users
        const usersSnap = await getDocs(collection(db, "users"));
        setUsers(usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // 2. Get Notices
        const noticesSnap = await getDocs(collection(db, "notices"));
        setNotices(noticesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // 3. Get Timetables
        const timetablesSnap = await getDocs(collection(db, "timetables"));
        setTimetables(timetablesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  // --- GENERIC DELETE FUNCTION ---
  const handleDelete = async (collectionName, itemId) => {
    if (window.confirm(`Are you sure you want to delete this from ${collectionName}? This cannot be undone.`)) {
      try {
        await deleteDoc(doc(db, collectionName, itemId));
        
        // Update UI locally without refreshing
        if (collectionName === 'users') {
            setUsers(users.filter(item => item.id !== itemId));
        } else if (collectionName === 'notices') {
            setNotices(notices.filter(item => item.id !== itemId));
        } else if (collectionName === 'timetables') {
            setTimetables(timetables.filter(item => item.id !== itemId));
        }
      } catch (error) {
        alert("Error deleting: " + error.message);
      }
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* --- SIDEBAR --- */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-30 w-64 bg-blue-900 text-white transform transition-transform duration-300 ease-in-out shadow-xl
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
        md:translate-x-0
      `}>
        <div className="p-6 text-center border-b border-blue-800">
          <h2 className="text-2xl font-bold">Portal</h2>
          <p className="text-blue-200 text-xs mt-1">Department Of Information And Communication Engineering</p>
        </div>

        <nav className="mt-6 px-4 space-y-2">
          <button onClick={() => navigate('/dashboard')} className="w-full flex items-center gap-3 px-4 py-3 text-blue-100 hover:bg-blue-800 hover:text-white rounded-lg transition">
            <HomeIcon /> <span>Dashboard</span>
          </button>
          
          <button onClick={() => navigate('/timetable')} className="w-full flex items-center gap-3 px-4 py-3 text-blue-100 hover:bg-blue-800 hover:text-white rounded-lg transition">
            <CalendarIcon /> <span>Timetables</span>
          </button>

          <button onClick={() => navigate('/notices')} className="w-full flex items-center gap-3 px-4 py-3 text-blue-100 hover:bg-blue-800 hover:text-white rounded-lg transition">
            <NoticeIcon /> <span>Notices</span>
          </button>

          <div className="pt-4 pb-2">
             <p className="text-xs text-blue-400 uppercase font-semibold px-4">Staff Controls</p>
          </div>

          <button onClick={() => navigate('/upload')} className="w-full flex items-center gap-3 px-4 py-3 text-blue-100 hover:bg-blue-800 hover:text-white rounded-lg transition">
            <UploadIcon /> <span>Upload</span>
          </button>

          <button onClick={() => setIsSidebarOpen(false)} className="w-full flex items-center gap-3 px-4 py-3 bg-blue-800 rounded-lg text-white">
            <AdminIcon /> <span>Admin Panel</span>
          </button>

          <div className="pt-8 mt-8 border-t border-blue-800">
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-200 hover:bg-red-600 hover:text-white rounded-lg transition">
              <LogoutIcon /> <span>Logout</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Mobile Header */}
        <header className="bg-white shadow-sm p-4 md:hidden flex justify-between items-center z-10">
          <h2 className="text-lg font-bold text-blue-900">Admin Panel</h2>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-blue-900">
            {isSidebarOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">System Administration</h1>
            <p className="text-gray-500 text-sm mt-1">Manage users, content, and system settings.</p>
          </div>

          {/* --- TABS --- */}
          <div className="flex space-x-1 bg-gray-200 p-1 rounded-lg mb-6 max-w-md">
            <button 
                onClick={() => setActiveTab('users')}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition ${activeTab === 'users' ? 'bg-white text-blue-900 shadow' : 'text-gray-600 hover:text-gray-800'}`}
            >
                Users ({users.length})
            </button>
            <button 
                onClick={() => setActiveTab('notices')}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition ${activeTab === 'notices' ? 'bg-white text-blue-900 shadow' : 'text-gray-600 hover:text-gray-800'}`}
            >
                Notices ({notices.length})
            </button>
            <button 
                onClick={() => setActiveTab('timetables')}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition ${activeTab === 'timetables' ? 'bg-white text-blue-900 shadow' : 'text-gray-600 hover:text-gray-800'}`}
            >
                Timetables ({timetables.length})
            </button>
          </div>

          {/* --- CONTENT AREA --- */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            
            {/* VIEW 1: USERS TABLE */}
            {activeTab === 'users' && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-sm text-gray-500 border-b border-gray-100 bg-gray-50">
                                <th className="p-4 font-medium">Full Name</th>
                                <th className="p-4 font-medium">Role</th>
                                <th className="p-4 font-medium">Email</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-800">{user.fullName}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
                                            user.role === 'staff' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'
                                        }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-500 text-sm">{user.email}</td>
                                    
                                    {/* --- SELF-DELETE PROTECTION ADDED HERE --- */}
                                    <td className="p-4 text-right">
                                        {user.id === auth.currentUser?.uid ? (
                                            <span className="text-xs text-gray-400 font-bold italic mr-4"> (You) </span>
                                        ) : (
                                            <button 
                                                onClick={() => handleDelete('users', user.id)} 
                                                className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition"
                                                title="Remove User"
                                            >
                                                <TrashIcon />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* VIEW 2: NOTICES TABLE */}
            {activeTab === 'notices' && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-sm text-gray-500 border-b border-gray-100 bg-gray-50">
                                <th className="p-4 font-medium">Title</th>
                                <th className="p-4 font-medium">Type</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {notices.map((notice) => (
                                <tr key={notice.id} className="border-b border-gray-50 hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-800">{notice.title}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold uppercase ${
                                            notice.type === 'urgent' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                        }`}>
                                            {notice.type}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button onClick={() => handleDelete('notices', notice.id)} className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition">
                                            <TrashIcon />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {notices.length === 0 && <tr><td colSpan="3" className="p-6 text-center text-gray-400">No notices found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}

            {/* VIEW 3: TIMETABLES TABLE */}
            {activeTab === 'timetables' && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-sm text-gray-500 border-b border-gray-100 bg-gray-50">
                                <th className="p-4 font-medium">Course Code</th>
                                <th className="p-4 font-medium">Level</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {timetables.map((tt) => (
                                <tr key={tt.id} className="border-b border-gray-50 hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-800">{tt.courseCode}</td>
                                    <td className="p-4 text-gray-600">{tt.level} Lvl</td>
                                    <td className="p-4 text-right">
                                        <button onClick={() => handleDelete('timetables', tt.id)} className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition">
                                            <TrashIcon />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {timetables.length === 0 && <tr><td colSpan="3" className="p-6 text-center text-gray-400">No timetables found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}

          </div>

        </main>
      </div>
    </div>
  );
};

export default Admin;