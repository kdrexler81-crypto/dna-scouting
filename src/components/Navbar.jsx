// src/components/Navbar.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu, X, Trophy, GraduationCap, Home, Shield, Users, Sparkles,
  LogOut, LayoutDashboard, Building, Lock, ExternalLink, Calendar, Settings
} from 'lucide-react';

export const Navbar = ({
  authRole,
  dbStatus,
  dashboardRoute,
  onOpenLogin,
  onLogout
}) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const goTo = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  const triggerLogin = (mode) => {
    setMenuOpen(false);
    onOpenLogin(mode);
  };

  const triggerLogout = () => {
    setMenuOpen(false);
    onLogout();
  };

  return (
    <>
      {/* Exact Footer-Matched Top Banner (bg-slate-950 + Pink Accent + Brand Gradient Menu) */}
      <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip box-border bg-slate-950 text-slate-300 shadow-md border-b border-slate-800 print:hidden">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 h-20 sm:h-24 xl:h-28 flex items-center justify-between gap-2 sm:gap-3 lg:gap-4 min-w-0 box-border">
          {/* Left: Responsive Brand Logo + Wordmark */}
          <button
            type="button"
            onClick={() => goTo('/')}
            className="flex items-center gap-2 sm:gap-3 text-left group min-w-0 flex-1 xl:flex-initial shrink overflow-hidden"
          >
            <img
              src="/DNA Logo.png"
              alt="DNA Flag Football Logo"
              className="h-9 sm:h-14 xl:h-20 w-auto object-contain shrink-0 transition-transform group-hover:scale-105"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div className="min-w-0 flex-1">
              <span className="block min-w-0 text-sm sm:text-lg xl:text-2xl font-extrabold uppercase tracking-wide text-white leading-none font-display truncate">
                DNA Flag <span className="text-[#d6336c]">Ratings</span>
              </span>
              <span className="hidden md:block text-[10px] xl:text-[11px] font-semibold tracking-[0.14em] uppercase text-slate-400 mt-1 truncate">
                Verified Girls&apos; Flag Recruiting
              </span>
            </div>
          </button>

          {/* Center: Clean Desktop Navigation (Compact Menu Drawer handles < 1280px cleanly) */}
          <nav className="hidden xl:flex items-center gap-4 2xl:gap-7 min-w-0 shrink">
            {[
              { label: 'Leaderboard', path: '/' },
              { label: 'College Directory', path: '/colleges' },
              { label: 'Camps', path: '/camps' },
              { label: 'Roster', path: '/roster' },
              { label: 'Features', path: '/about' },
            ].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => goTo(item.path)}
                className="text-[13px] 2xl:text-sm font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Dashboard + Account Settings (when signed in) + Brand Gradient Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            {authRole && (
              <>
                <button
                  type="button"
                  onClick={() => goTo(dashboardRoute)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 lg:px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold uppercase tracking-wider transition-colors border border-slate-800 shrink-0 whitespace-nowrap"
                >
                  <LayoutDashboard size={14} /> Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/account')}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-200 hover:text-white text-[11px] font-bold uppercase tracking-wider transition-colors border border-slate-800 shrink-0 whitespace-nowrap"
                  title="Account Settings"
                >
                  <Settings size={14} /> Account
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="px-3.5 sm:px-4 py-2 rounded-xl text-white hover:opacity-95 transition-opacity flex items-center gap-1.5 shadow-xs shrink-0 whitespace-nowrap"
              style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
              aria-label="Open navigation menu"
            >
              <span className="text-xs font-extrabold uppercase tracking-wider">Menu</span>
              <Menu size={16} className="text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Clean White Slide-Out Navigation Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />

          <div className="relative z-10 w-full max-w-xs bg-white text-slate-900 h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between p-6 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg font-extrabold tracking-tight">Navigation</span>
                  {dbStatus === 'LIVE SYNC' && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live Sync Active" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => goTo('/')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                >
                  <Home size={16} className="text-[#1c7ed6]" /> Home &amp; Leaderboard
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/colleges')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                >
                  <GraduationCap size={16} className="text-[#1c7ed6]" /> College Directory
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/camps')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                >
                  <Calendar size={16} className="text-[#d6336c]" /> Prospect Days &amp; Camps
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/roster')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                >
                  <Users size={16} className="text-slate-600" /> Official Roster
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/about')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                >
                  <Sparkles size={16} className="text-slate-600" /> Platform Features
                </button>
                <a
                  href="https://www.dnaflagfootball.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <Trophy size={16} className="text-slate-600" /> DNA Club &amp; Clinics
                  </span>
                  <ExternalLink size={13} className="text-slate-400" />
                </a>
              </nav>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-200 space-y-2.5">
              <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-400 px-1 mb-2">
                {authRole ? `Signed In (${authRole})` : 'Portal Access'}
              </span>

              {authRole ? (
                <>
                  <button
                    type="button"
                    onClick={() => goTo(dashboardRoute)}
                    className="w-full py-3 px-4 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
                    style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
                  >
                    <LayoutDashboard size={15} /> Go to Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo('/account')}
                    className="w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <Settings size={15} /> Account Settings
                  </button>
                  <button
                    type="button"
                    onClick={triggerLogout}
                    className="w-full py-3 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => triggerLogin('athlete_login')}
                    className="w-full py-2.5 px-4 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
                    style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
                  >
                    <Trophy size={14} /> Athlete Login
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerLogin('parent_login')}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <Shield size={14} className="text-emerald-600" /> Parent Login
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerLogin('recruiter_login')}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <Building size={14} className="text-[#1c7ed6]" /> College Scout Login
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerLogin('admin')}
                    className="w-full py-2 px-4 rounded-xl bg-transparent hover:bg-slate-100 text-slate-500 hover:text-slate-900 text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Lock size={13} /> Coach / Admin Login
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};