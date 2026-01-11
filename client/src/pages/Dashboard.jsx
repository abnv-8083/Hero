import React, { useState, useEffect } from 'react';
import { getRoutines, addRoutine, toggleRoutine, deleteRoutine, getUser } from '../api';
import AnalyticsWidgets from '../components/AnalyticsWidgets';
import { Plus, Loader2, Check, Trash2, Zap, Sparkles, Trophy, CalendarDays, TrendingUp, Award, Shield } from 'lucide-react';
import confetti from 'canvas-confetti';

import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const [routines, setRoutines] = useState([]);
  const [newRoutine, setNewRoutine] = useState('');
  const [loading, setLoading] = useState(true);
  const [addingHabit, setAddingHabit] = useState(false);
  const [quote, setQuote] = useState('');
  const [userStats, setUserStats] = useState({ xp: 0, level: 1, totalCompletions: 0 });

  const quotes = [
    "Winning is a choice made every single day.",
    "Small gains compound into massive victories.",
    "Your potential is limited only by your consistency.",
    "The secret of your future is in your daily routine.",
    "Discipline equals freedom.",
    "Master your habits, master your life."
  ];

  const year = new Date().getFullYear();
  const month = new Date().getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = new Date().toLocaleString('default', { month: 'long' });

  useEffect(() => {
    const initData = async () => {
      try {
        const [routinesRes, userRes] = await Promise.all([getRoutines(), getUser()]);
        setRoutines(routinesRes.data);
        setUserStats(userRes.data.stats || { xp: 0, level: 1, totalCompletions: 0 });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    initData();
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  const fetchRoutines = async () => {
    try {
      const { data } = await getRoutines();
      setRoutines(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddHabit = async (e) => {
    e.preventDefault();
    if (!newRoutine.trim()) return;
    setAddingHabit(true);
    try {
      const { data } = await addRoutine({ title: newRoutine, goal: 30 });
      setRoutines([...routines, data]);
      setNewRoutine('');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#00f2ff']
      });
    } catch (err) {
      console.error(err);
    } finally {
      setAddingHabit(false);
    }
  };

  const handleToggleDay = async (id, day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    try {
      const targetRoutine = routines.find(r => r._id === id);
      const isCompleted = (targetRoutine.completions || []).includes(dateStr);
      let updatedCompletions = isCompleted
        ? targetRoutine.completions.filter(c => c !== dateStr)
        : [...(targetRoutine.completions || []), dateStr];
      
      setRoutines(routines.map(r => r._id === id ? { ...r, completions: updatedCompletions } : r));

      const { data } = await toggleRoutine(id, dateStr);
      
      // Update local stats from backend response if available
      if (data.userStats) {
        setUserStats(data.userStats);
        if (data.levelUp) {
          confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
            colors: ['#FFD700', '#FFA500', '#FF4500'] // Gold colors for Level Up
          });
          const levelSound = new Audio('https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3');
          levelSound.volume = 0.4;
          levelSound.play().catch(() => {});
        } else if (data.xpGained > 0) {
           // Small XP pop
           if (!isCompleted) {
              const sound = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');
              sound.volume = 0.2;
              sound.play().catch(() => {});
           }
        }
      }

    } catch (err) {
      console.error(err);
      fetchRoutines();
    }
  };

  const handleDeleteHabit = async (id) => {
    if (window.confirm('Are you sure you want to delete this directive? This action cannot be undone.')) {
      try {
        await deleteRoutine(id);
        // Optimistic removal
        setRoutines(routines.filter(r => r._id !== id));
      } catch (err) {
        console.error("Failed to delete routine:", err);
        fetchRoutines();
      }
    }
  };

  const getHeatLevel = (completions, day) => {
    if (!completions.includes(`${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`)) return 0;
    let density = 0;
    for (let i = 0; i < 7; i++) {
        const checkDay = day - i;
        if (checkDay < 1) break;
        const checkStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(checkDay).padStart(2, '0')}`;
        if (completions.includes(checkStr)) density++;
    }
    if (density === 7) return 4;
    if (density >= 5) return 3;
    if (density >= 3) return 2;
    return 1;
  };

  const calculateProgress = (routine) => {
    const completions = routine.completions || [];
    const monthlyCompletions = completions.filter(c => c.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)).length;
    const percentage = routine.goal > 0 ? Math.round((monthlyCompletions / routine.goal) * 100) : 0;
    return { monthlyCompletions, percentage };
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh]">
        <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
        <p className="text-white/40 font-black uppercase text-xs tracking-widest">System Booting...</p>
      </div>
    );
  }

  const getRank = (level) => {
    if (level >= 21) return 'Titan';
    if (level >= 11) return 'Archon';
    if (level >= 6) return 'Vanguard';
    return 'Rookie';
  };

  const xpToNext = userStats.level * 100;
  const xpPercentage = Math.min(100, Math.round((userStats.xp / xpToNext) * 100));

  return (
    <div className="stellar-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Neo Header */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
             <div className="px-3 py-1 bg-primary-600/20 rounded-full border border-primary-500/30 flex items-center gap-2">
               <Shield className="w-3 h-3 text-primary-400" />
               <span className="text-[10px] font-black text-primary-400 tracking-widest uppercase">
                 Rank: {getRank(userStats.level)}
               </span>
             </div>
             <div className="px-3 py-1 bg-white/5 rounded-full border border-white/5">
                <span className="text-[10px] font-black text-white/40 tracking-widest uppercase truncate max-w-[100px]">{monthName} {year}</span>
             </div>
          </div>
          <h1 className="text-6xl font-black text-white tracking-tighter text-glow">
            HERO<span className="text-primary-500 underline decoration-4 underline-offset-8">.</span>
          </h1>
          <p className="text-white/40 font-medium max-w-md italic border-l-2 border-white/10 pl-4">
             "{quote}"
          </p>
        </div>

        {/* RPG Stats Panel */}
        <div className="neo-panel p-8 rounded-[3rem] min-w-[350px] overflow-hidden group relative">
          <div className="absolute top-[-20px] right-[-20px] opacity-10 group-hover:scale-110 transition-transform">
            <Trophy className="w-24 h-24 text-white" />
          </div>
          <div className="space-y-6 relative z-10">
            <div className="flex justify-between items-end">
              <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Current Level</span>
              <span className="text-5xl font-black text-glow text-accent-neon">{userStats.level}</span>
            </div>
            
            <div className="space-y-2">
               <div className="flex justify-between text-[9px] font-black text-white/50 uppercase tracking-widest">
                  <span>XP: {userStats.xp} / {xpToNext}</span>
                  <span>{xpPercentage}%</span>
               </div>
               <div className="w-full h-4 bg-white/5 rounded-full p-1 border border-white/5 relative overflow-hidden">
                 <div 
                   className="h-full bg-gradient-to-r from-primary-600 to-accent-neon rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(0,242,255,0.3)] relative z-10"
                   style={{ width: `${xpPercentage}%` }}
                 />
                 {/* Animated shine effect on bar */}
                 <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
               </div>
            </div>

            <div className="flex justify-between items-center text-[9px] font-black text-white/40 uppercase pt-2 border-t border-white/5">
              <div className="flex items-center gap-2">
                 <Zap className="w-3 h-3 text-accent-yellow" />
                 <span>Total Reps: {userStats.totalCompletions}</span>
              </div>
              <span className="text-primary-400">Class: {getRank(userStats.level)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-3 space-y-8">
           <div className="flex items-center justify-between border-b border-white/5 pb-4 px-2">
              <h2 className="text-xs font-black text-white tracking-[0.3em] uppercase flex items-center gap-3">
                <CalendarDays className="w-4 h-4 text-primary-500" />
                Active Directives
              </h2>
              <div className="flex items-center gap-2 text-[8px] font-black text-white/20 uppercase tracking-widest">
                  Intensity: {[0, 1, 2, 3, 4].map(l => <div key={l} className={`w-2 h-2 rounded-[2px] bubble-heat-${l}`}></div>)}
              </div>
           </div>

           <div className="space-y-4">
             {routines.map((routine) => {
               const { percentage } = calculateProgress(routine);
               return (
                 <div key={routine._id} className="neo-panel rounded-[2.5rem] p-8 group hover:bg-white/5 border-none shadow-none ring-1 ring-white/5">
                   <div className="flex flex-col md:flex-row md:items-center gap-10">
                     <div className="md:w-1/4 space-y-3">
                        <div className="flex items-center justify-between">
                           <h3 className="text-xs font-black text-white tracking-widest uppercase truncate">{routine.title}</h3>
                           <button onClick={() => handleDeleteHabit(routine._id)} className="md:hidden text-white/20 hover:text-accent-rose"><Trash2 className="w-4 h-4" /></button>
                        </div>
                        <div className="flex flex-col gap-1.5">
                           <div className="flex justify-between text-[8px] font-black text-white/40 uppercase tracking-widest">
                              <span>Health</span>
                              <span>{percentage}%</span>
                           </div>
                           <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-primary-500" style={{ width: `${percentage}%` }} />
                           </div>
                        </div>
                     </div>

                     <div className="flex-1 overflow-x-auto pb-4 scrollbar-custom">
                        <div className="flex gap-2 min-w-max px-2">
                           {Array.from({ length: daysInMonth }).map((_, i) => {
                             const day = i + 1;
                             const heat = getHeatLevel(routine.completions || [], day);
                             return (
                               <button
                                 key={day}
                                 onClick={() => handleToggleDay(routine._id, day)}
                                 className={`
                                   w-9 h-9 shrink-0 rounded-xl transition-all duration-300 flex flex-col items-center justify-center text-[9px] font-black
                                   ${heat > 0 ? 'bubble-heat-' + heat : 'bubble-heat-0'}
                                 `}
                               >
                                  {heat === 4 ? <Sparkles className="w-3.5 h-3.5" /> : day}
                               </button>
                             );
                           })}
                        </div>
                     </div>

                     <button onClick={() => handleDeleteHabit(routine._id)} className="hidden md:flex p-4 rounded-2xl bg-white/5 text-white/20 hover:bg-accent-rose/10 hover:text-accent-rose transition-all">
                        <Trash2 className="w-5 h-5" />
                     </button>
                   </div>
                 </div>
               );
             })}
           </div>

           {/* Embedded Analytics */}
           <AnalyticsWidgets routines={routines} />
           
        </div>

        {/* Action Panel */}
        <aside className="space-y-10">
           <div className="neo-panel p-10 rounded-[3rem] bg-aurora border-none shadow-[0_0_40px_rgba(139,92,246,0.2)]">
              <h3 className="text-black font-black uppercase text-[10px] tracking-widest mb-8 flex items-center gap-2">
                 <Plus className="w-4 h-4 stroke-[3]" />
                 Neural Input
              </h3>
              <form onSubmit={handleAddHabit} className="space-y-6">
                 <input 
                    type="text" 
                    placeholder="DEFINE OBJECTIVE..." 
                    value={newRoutine}
                    onChange={(e) => setNewRoutine(e.target.value)}
                    className="w-full bg-black/10 border-b-2 border-black/20 text-black placeholder-black/30 focus:outline-none focus:border-black/50 py-3 font-black text-xs uppercase tracking-widest transition-all"
                 />
                 <button className="w-full py-4 bg-black text-white font-black uppercase text-[10px] tracking-[0.2em] rounded-2xl hover:bg-black/90 active:scale-95 transition-all">
                    Initialize
                 </button>
              </form>
           </div>

           {/* System Insights (Top 3) */}
           <div className="neo-panel p-10 rounded-[3rem]">
              <h3 className="text-white/40 font-black uppercase text-[9px] tracking-widest mb-10 flex items-center gap-2 border-b border-white/5 pb-4">
                 <TrendingUp className="w-4 h-4" />
                 SYSTEM INSIGHTS
              </h3>
              <div className="space-y-8">
                 {routines.slice(0, 3).map((r, i) => {
                    const { percentage } = calculateProgress(r);
                    return (
                      <div key={r._id} className="space-y-4">
                         <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                            <span className="text-white/60 truncate max-w-[120px]">{i+1}. {r.title}</span>
                            <span className="text-accent-neon">{percentage}%</span>
                         </div>
                         <div className="w-full h-1.5 bg-white/5 rounded-full">
                            <div className={`h-full rounded-full transition-all duration-1000 ${percentage > 80 ? 'bg-accent-neon shadow-[0_0_10px_rgba(0,242,255,0.4)]' : 'bg-primary-500'}`} style={{ width: `${percentage}%` }} />
                         </div>
                      </div>
                    )
                 })}
              </div>
           </div>
        </aside>
      </div>
      </div>
    </div>
  );
};

export default Dashboard;
