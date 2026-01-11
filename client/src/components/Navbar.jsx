import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Check } from 'lucide-react';

const Navbar = () => {
  const { user, logoutUser } = useAuth();

  if (!user) return null;

  return (
    <nav className="bg-[#0a0c14]/80 sticky top-0 z-50 border-b border-white/5 px-6 py-5 flex justify-between items-center backdrop-blur-3xl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-600 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.25)] border border-primary-400/20">
          <Check className="text-white w-6 h-6 stroke-[4]" />
        </div>
        <div className="flex flex-col">
            <span className="font-black text-xl tracking-tighter text-white leading-none">HERO<span className="text-primary-500">.</span></span>
            <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.4em] mt-1 ml-0.5">Console v2.0</span>
        </div>
      </div>
      
      <div className="flex items-center gap-8">
        <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-white/5 rounded-2xl border border-white/5">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary-400 to-accent-neon flex items-center justify-center text-black text-[10px] font-black uppercase shadow-lg">
            {user.username.charAt(0)}
          </div>
          <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">
            Operator: {user.username}
          </span>
        </div>
        <button
          onClick={logoutUser}
          className="flex items-center gap-2 px-5 py-2.5 bg-white text-black hover:bg-white/90 rounded-2xl transition-all font-black text-[10px] uppercase tracking-wider shadow-[0_0_30px_rgba(255,255,255,0.1)] active:scale-95"
        >
          <LogOut className="w-3.5 h-3.5 stroke-[3]" />
          Disconnect
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
