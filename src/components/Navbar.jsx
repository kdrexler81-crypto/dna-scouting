// src/components/Navbar.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu, X, Trophy, GraduationCap, Home, Shield, Users, Sparkles,
  LogOut, LayoutDashboard, Building, Lock, ExternalLink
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
      {/* Brand Blue Sticky Top Banner */}
      <header className="sticky top-0 z-40 bg-[#1c7ed6] text-white shadow-md border-b border-white/15 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-24 sm:h-32 flex items-center justify-between gap-6">
          {/* Left: Enlarged Brand Logo + Wordmark */}
          <button
            type="button"
            onClick={() => goTo('/')}
            className="flex items-center gap-4 text-left group shrink-0"
          >
            <img
              src="/DNA Logo.png"
              alt="DNA Flag Football Logo"
              className="h-16 sm:h-24 w-auto object-contain transition-transform group-hover:scale-105"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div>
              <span className="block text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-none">
                DNA Flag Ratings
              </span>
              <span className="hidden sm:block text-xs font-semibold tracking-[0.16em] uppercase text-blue-100 mt-1.5">
                Verified Girls&apos; Flag Recruiting
              </span>
            </div>
          </button>

          {/* Center: Clean Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {[
              { label: 'Leaderboard', path: '/' },
              { label: 'College Directory', path: '/colleges' },
              { label: 'Roster', path: '/roster' },
              { label: 'Features', path: '/about' },
            ].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => goTo(item.path)}
                className="text-sm font-semibold text-white/90 hover:text-white transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Crisp White CTA + Menu Button */}
          <div className="flex items-center gap-3">
            {authRole ? (
              <button
                type="button"
                onClick={() => goTo(dashboardRoute)}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-[#0f2b5b] bg-white hover:bg-blue-50 transition-colors shadow-xs"
              >
                <LayoutDashboard size={15} /> Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-[#0f2b5b] bg-white hover:bg-blue-50 transition-colors shadow-xs"
              >
                <Lock size={14} /> Portal Login
              </button>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors flex items-center gap-2 border border-white/20"
              aria-label="Open navigation menu"
            >
              <span className="text-xs font-bold uppercase tracking-wider">Menu</span>
              <Menu size={18} className="text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Clean White Slide-Out Navigation Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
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
                    className="w-full py-3 px-4 rounded-xl bg-[#1c7ed6] hover:bg-[#1971c2] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <LayoutDashboard size={15} /> Go to Dashboard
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
                    className="w-full py-2.5 px-4 rounded-xl bg-[#1c7ed6] hover:bg-[#1971c2] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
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
<header className="sticky top-0 z-40 bg-[#0f2b5b]/85 backdrop-blur-md text-white shadow-md border-b border-white/15 print:hidden"></header>