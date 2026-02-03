import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase/firebase';

const Upload = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [activeTab, setActiveTab] = useState('timetable');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [timetableData, setTimetableData] = useState({
    level: '100', courseCode: '', courseTitle: '', lecturer: '', venue: '', day: 'Monday', startTime: '08:00', endTime: '10:00'
  });
  const [noticeData, setNoticeData] = useState({ title: '', type: 'info', content: '' });

  const handleTimetableSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setMessage({ type: '', text: '' });
    try {
      await addDoc(collection(db, 'timetables'), { ...timetableData, createdAt: serverTimestamp(), createdBy: auth.currentUser.uid });
      setMessage({ type: 'success', text: 'Class added successfully.' });
      setTimetableData({ ...timetableData, courseCode: '', courseTitle: '', venue: '' });
    } catch (error) { setMessage({ type: 'error', text: 'Error: ' + error.message }); }
    setLoading(false);
  };

  const handleNoticeSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setMessage({ type: '', text: '' });
    try {
      await addDoc(collection(db, 'notices'), { ...noticeData, date: new Date().toLocaleDateString(), createdAt: serverTimestamp(), author: 'Staff' });
      setMessage({ type: 'success', text: 'Notice posted successfully.' });
      setNoticeData({ title: '', type: 'info', content: '' });
    } catch (error) { setMessage({ type: 'error', text: 'Error: ' + error.message }); }
    setLoading(false);
  };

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
           <button onClick={() => navigate('/notices')} className="flex items-center gap-3 w-full px-4 py-3 hover:bg-blue-800 rounded-lg text-blue-100 hover:text-white transition">
             <NoticeIcon /> Notices
           </button>
           {/* Admin is always visible here because only staff can access this page */}
           <button onClick={() => navigate('/upload')} className="flex items-center gap-3 w-full px-4 py-3 bg-blue-800 rounded-lg text-white font-medium shadow-sm transition">
             <UploadIcon /> Upload
           </button>
        </nav>
        <div className="p-4 border-t border-blue-800">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 text-red-200 hover:bg-blue-800 hover:text-red-100 rounded-lg transition">
            <LogoutIcon /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 pt-16 md:pt-8">
        <div className="max-w-3xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-blue-900">Staff Admin Portal</h1>
                <p className="text-gray-500 text-sm mt-1">Manage departmental schedules and announcements.</p>
            </div>

            <div className="flex bg-white rounded-lg p-1 shadow-sm border border-gray-200 mb-6">
                <button onClick={() => { setActiveTab('timetable'); setMessage({type:'', text:''}); }} className={`flex-1 py-2 rounded-md text-sm font-medium transition ${activeTab === 'timetable' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}>Update Timetable</button>
                <button onClick={() => { setActiveTab('notice'); setMessage({type:'', text:''}); }} className={`flex-1 py-2 rounded-md text-sm font-medium transition ${activeTab === 'notice' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}>Post Notice</button>
            </div>

            {message.text && (<div className={`p-4 rounded-lg mb-6 text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>{message.text}</div>)}

            {activeTab === 'timetable' && (
            <form onSubmit={handleTimetableSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-bold text-gray-800 border-b pb-2 mb-4">Add New Class</h3>
                <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Level</label>
                    <select className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={timetableData.level} onChange={e => setTimetableData({...timetableData, level: e.target.value})}>
                    <option value="100">100 Level</option><option value="200">200 Level</option><option value="300">300 Level</option><option value="400">400 Level</option><option value="500">500 Level</option>
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Day</label>
                    <select className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" value={timetableData.day} onChange={e => setTimetableData({...timetableData, day: e.target.value})}>
                    <option value="Monday">Monday</option><option value="Tuesday">Tuesday</option><option value="Wednesday">Wednesday</option><option value="Thursday">Thursday</option><option value="Friday">Friday</option>
                    </select>
                </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Start Time</label><input required type="time" className="w-full p-2 border rounded-lg" value={timetableData.startTime} onChange={e => setTimetableData({...timetableData, startTime: e.target.value})} /></div>
                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">End Time</label><input required type="time" className="w-full p-2 border rounded-lg" value={timetableData.endTime} onChange={e => setTimetableData({...timetableData, endTime: e.target.value})} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Course Code</label><input required type="text" placeholder="e.g. MTS 315" className="w-full p-2 border rounded-lg" value={timetableData.courseCode} onChange={e => setTimetableData({...timetableData, courseCode: e.target.value})} /></div>
                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Venue</label><input required type="text" placeholder="e.g. ALH, EMT Lab" className="w-full p-2 border rounded-lg" value={timetableData.venue} onChange={e => setTimetableData({...timetableData, venue: e.target.value})} /></div>
                </div>
                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Lecturer Name</label><input required type="text" placeholder="e.g. Dr. Olatunji" className="w-full p-2 border rounded-lg" value={timetableData.lecturer} onChange={e => setTimetableData({...timetableData, lecturer: e.target.value})} /></div>
                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Course Title</label><input required type="text" placeholder="e.g. Engineering Mathematics III" className="w-full p-2 border rounded-lg" value={timetableData.courseTitle} onChange={e => setTimetableData({...timetableData, courseTitle: e.target.value})} /></div>
                <button disabled={loading} className="w-full bg-blue-900 text-white py-3 rounded-lg font-bold hover:bg-blue-800 transition shadow-lg mt-4">{loading ? 'Saving...' : 'Add to Schedule'}</button>
            </form>
            )}

            {activeTab === 'notice' && (
            <form onSubmit={handleNoticeSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <h3 className="font-bold text-gray-800 border-b pb-2 mb-4">Post New Announcement</h3>
                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title</label><input required type="text" placeholder="e.g. Mid-Semester Break" className="w-full p-2 border rounded-lg" value={noticeData.title} onChange={e => setNoticeData({...noticeData, title: e.target.value})} /></div>
                <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Priority Level</label>
                <select className="w-full p-2 border rounded-lg" value={noticeData.type} onChange={e => setNoticeData({...noticeData, type: e.target.value})}>
                    <option value="info">Information (Blue)</option><option value="urgent">Urgent (Red)</option>
                </select>
                </div>
                <div><label className="block text-xs font-bold text-gray-500 uppercase mb-1">Content</label><textarea required rows="4" placeholder="Type your message here..." className="w-full p-2 border rounded-lg" value={noticeData.content} onChange={e => setNoticeData({...noticeData, content: e.target.value})}></textarea></div>
                <button disabled={loading} className="w-full bg-blue-900 text-white py-3 rounded-lg font-bold hover:bg-blue-800 transition shadow-lg mt-4">{loading ? 'Posting...' : 'Post Notice'}</button>
            </form>
            )}
        </div>
      </div>
    </div>
  );
};
export default Upload;