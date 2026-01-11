import React, { useMemo } from 'react';
import { AreaChart, Area, BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Calendar } from 'lucide-react';

const AnalyticsWidgets = ({ routines }) => {
  const { activityData, dayOfWeekData } = useMemo(() => {
    // 1. Activity Trend (Last 30 Days)
    const today = new Date();
    const trend = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      let score = 0;
      routines.forEach(routine => {
        if (routine.completions?.includes(dateStr)) score++;
      });
      
      trend.push({
        date: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
        score: score,
        fullDate: dateStr
      });
    }

    // 2. Day of Week Performance
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayCounts = Array(7).fill(0);
    
    routines.forEach(routine => {
       routine.completions?.forEach(date => {
          const d = new Date(date);
          dayCounts[d.getDay()]++;
       });
    });

    const dowData = days.map((day, i) => ({
      name: day,
      count: dayCounts[i]
    }));

    return { activityData: trend, dayOfWeekData: dowData };
  }, [routines]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
      {/* Velocity Arc (Trend) */}
      <div className="neo-panel p-8 rounded-[2.5rem] relative overflow-hidden">
         <div className="flex justify-between items-start mb-8">
            <div>
               <h2 className="text-xs font-black text-white/40 tracking-[0.2em] uppercase flex items-center gap-2">
                 <Activity className="w-4 h-4 text-accent-neon" />
                 Velocity Arc
               </h2>
               <p className="text-[10px] text-white/30 mt-2">30-Day Completion Trend</p>
            </div>
         </div>
         <div className="h-[200px] w-full">
           <ResponsiveContainer width="100%" height="100%">
             <AreaChart data={activityData}>
               <defs>
                 <linearGradient id="colorScoreWidgets" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor="#00f2ff" stopOpacity={0.3}/>
                   <stop offset="95%" stopColor="#00f2ff" stopOpacity={0}/>
                 </linearGradient>
               </defs>
               <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
               <XAxis 
                 dataKey="date" 
                 stroke="#ffffff30" 
                 tick={{fill: '#ffffff50', fontSize: 10}} 
                 tickLine={false}
                 interval={6}
               />
               <YAxis hide />
               <Tooltip 
                 contentStyle={{ backgroundColor: '#0a0c14', border: '1px solid #ffffff10', borderRadius: '12px' }}
                 itemStyle={{ color: '#00f2ff', fontSize: '12px', fontWeight: 'bold' }}
                 labelStyle={{ color: '#ffffff50', fontSize: '10px' }}
               />
               <Area 
                 type="monotone" 
                 dataKey="score" 
                 stroke="#00f2ff" 
                 strokeWidth={3}
                 fillOpacity={1} 
                 fill="url(#colorScoreWidgets)" 
               />
             </AreaChart>
           </ResponsiveContainer>
         </div>
      </div>

      {/* Power Grid (Day of Week) */}
      <div className="neo-panel p-8 rounded-[2.5rem] relative overflow-hidden">
         <div className="flex justify-between items-start mb-8">
            <div>
               <h2 className="text-xs font-black text-white/40 tracking-[0.2em] uppercase flex items-center gap-2">
                 <Calendar className="w-4 h-4 text-primary-500" />
                 Power Grid
               </h2>
               <p className="text-[10px] text-white/30 mt-2">Consistency by Day of Week</p>
            </div>
         </div>
         <div className="h-[200px] w-full">
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={dayOfWeekData}>
               <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
               <XAxis 
                 dataKey="name" 
                 stroke="#ffffff30" 
                 tick={{fill: '#ffffff50', fontSize: 10}} 
                 tickLine={false}
               />
               <Tooltip 
                 cursor={{fill: '#ffffff05'}}
                 contentStyle={{ backgroundColor: '#0a0c14', border: '1px solid #ffffff10', borderRadius: '12px' }}
                 itemStyle={{ color: '#8b5cf6', fontSize: '12px', fontWeight: 'bold' }}
                 labelStyle={{ color: '#ffffff50', fontSize: '10px' }}
               />
               <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                 {dayOfWeekData.map((entry, index) => (
                   <Cell key={`cell-${index}`} fill={index === new Date().getDay() ? '#00f2ff' : '#8b5cf6'} />
                 ))}
               </Bar>
             </BarChart>
           </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
};

export default AnalyticsWidgets;
