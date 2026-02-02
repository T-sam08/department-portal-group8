import React, { useState, useEffect } from 'react';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db, auth } from '../firebase/firebase';

const Timetable = () => {
  const [userLevel, setUserLevel] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // For Staff Only: The level they want to view
  const [staffViewLevel, setStaffViewLevel] = useState('100'); 

  // --- 1. Fetch User Info & Schedule ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          // Get User Details (Role & Level)
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserLevel(data.level); // e.g., "100", "300"
            setUserRole(data.role);   // "student" or "staff"
            
            // If staff, default to viewing 100 level first
            if(data.role === 'staff') {
                fetchTimetable('100'); 
            } else {
                fetchTimetable(data.level);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  // --- 2. Helper to Fetch Timetable from Firestore ---
  const fetchTimetable = async (levelToFetch) => {
    setLoading(true);
    try {
      // Query the 'timetables' collection where level matches
      const q = query(collection(db, 'timetables'), where('level', '==', levelToFetch));
      const querySnapshot = await getDocs(q);
      
      const fetchedData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setSchedule(fetchedData);
    } catch (error) {
      console.error("Error loading timetable:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- 3. Handle Staff Switching Levels ---
  const handleStaffLevelChange = (e) => {
    const newLevel = e.target.value;
    setStaffViewLevel(newLevel);
    fetchTimetable(newLevel);
  };

  // --- 4. Filtering (Search) ---
  const filteredSchedule = schedule.filter((item) => {
    const search = searchTerm.toLowerCase();
    return (
      item.courseCode?.toLowerCase().includes(search) ||
      item.lecturer?.toLowerCase().includes(search) ||
      item.courseTitle?.toLowerCase().includes(search)
    );
  });

  // --- 5. Grouping by Day ---
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  
  // Helper to trigger print dialog (Save as PDF)
  const handleDownloadPDF = () => {
    window.print();
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading your schedule...</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      
      {/* --- Header Section --- */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-blue-900">
            {userRole === 'staff' ? `Viewing ${staffViewLevel} Level Timetable` : `${userLevel || '...'} Level Timetable`}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {userRole === 'staff' ? 'Manage and view schedules for all students.' : 'Here is your weekly schedule.'}
          </p>
        </div>
        
        <div className="flex gap-3 mt-4 md:mt-0">
            <button 
                onClick={handleDownloadPDF}
                className="flex items-center gap-2 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition shadow-sm print:hidden"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                <span>Save as PDF</span>
            </button>
        </div>
      </div>

      {/* --- Controls Section --- */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 print:hidden">
        {/* Search Bar */}
        <div className="flex-1 relative">
            <svg className="w-5 h-5 absolute left-3 top-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input 
                type="text" 
                placeholder="Search by Course Code or Lecturer..." 
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>

        {/* Staff Level Selector */}
        {userRole === 'staff' && (
            <select 
                value={staffViewLevel} 
                onChange={handleStaffLevelChange}
                className="p-2 border rounded-lg bg-gray-50 font-medium text-gray-700 focus:ring-2 focus:ring-blue-500"
            >
                <option value="100">100 Level</option>
                <option value="200">200 Level</option>
                <option value="300">300 Level</option>
                <option value="400">400 Level</option>
                <option value="500">500 Level</option>
            </select>
        )}
      </div>

      {/* --- Schedule Display (Grouped by Day) --- */}
      <div className="space-y-8 print:space-y-4">
        {daysOfWeek.map(day => {
            // Get classes for this specific day
            const dayClasses = filteredSchedule.filter(item => item.day === day)
                                               .sort((a, b) => a.startTime.localeCompare(b.startTime)); // Sort by time

            if (dayClasses.length === 0) return null; // Don't show empty days

            return (
                <div key={day} className="break-inside-avoid">
                    <h3 className="text-lg font-bold text-blue-800 mb-3 border-b pb-2">{day}</h3>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                                    <tr>
                                        <th className="p-4 font-semibold">Time</th>
                                        <th className="p-4 font-semibold">Course</th>
                                        <th className="p-4 font-semibold">Venue</th>
                                        <th className="p-4 font-semibold">Lecturer</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm">
                                    {dayClasses.map((item) => (
                                        <tr key={item.id} className="hover:bg-blue-50 transition">
                                            <td className="p-4 font-medium text-gray-900 whitespace-nowrap">
                                                {item.startTime} - {item.endTime}
                                            </td>
                                            <td className="p-4">
                                                <div className="font-bold text-blue-900">{item.courseCode}</div>
                                                <div className="text-gray-500 text-xs">{item.courseTitle}</div>
                                            </td>
                                            <td className="p-4 text-gray-600">
                                                <div className="flex items-center gap-1">
                                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                    {item.venue}
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    {item.lecturer}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            );
        })}

        {filteredSchedule.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500">No classes found for this criteria.</p>
                {userRole === 'student' && <p className="text-sm text-gray-400 mt-1">If this is wrong, please contact your level adviser.</p>}
            </div>
        )}
      </div>

    </div>
  );
};

export default Timetable;