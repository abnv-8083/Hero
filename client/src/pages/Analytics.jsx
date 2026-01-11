import React, { useState, useEffect } from 'react';
import { getRoutines, getUser } from '../api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Cell } from 'recharts';
import { ArrowLeft, TrendingUp, Calendar, Zap, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Analytics = () => {
  const navigate = useNavigate();
  const [routines, setRoutines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activityData, setActivityData] = useState([]);
  const [dayOfWeekData, setDayOfWeekData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await getRoutines();
        setRoutines(data);
        processData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const processData = (data) => {
    // 1. Activity Trend (Last 30 Days)
    const today = new Date();
    const trend = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      let score = 0;
      data.forEach(routine => {
        if (routine.completions?.includes(dateStr)) score++;
      });
      
      trend.push({
        date: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
        score: score,
        fullDate: dateStr
      });
    }
    setActivityData(trend);

    // 2. Day of Week Performance
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayCounts = Array(7).fill(0);
    
    data.forEach(routine => {
       routine.completions?.forEach(date => {
          const d = new Date(date);
          dayCounts[d.getDay()]++;
       });
    });

    setDayOfWeekData(days.map((day, i) => ({
      name: day,
      count: dayCounts[i]
    })));
  };

  if (loading) return (
    <div className="min-h-screen stellar-bg flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-neon"></div>
    </div>
  );

  return (
    <div className="min-h-screen stellar-bg text-white p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header */}
        <header className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/')}
            className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all border border-white/5 group"
          >
            <ArrowLeft className="w-6 h-6 text-white/50 group-hover:text-white" />
          </button>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-glow">
              NEO ANALYTICS<span className="text-accent-neon">.</span>
            </h1>
            <p className="text-white/40 font-medium tracking-wide text-xs uppercase mt-1">
              Performance Metrics & Insights
            </p>
          </div>
        </header>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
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
             <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={activityData}>
                   <defs>
                     <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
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
                     interval={4}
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
                     fill="url(#colorScore)" 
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
             <div className="h-[300px] w-full">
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
      </div>
    </div>
  );
};

export default Analytics;
