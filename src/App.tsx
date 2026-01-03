
import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import EmployeeDirectory from './components/EmployeeDirectory';
import Attendance from './components/Attendance';
import LeaveManagement from './components/LeaveManagement';
import Payroll from './components/Payroll';
import Helpdesk from './components/Helpdesk';
import Roadmap from './components/Roadmap';
import Architecture from './components/Architecture';
import Profile from './components/Profile';
import AuthContainer from './components/Auth/AuthContainer';
import { User, LeaveRequest, AttendanceRecord, Toast } from './types';
import { MOCK_LEAVES, MOCK_ATTENDANCE, EMPLOYEES as INITIAL_EMPLOYEES } from './constants';

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
}

interface AppStateContextType {
  employees: User[];
  addEmployee: (emp: User) => void;
  leaves: LeaveRequest[];
  addLeave: (leave: LeaveRequest) => void;
  updateLeaveStatus: (id: string, status: 'APPROVED' | 'REJECTED') => void;
  attendanceLogs: AttendanceRecord[];
  attendanceState: {
    isCheckedIn: boolean;
    startTime: string | null;
  };
  setAttendance: (checkedIn: boolean, time: string | null) => void;
  toasts: Toast[];
  addToast: (message: string, type: Toast['type']) => void;
  removeToast: (id: string) => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);
export const AppStateContext = createContext<AppStateContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('useAppState must be used within AppStateProvider');
  return context;
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('dayflow_active_session');
    return saved ? JSON.parse(saved) : null;
  });
  const [employees, setEmployees] = useState<User[]>(INITIAL_EMPLOYEES);
  const [leaves, setLeaves] = useState<LeaveRequest[]>(MOCK_LEAVES);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [attendanceState, setAttendanceState] = useState<{ isCheckedIn: boolean; startTime: string | null }>(() => {
    const saved = localStorage.getItem('dayflow_attendance');
    return saved ? JSON.parse(saved) : { isCheckedIn: false, startTime: null };
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const login = (u: User) => {
    setUser(u);
    localStorage.setItem('dayflow_active_session', JSON.stringify(u));
    addToast(`Authenticated as ${u.name}`, 'SUCCESS');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('dayflow_active_session');
    localStorage.removeItem('dayflow_attendance');
    window.location.hash = '#/';
  };
  
  const updateProfile = (data: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      localStorage.setItem('dayflow_active_session', JSON.stringify(updated));
    }
  };

  const addEmployee = (emp: User) => {
    setEmployees(prev => [...prev, emp]);
    addToast(`${emp.name} added to the registry.`, "SUCCESS");
  };

  const addLeave = (leave: LeaveRequest) => {
    setLeaves(prev => [leave, ...prev]);
    addToast("Leave request submitted successfully!", "SUCCESS");
  };

  const updateLeaveStatus = (id: string, status: 'APPROVED' | 'REJECTED') => {
    setLeaves(prev => prev.map(l => l.id === id ? { ...l, status } : l));
    addToast(`Leave request ${status.toLowerCase()}.`, status === 'APPROVED' ? "SUCCESS" : "ERROR");
  };

  const setAttendance = (checkedIn: boolean, time: string | null) => {
    if (!user) return;

    if (!checkedIn && attendanceState.startTime) {
      const start = new Date(attendanceState.startTime).getTime();
      const end = new Date().getTime();
      const diffMs = end - start;
      const hours = (diffMs / (1000 * 60 * 60)).toFixed(2);
      
      const newRecord: AttendanceRecord = {
        id: `ATT-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        date: new Date().toLocaleDateString(),
        checkIn: new Date(attendanceState.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        checkOut: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'PRESENT',
        locationType: 'ON-SITE',
        duration: `${hours}h`
      };
      
      setAttendanceLogs(prev => [newRecord, ...prev]);
      addToast(`Clocked out. Duration: ${hours}h.`, "INFO");
    } else if (checkedIn) {
      addToast(`Check-in successful. Welcome, ${user.name}.`, "SUCCESS");
    }

    const newState = { isCheckedIn: checkedIn, startTime: time };
    setAttendanceState(newState);
    localStorage.setItem('dayflow_attendance', JSON.stringify(newState));
  };

  const addToast = (message: string, type: Toast['type']) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const authContextValue = { user, login, logout, updateProfile };
  const appStateContextValue = { 
    employees, addEmployee,
    leaves, addLeave, updateLeaveStatus,
    attendanceLogs, attendanceState, setAttendance, 
    toasts, addToast, removeToast 
  };

  if (!user) {
    return (
      <AuthContext.Provider value={authContextValue}>
        <AppStateContext.Provider value={appStateContextValue}>
          <div className="bg-slate-50 min-h-screen">
            <AuthContainer />
          </div>
        </AppStateContext.Provider>
      </AuthContext.Provider>
    );
  }

  return (
    <AuthContext.Provider value={authContextValue}>
      <AppStateContext.Provider value={appStateContextValue}>
        <Router>
          <div className="flex h-screen overflow-hidden bg-slate-50 font-['Inter'] tracking-tight">
            <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
            
            <div className="flex flex-col flex-1 w-full h-full overflow-hidden transition-all duration-500 ease-in-out">
              <Header />
              
              <main className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
                <div className="max-w-7xl mx-auto space-y-6 pb-20 md:pb-8">
                  <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/directory" element={<EmployeeDirectory />} />
                    <Route path="/attendance" element={<Attendance />} />
                    <Route path="/leave" element={<LeaveManagement />} />
                    <Route path="/payroll" element={<Payroll />} />
                    <Route path="/helpdesk" element={<Helpdesk />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/roadmap" element={user.role === 'ADMIN' ? <Roadmap /> : <Navigate to="/403" />} />
                    <Route path="/architecture" element={user.role === 'ADMIN' ? <Architecture /> : <Navigate to="/403" />} />
                    <Route path="/403" element={<Unauthorized />} />
                    <Route path="*" element={<Navigate to="/dashboard" />} />
                  </Routes>
                </div>
              </main>
            </div>

            <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
              {toasts.map(toast => (
                <div 
                  key={toast.id} 
                  className={`pointer-events-auto px-6 py-4 rounded-2xl shadow-2xl border flex items-center gap-3 animate-in slide-in-from-right-10 duration-300 backdrop-blur-md ${
                    toast.type === 'SUCCESS' ? 'bg-emerald-500/90 border-emerald-400 text-white' :
                    toast.type === 'ERROR' ? 'bg-rose-500/90 border-rose-400 text-white' :
                    'bg-slate-900/90 border-slate-700 text-white'
                  }`}
                >
                  <span className="font-bold text-sm tracking-tight">{toast.message}</span>
                </div>
              ))}
            </div>
          </div>
        </Router>
      </AppStateContext.Provider>
    </AuthContext.Provider>
  );
};

const Unauthorized = () => (
  <div className="flex flex-col items-center justify-center h-96 text-center space-y-6 animate-in zoom-in-95">
    <div className="w-24 h-24 bg-rose-50 rounded-[2.5rem] flex items-center justify-center text-rose-500 text-5xl shadow-inner border border-rose-100">🚫</div>
    <div>
      <h1 className="text-4xl font-black text-slate-900 tracking-tighter">403: Restricted</h1>
      <p className="text-slate-500 max-w-sm mt-2 font-medium">This architectural blueprint is restricted to administrative personnel.</p>
    </div>
    <button 
      onClick={() => window.history.back()} 
      className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all hover:scale-105 active:scale-95"
    >
      Return to Safety
    </button>
  </div>
);

export default App;
