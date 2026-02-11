import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; 
import { signOut } from 'firebase/auth'; 
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db, auth } from '../firebase/firebase'; 

// --- Component Description ---
// This component displays the weekly timetable for students.
// It fetches data from Firebase Firestore based on the selected academic level (100L - 500L).
// It also includes a search feature to filter classes by course code or lecturer.

const Timetable = () => {
  const navigate = useNavigate();
  
  // --- State Management ---
  // Controls the mobile sidebar visibility
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); 
  
  // Stores the current user's profile data
  const [userLevel, setUserLevel] = useState(null);
  const [userRole, setUserRole] = useState(null);
  
  // Stores the raw timetable data fetched from the database
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search state for filtering the displayed schedule
  const [searchTerm, setSearchTerm] = useState('');

  // 'viewLevel' controls which level's timetable is currently being viewed.
  // We default to '100' so the table is never empty on the first load.
  const [viewLevel, setViewLevel] = useState('100'); 

  // --- Effect: Initial Data Fetching ---
  // Runs once when the component mounts. It checks if a user is logged in
  // and retrieves their profile (role and level) from the 'users' collection.
  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          // Fetch user profile from Firestore
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserLevel(data.level);
            setUserRole(data.role);
            
            // Logic: If the user has a specific level assigned (e.g., they are a 300L student),
            // we automatically load that level's timetable first for convenience.
            if (data.level) {
                setViewLevel(data.level);
                fetchTimetable(data.level);
            } else {
                // Fallback: If no level is found (or they are staff), load 100 level by default.
                fetchTimetable('100');
            }
          }
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    };
    fetchData();
  }, []);

  // --- Function: Fetch Timetable Data ---
  // Queries the 'timetables' collection in Firestore where the 'level' matches our selection.
  const fetchTimetable = async (levelToFetch) => {
    setLoading(true);
    try {
      // Create a query against the collection
      const q = query(collection(db, 'timetables'), where('level', '==', levelToFetch));
      const querySnapshot = await getDocs(q);
      
      // Map the document snapshots into a clean array of JavaScript objects
      const fetchedData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSchedule(fetchedData);
    } catch (error) {
      console.error("Error loading timetable from DB:", error);
    } finally {
      // Stop the loading spinner whether the request succeeded or failed
      setLoading(false);
    }
  };

  // --- Handler: Level Selection Change ---
  // Triggered when the user selects a different level from the dropdown.
  // It updates the state and immediately fetches the new data.
  const handleLevelChange = (e) => {
    const newLevel = e.target.value;
    setViewLevel(newLevel); 
    fetchTimetable(newLevel); 
  };

  // --- Handler: Logout ---
  // Signs the user out of Firebase and redirects them to the login page.
  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  // --- Search Logic ---
  // Filters the 'schedule' array in real-time.
  // We convert both the data and the search term to lowercase to make the search case-insensitive.
  const filteredSchedule = schedule.filter((item) => {
    const search = searchTerm.toLowerCase();
    return (
      item.courseCode?.toLowerCase().includes(search) ||
      item.lecturer?.toLowerCase().includes(search) ||
      item.courseTitle?.toLowerCase().includes(search)
    );
  });

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  
  // Utility to print the current view (browser native print dialog)
  const handleDownloadPDF = () => window.print();

  // --- Icons (SVG) ---
  // Kept as inline components to avoid external dependencies.
  const MenuIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>;
  const CloseIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
  const HomeIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>;
  const CalendarIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
  const NoticeIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
  const UploadIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
  const LogoutIcon = () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;

  if (loading) return <div className="p-8 text-center text-gray-500">Loading schedule...</div>;

  return (
    <div className="flex h-screen bg-gray-50">
      
      {/* Mobile Toggle Button */}
      <button className="fixed top-4 left-4 z-50 md:hidden p-2 bg-blue-900 text-white rounded-lg shadow-lg" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
        {isSidebarOpen ? <CloseIcon /> : <MenuIcon />}
      </button>

      {/* Sidebar Navigation */}
      <div className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 w-64 bg-blue-900 text-white transition duration-200 ease-in-out z-40 flex flex-col shadow-xl`}>
        <div className="p-6 text-center border-b border-blue-800">
          <h2 className="text-2xl font-bold">Portal</h2>
          <p className="text-blue-200 text-xs mt-1">Department Of Information And Communication Engineering</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
           <button onClick={() => navigate('/dashboard')} className="flex items-center gap-3 w-full px-4 py-3 hover:bg-blue-800 rounded-lg text-blue-100 hover:text-white transition">
             <HomeIcon /> Dashboard
           </button>
           <button onClick={() => navigate('/timetable')} className="flex items-center gap-3 w-full px-4 py-3 bg-blue-800 rounded-lg text-white font-medium shadow-sm transition">
             <CalendarIcon /> Timetables
           </button>
           <button onClick={() => navigate('/notices')} className="flex items-center gap-3 w-full px-4 py-3 hover:bg-blue-800 rounded-lg text-blue-100 hover:text-white transition">
             <NoticeIcon /> Notices
           </button>
           {/* Conditional Rendering: Only Staff can see the Upload button */}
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

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 pt-16 md:pt-8">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
            <div>
            <h1 className="text-2xl font-bold text-blue-900">
                {viewLevel} Level Timetable
            </h1>
            <p className="text-gray-500 text-sm mt-1">
                {userRole === 'staff' ? 'Manage and view schedules for all students.' : 'Here is your weekly schedule.'}
            </p>
            </div>
            
            <div className="flex gap-3 mt-4 md:mt-0">
                <button onClick={handleDownloadPDF} className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition shadow-sm print:hidden">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    <span>Save as PDF</span>
                </button>
            </div>
        </div>

        {/* Filter Controls: Search Bar & Level Dropdown */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 print:hidden">
            <div className="flex-1 relative">
                <svg className="w-5 h-5 absolute left-3 top-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input type="text" placeholder="Search by Course Code or Lecturer..." className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>

            {/* Level Selector: Allows users to switch between different year groups */}
            <select 
                value={viewLevel} 
                onChange={handleLevelChange} 
                className="p-2 border rounded-lg bg-gray-50 font-medium text-gray-700 focus:ring-2 focus:ring-blue-500 min-w-[150px]"
            >
                <option value="100">100 Level</option>
                <option value="200">200 Level</option>
                <option value="300">300 Level</option>
                <option value="400">400 Level</option>
                <option value="500">500 Level</option>
            </select>
        </div>

        {/* Timetable Grid Display */}
        <div className="space-y-8 print:space-y-4">
            {daysOfWeek.map(day => {
                // Filter classes for the specific day and sort them by time (e.g. 8am before 10am)
                const dayClasses = filteredSchedule.filter(item => item.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
                
                if (dayClasses.length === 0) return null; // Hide days with no classes

                return (
                    <div key={day} className="break-inside-avoid">
                        <h3 className="text-lg font-bold text-blue-800 mb-3 border-b pb-2">{day}</h3>
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                                        <tr><th className="p-4 font-semibold">Time</th><th className="p-4 font-semibold">Course</th><th className="p-4 font-semibold">Venue</th><th className="p-4 font-semibold">Lecturer</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 text-sm">
                                        {dayClasses.map((item) => (
                                            <tr key={item.id} className="hover:bg-blue-50 transition">
                                                <td className="p-4 font-medium text-gray-900 whitespace-nowrap">{item.startTime} - {item.endTime}</td>
                                                <td className="p-4"><div className="font-bold text-blue-900">{item.courseCode}</div><div className="text-gray-500 text-xs">{item.courseTitle}</div></td>
                                                <td className="p-4 text-gray-600">{item.venue}</td>
                                                <td className="p-4"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">{item.lecturer}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                );
            })}
            
            {/* Empty State: Shown when search returns no results or timetable is empty */}
            {filteredSchedule.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                    <p className="text-gray-500">No classes found for {viewLevel} Level.</p>
                    <p className="text-xs text-gray-400 mt-1">Try selecting a different level or checking the spelling.</p>
                </div>
            )}
        </div>

      </div>
    </div>
  );
};

export default Timetable;