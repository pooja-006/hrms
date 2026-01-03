
import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  trend: string;
  icon: 'people' | 'clock' | 'calendar' | 'ticket';
  color: 'blue' | 'emerald' | 'amber' | 'rose';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, trend, icon, color }) => {
  const icons = {
    people: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
    clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    calendar: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    ticket: 'M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z'
  };

  const colors = {
    blue: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    amber: 'bg-amber-50 text-amber-600 ring-amber-100',
    rose: 'bg-rose-50 text-rose-600 ring-rose-100'
  };

  const isPositive = trend.includes('+') || trend.includes('Optimal') || trend.includes('Stable') || trend.includes('Verified');

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-indigo-200 group cursor-default">
      <div className="flex justify-between items-start mb-6">
        <div className={`p-4 rounded-2xl ring-4 ${colors[color]} group-hover:scale-110 transition-transform duration-500`}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={icons[icon]} />
          </svg>
        </div>
        <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border ${
          isPositive ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'
        }`}>
          {trend}
        </span>
      </div>
      <div>
        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-1 group-hover:text-indigo-600 transition-colors">{title}</p>
        <h4 className="text-4xl font-black text-slate-900 tracking-tighter group-hover:translate-x-1 transition-transform">{value}</h4>
      </div>
    </div>
  );
};

export default StatCard;
