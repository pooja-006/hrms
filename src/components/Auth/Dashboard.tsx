
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import StatCard from './StatCard';
import { useAuth, useAppState } from '../App';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { employees, leaves, attendanceState, setAttendance, attendanceLogs } = useAppState();
  const [hydrationStatus, setHydrationStatus] = useState<'loading' | 'ready'>('loading');
  const [elapsed, setElapsed] = useState('00:00:00');
  
  useEffect(() => {
    const timer = setTimeout(() => setHydrationStatus('ready'), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let interval: any;
    if (attendanceState.isCheckedIn && attendanceState.startTime) {
      interval = setInterval(() => {
        const start = new Date(attendanceState.startTime!).getTime();
        const now = new Date().getTime();
        const diff = now - start;
        const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
        const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
        const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
        setElapsed(`${h}:${m}:${s}`);
      }, 1000);
    } else {
      setElapsed('00:00:00');
    }
    return () => clearInterval(interval);
  }, [attendanceState]);

  if (!user || hydrationStatus === 'loading') {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="w-16 h-16 border-[6px] border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="text-slate-400 font-black text-xs uppercase tracking-widest animate-pulse font-mono tracking-tighter">Initializing Hub Matrix...</p>
      </div>
    );
  }

  const isManagement = user.role === 'ADMIN' || user.role === 'MANAGER';
  const attendanceData = [
    { name: 'Mon', present: 95 },
    { name: 'Tue', present: 98 },
    { name: 'Wed', present: 92 },
    { name: 'Thu', present: 96 },
    { name: 'Fri', present: 90 },
  ];

  const pendingApprovals = leaves.filter(l => l.status === 'PENDING');

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">
            {isManagement ? 'Control Hub' : 'Member Portal'}
          </h2>
          <div className="flex items-center gap-3 mt-3">
             <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100/50">
               <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
               <p className="text-[10px] font-black uppercase tracking-widest">System Online</p>
             </div>
             <p className="text-slate-400 text-xs font-bold tracking-tight uppercase tracking-widest">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-[2rem] border border-slate-200 shadow-xl flex items-center gap-8 group relative overflow-hidden ring-1 ring-slate-100">
           <div className="text-right pl-2">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 group-hover:text-indigo-600 transition-colors">Session Lock</p>
              <p className={`text-2xl font-mono font-black tracking-tighter ${attendanceState.isCheckedIn ? 'text-slate-900' : 'text-slate-300'}`}>{elapsed}</p>
           </div>
           <button 
             onClick={() => setAttendance(!attendanceState.isCheckedIn, attendanceState.isCheckedIn ? null : new Date().toISOString())}
             className={`px-7 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg active:scale-95 ${
               attendanceState.isCheckedIn 
               ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-rose-100' 
               : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200'
             }`}
           >
             {attendanceState.isCheckedIn ? 'Clock Out' : 'Check In'}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isManagement ? (
          <>
            <StatCard title="Personnel Count" value={employees.length.toString()} trend="+ New" icon="people" color="blue" />
            <StatCard title="Avg Presence" value="96.5%" trend="Optimal" icon="clock" color="emerald" />
            <StatCard title="Leave Queue" value={pendingApprovals.length.toString()} trend="Action Required" icon="calendar" color="amber" />
            <StatCard title="Infrastructure" value="SOC2" trend="Verified" icon="ticket" color="rose" />
          </>
        ) : (
          <>
            <StatCard title="Shift Volume" value="38.5h" trend="This Week" icon="clock" color="blue" />
            <StatCard title="Leave Pool" value="14 Days" trend="Banked" icon="calendar" color="emerald" />
            <StatCard title="Open Tickets" value="2" trend="Resolved" icon="ticket" color="amber" />
            <StatCard title="Appreciations" value="12" trend="New Recived" icon="people" color="rose" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm transition-all hover:shadow-2xl">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Presence Pulse</h3>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Utilization frequency for current division</p>
              </div>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: '900' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: '900' }} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)', padding: '20px' }}
                  />
                  <Bar dataKey="present" radius={[12, 12, 0, 0]} barSize={52}>
                    {attendanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.present > 92 ? '#4f46e5' : '#cbd5e1'} className="transition-all duration-500 hover:opacity-80" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Admin Live Dashboard Widget */}
          {isManagement && (
            <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm animate-in slide-in-from-bottom-8 duration-700">
               <div className="flex justify-between items-center mb-10">
                  <div>
                     <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Personnel Status Node</h3>
                     <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Live visibility board</p>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-2xl shadow-lg">
                     <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                     <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Active Matrix</span>
                  </div>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {employees.map((emp) => {
                    const isActive = emp.id === user.id ? attendanceState.isCheckedIn : Math.random() > 0.4;
                    return (
                      <div key={emp.id} className="flex items-center gap-4 p-5 rounded-[2rem] border border-slate-100 hover:bg-slate-50 transition-all group cursor-default">
                         <div className="relative">
                            <img src={emp.avatar} className="w-12 h-12 rounded-2xl bg-slate-100 border-2 border-white shadow-sm ring-1 ring-slate-100" />
                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${isActive ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-300'}`}></div>
                         </div>
                         <div className="flex-1 min-w-0">
                            <p className="text-sm font-black text-slate-900 truncate tracking-tight">{emp.name}</p>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-0.5">{emp.designation}</p>
                         </div>
                         <div className="text-right">
                            <p className={`text-[10px] font-black tracking-widest uppercase ${isActive ? 'text-indigo-600' : 'text-slate-300'}`}>{isActive ? 'Online' : 'Offline'}</p>
                         </div>
                      </div>
                    );
                  })}
               </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/20 rounded-bl-full -mr-16 -mt-16 group-hover:scale-125 transition-transform duration-700"></div>
             <div className="flex justify-between items-start mb-8">
               <div>
                  <p className="text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em] mb-2">Internal Protocol</p>
                  <h3 className="text-2xl font-black tracking-tighter">Security Briefing</h3>
               </div>
               <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-md">🔒</div>
             </div>
             <p className="text-slate-400 text-sm font-medium leading-relaxed mb-8">Monthly audit completed. All node endpoints are verified as SOC2 compliant.</p>
             <div className="flex -space-x-4">
               {employees.slice(0, 4).map((emp, i) => <img key={i} src={emp.avatar} className="w-12 h-12 rounded-full border-4 border-slate-900 ring-2 ring-white/10" />)}
               <div className="w-12 h-12 rounded-full bg-slate-800 border-4 border-slate-900 flex items-center justify-center text-[10px] font-black">+{employees.length - 4}</div>
             </div>
          </div>

          <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl relative overflow-hidden group hover:border-indigo-300 transition-all">
            <h3 className="text-xl font-black text-slate-900 mb-2 relative z-10">Daybot AI</h3>
            <p className="text-slate-500 text-sm mb-8 relative z-10 font-medium">Predictive turnover analytics and automated LOP calculations are active.</p>
            <button className="w-full py-4 bg-indigo-600 text-white rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-indigo-700 transition-all active:scale-95">
              Engage Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
