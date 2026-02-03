import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/firebase';
import { signOut } from 'firebase/auth';

// --- FIREBASE IMPORTS EXPLAINED ---
// doc, getDoc: Used to fetch the specific User Profile (Name, Role).
// collection, query, orderBy, limit, getDocs: Used to fetch the ONE latest notice for the notification card.
import { doc, getDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

const Dashboard = () => {
  const navigate = useNavigate();
  
  // State for User Data (Name, Role)
  const [userData, setUserData] = useState({ fullName: '', role: 'student' });
  
  // State for the Latest Notice (The "Smart Notification" feature)
  const [latestNotice, setLatestNotice] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      
      if (user) {
        // --- 1. FETCH USER PROFILE ---
        // We look for the document that matches the user's ID
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }

        // --- 2. FETCH LATEST NOTICE ---
        try {
            // "Go to 'notices' collection, sort by date (newest first), and give me only 1."
            const noticeQuery = query(
                collection(db, 'notices'), 
                orderBy('createdAt', 'desc'), 
                limit(1)
            );
            const noticeSnapshot = await getDocs(noticeQuery);
            
            // If we found a notice, save it to state so we can display it
            if (!noticeSnapshot.empty) {
                setLatestNotice(noticeSnapshot.docs[0].data());
            }
        } catch (error) {
            console.error("Error fetching notice:", error);
        }
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  // Helper to check if user is Staff (to show Admin buttons)
  const isStaff = userData.role === 'staff' || userData.role === 'admin';

  // --- ICONS ---
  const MenuIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>;
  const CloseIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
  const HomeIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
  const CalendarIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
  const NoticeIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
  const UploadIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
  const AdminIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
  const LogoutIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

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
        <div className="p-6 border-b border-blue-800">
          <h1 className="text-2xl font-bold tracking-wider">Portal</h1>
          <p className="text-blue-200 text-sm capitalize">{userData.role} Access</p>
        </div>

        <nav className="mt-6 px-4 space-y-2">
          
          <button onClick={() => setIsSidebarOpen(false)} className="w-full flex items-center gap-3 px-4 py-3 bg-blue-800 rounded-lg text-white">
            <HomeIcon /> <span>Dashboard</span>
          </button>
          
          <button onClick={() => navigate('/timetable')} className="w-full flex items-center gap-3 px-4 py-3 text-blue-100 hover:bg-blue-800 hover:text-white rounded-lg transition">
            <CalendarIcon /> <span>Timetables</span>
          </button>

          <button onClick={() => navigate('/notices')} className="w-full flex items-center gap-3 px-4 py-3 text-blue-100 hover:bg-blue-800 hover:text-white rounded-lg transition">
            <NoticeIcon /> <span>Notices</span>
          </button>

          {/* STAFF ONLY BUTTONS */}
          {isStaff && (
            <>
              <div className="pt-4 pb-2">
                <p className="text-xs text-blue-400 uppercase font-semibold px-4">Staff Controls</p>
              </div>

              <button onClick={() => navigate('/upload')} className="w-full flex items-center gap-3 px-4 py-3 text-blue-100 hover:bg-blue-800 hover:text-white rounded-lg transition">
                <UploadIcon /> <span>Upload</span>
              </button>

              <button onClick={() => navigate('/admin')} className="w-full flex items-center gap-3 px-4 py-3 text-blue-100 hover:bg-blue-800 hover:text-white rounded-lg transition">
                <AdminIcon /> <span>Admin Panel</span>
              </button>
            </>
          )}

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
          <h2 className="text-lg font-bold text-blue-900">Portal</h2>
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-blue-900">
            {isSidebarOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800">Welcome back, {userData.fullName}</h2>
            <p className="text-gray-500 mt-1">
              You are logged in as a <span className="font-bold text-blue-900 capitalize">{userData.role}</span>.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* 1. Timetable Card */}
            <div onClick={() => navigate('/timetable')} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-900 mb-4">
                <CalendarIcon />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Timetable</h3>
              <p className="text-gray-500 text-sm mt-2">Search by course/lecturer and download PDFs.</p>
            </div>

            {/* 2. Notices Card */}
            <div onClick={() => navigate('/notices')} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mb-4">
                <NoticeIcon />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Notices</h3>
              <p className="text-gray-500 text-sm mt-2">View important announcements and updates.</p>
            </div>

            {/* 3. NOTIFICATION CARD (Smart) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800">Notifications</h3>
              
              {/* LOGIC: If we found a notice, show it. If not, show "No new alerts". */}
              {latestNotice ? (
                  <div className="mt-2">
                     <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${latestNotice.type === 'urgent' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                        New
                     </span>
                     <p className="text-sm font-medium text-gray-700 mt-1 line-clamp-2">{latestNotice.title}</p>
                     <button onClick={() => navigate('/notices')} className="text-xs text-blue-600 hover:underline mt-1">Read more &rarr;</button>
                  </div>
              ) : (
                  <p className="text-gray-500 text-sm mt-2">No new alerts at the moment.</p>
              )}
            </div>

            {/* 4. Staff Upload Card (Only visible to Staff) */}
            {isStaff && (
              <div onClick={() => navigate('/upload')} className="bg-white p-6 rounded-xl shadow-sm border border-blue-200 cursor-pointer hover:shadow-md transition bg-blue-50">
                <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center text-blue-900 mb-4">
                  <UploadIcon />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Upload</h3>
                <p className="text-gray-600 text-sm mt-2">Post a new timetable or announcement.</p>
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;