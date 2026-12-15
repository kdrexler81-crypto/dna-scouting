// src/components/Header.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { RushLineWordmark } from './BrandMark';

export const Header = () => {
  return (
    <header className="w-full max-w-full overflow-x-clip box-border bg-[#0B162C] text-white p-4 shadow-md sticky top-0 z-50 border-b border-[#112240]">
      <div className="w-full max-w-[1600px] mx-auto flex justify-between items-center gap-4 min-w-0">
        {/* Logo / Home Link */}
        <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity min-w-0">
          <RushLineWordmark theme="dark" size="md" />
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center gap-6 shrink-0">
          <Link to="/" className="text-xs font-bold uppercase tracking-widest text-slate-300 hover:text-white transition-colors">
            Leaderboard
          </Link>
          <Link to="/colleges" className="text-xs font-bold uppercase tracking-widest text-slate-300 hover:text-white transition-colors">
            Colleges
          </Link>
        </nav>
      </div>
    </header>
  );
};