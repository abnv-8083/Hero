import React from 'react';

const ProgressBar = ({ total, completed }) => {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-8">
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Your Progress</h2>
          <p className="text-slate-500 text-sm font-medium">
            You finished {completed} of {total} routines today!
          </p>
        </div>
        <div className="text-3xl font-black text-primary-600">{percentage}%</div>
      </div>
      
      <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className="h-full bg-primary-500 transition-all duration-700 ease-out rounded-full shadow-inner"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
