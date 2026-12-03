// src/components/Header.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

const displayFont = { fontFamily: "'Outfit', sans-serif" };

export const Header = () => {
  return (
    <header className="w-full max-w-full overflow-x-clip box-border bg-slate-900 text-white p-4 shadow-md sticky top-0 z-50 border-b border-slate-800">
      <div className="w-full max-w-[1600px] mx-auto flex justify-between items-center gap-4 min-w-0">
        {/* Logo / Home Link */}
        <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity min-w-0">
          <div className="p-2 bg-white/10 rounded-xl shrink-0">
            <Shield size={24} className="text-[#1c7ed6]" />
          </div>
          <span className="font-extrabold text-xl uppercase tracking-widest truncate" style={displayFont}>
            DNA Scouting
          </span>
        </Link>
        
        {/* Navigation Links */}
        <nav className="flex items-center gap-6 shrink-0">
          <Link to="/" className="text-xs font-bold uppercase tracking-widest text-slate-300 hover:text-white transition-colors">
            Hub
          </Link>
          <Link to="/roster" className="text-xs font-bold uppercase tracking-widest text-slate-300 hover:text-white transition-colors">
            Roster
          </Link>
        </nav>
      </div>
    </header>
  );
};