import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { collection, query, orderBy, getDocs, doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/firebase';

const Notices = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notices, setNotices] = useState([]);
  const [userRole, setUserRole] = useState(null); // To show/hide Admin link
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Get User Role for Sidebar
        const user = auth.currentUser;
        if (user) {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) setUserRole(userDoc.data().role);
        }

        // 2. Get Notices
        const q = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        const fetchedNotices = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setNotices(fetchedNotices);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  // --- ICONS ---
  const MenuIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>;
  const CloseIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
  const HomeIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
  const CalendarIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
  const NoticeIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
  const UploadIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
  const LogoutIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;

  if (loading) return <div className="p-8 text-center text-gray-500">Loading announcements...</div>;

  return (
    <div className="flex h-screen bg-gray-50">
      
      {/* Mobile Toggle */}
      <button className="fixed top-4 left-4 z-50 md:hidden p-2 bg-blue-900 text-white rounded-lg shadow-lg" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
        {isSidebarOpen ? <CloseIcon /> : <MenuIcon />}
      </button>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 w-64 bg-blue-900 text-white transition duration-200 ease-in-out z-40 flex flex-col shadow-xl`}>
        <div className="p-6 text-center border-b border-blue-800">
          <h2 className="text-2xl font-bold">Portal</h2>
          <p className="text-blue-200 text-xs mt-1">Department Of Information And Communication Engineering</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
           <button onClick={() => navigate('/dashboard')} className="flex items-center gap-3 w-full px-4 py-3 hover:bg-blue-800 rounded-lg text-blue-100 hover:text-white transition">
             <HomeIcon /> Dashboard
           </button>
           <button onClick={() => navigate('/timetable')} className="flex items-center gap-3 w-full px-4 py-3 hover:bg-blue-800 rounded-lg text-blue-100 hover:text-white transition">
             <CalendarIcon /> Timetables
           </button>
           <button onClick={() => navigate('/notices')} className="flex items-center gap-3 w-full px-4 py-3 bg-blue-800 rounded-lg text-white font-medium shadow-sm transition">
             <NoticeIcon /> Notices
           </button>
           {userRole === 'staff' && (
              <button onClick={() => navigate('/upload')} className="flex items-center gap-3 w-full px-4 py-3 hover:bg-blue-800 rounded-lg text-blue-100 hover:text-white transition">
                <UploadIcon /> Upload
              </button>
           )}
        </nav>
        <div className="p-4 border-t border-blue-800">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 text-red-200 hover:bg-blue-800 hover:text-red-100 rounded-lg transition">
            <LogoutIcon /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 pt-16 md:pt-8">
        <div className="mb-8">
            <h1 className="text-2xl font-bold text-blue-900">Notice Board</h1>
            <p className="text-gray-500 text-sm mt-1">Important updates and announcements from the department.</p>
        </div>

        <div className="space-y-4 max-w-4xl mx-auto">
            {notices.length > 0 ? (
            notices.map((notice) => (
                <div key={notice.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                <div className="flex justify-between items-start">
                    <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2 py-1 text-xs font-bold rounded-full uppercase ${notice.type === 'urgent' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{notice.type || 'Info'}</span>
                        <span className="text-gray-400 text-xs">{notice.date}</span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-800">{notice.title}</h3>
                    </div>
                </div>
                <p className="text-gray-600 mt-2 leading-relaxed">{notice.content}</p>
                <div className="mt-4 pt-4 border-t border-gray-50 flex items-center gap-2 text-xs text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    <span>Posted by: {notice.author || 'Admin'}</span>
                </div>
                </div>
            ))
            ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500">No new notices at the moment.</p>
            </div>
            )}
        </div>
      </div>
    </div>
  );
};
export default Notices;