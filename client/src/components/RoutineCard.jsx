import React from 'react';
import { Check, Flame, Trash2 } from 'lucide-react';

const RoutineCard = ({ routine, onToggle, onDelete }) => {
  const isCompletedToday = () => {
    if (!routine.lastCompletedDate) return false;
    const lastDate = new Date(routine.lastCompletedDate);
    const today = new Date();
    return (
      lastDate.getDate() === today.getDate() &&
      lastDate.getMonth() === today.getMonth() &&
      lastDate.getFullYear() === today.getFullYear()
    );
  };

  const completed = isCompletedToday();

  return (
    <div className={`p-4 rounded-xl border transition-all duration-300 flex items-center justify-between ${
      completed ? 'bg-primary-50 border-primary-200' : 'bg-white border-slate-200 hover:border-primary-300'
    }`}>
      <div className="flex flex-col">
        <h3 className={`font-semibold text-lg ${completed ? 'text-primary-800 line-through opacity-70' : 'text-slate-800'}`}>
          {routine.title}
        </h3>
        <div className="flex items-center gap-1.5 mt-1">
          <Flame className={`w-4 h-4 ${routine.streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-300'}`} />
          <span className="text-xs font-bold text-slate-500">{routine.streak} Day Streak</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onDelete(routine._id)}
          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 className="w-5 h-5" />
        </button>
        
        <button
          onClick={() => onToggle(routine._id)}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 transform ${
            completed 
              ? 'bg-primary-600 border-primary-600 text-white scale-110 shadow-lg shadow-primary-200' 
              : 'bg-white border-2 border-slate-200 text-transparent hover:border-primary-400 hover:bg-slate-50'
          }`}
        >
          <Check className={`w-6 h-6 transition-transform duration-500 ${completed ? 'scale-100' : 'scale-0'}`} />
        </button>
      </div>
    </div>
  );
};

export default RoutineCard;
