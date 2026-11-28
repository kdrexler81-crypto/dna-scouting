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
      {/* Nike-Inspired Crisp White Sticky Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200 print:hidden">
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
              <span className="block text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111111] leading-none">
                DNA Flag <span className="text-[#d6336c]">Ratings</span>
              </span>
              <span className="hidden sm:block text-xs font-semibold tracking-[0.18em] uppercase text-zinc-500 mt-1.5">
                Verified Girls&apos; Flag Recruiting
              </span>
            </div>
          </button>

          {/* Center: Clean Desktop Navigation Links */}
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
                className="text-sm font-semibold text-zinc-600 hover:text-[#111111] transition-colors"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Solid Black CTA + Minimal Menu Button */}
          <div className="flex items-center gap-3">
            {authRole ? (
              <button
                type="button"
                onClick={() => goTo(dashboardRoute)}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold text-white bg-[#111111] hover:bg-zinc-800 transition-colors"
              >
                <LayoutDashboard size={15} /> Dashboard
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold text-white bg-[#111111] hover:bg-zinc-800 transition-colors"
              >
                <Lock size={14} /> Portal Login
              </button>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="px-4 py-2.5 rounded-full bg-[#F5F5F5] hover:bg-zinc-200 text-[#111111] transition-colors flex items-center gap-2"
              aria-label="Open navigation menu"
            >
              <span className="text-xs font-bold uppercase tracking-wider">Menu</span>
              <Menu size={18} className="text-[#111111]" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Out Navigation Drawer (Light Theme) */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />

          <div className="relative z-10 w-full max-w-xs bg-white text-[#111111] h-full shadow-2xl border-l border-zinc-200 flex flex-col justify-between p-6 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg font-extrabold tracking-tight">Menu</span>
                  {dbStatus === 'LIVE SYNC' && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live Sync Active" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-2 rounded-full bg-[#F5F5F5] hover:bg-zinc-200 text-[#111111] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => goTo('/')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#F5F5F5] text-sm font-semibold text-[#111111] transition-colors text-left"
                >
                  <Home size={16} className="text-[#111111]" /> Home &amp; Leaderboard
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/colleges')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#F5F5F5] text-sm font-semibold text-[#111111] transition-colors text-left"
                >
                  <GraduationCap size={16} className="text-[#111111]" /> College Directory
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/roster')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#F5F5F5] text-sm font-semibold text-[#111111] transition-colors text-left"
                >
                  <Users size={16} className="text-[#111111]" /> Official Roster
                </button>
                <button
                  type="button"
                  onClick={() => goTo('/about')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[#F5F5F5] text-sm font-semibold text-[#111111] transition-colors text-left"
                >
                  <Sparkles size={16} className="text-[#111111]" /> Platform Features
                </button>
                <a
                  href="https://www.dnaflagfootball.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-[#F5F5F5] text-sm font-semibold text-[#111111] transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <Trophy size={16} className="text-[#111111]" /> DNA Club &amp; Clinics
                  </span>
                  <ExternalLink size={13} className="text-zinc-400" />
                </a>
              </nav>
            </div>

            <div className="pt-6 mt-6 border-t border-zinc-200 space-y-2.5">
              <span className="block text-[11px] font-bold uppercase tracking-widest text-zinc-400 px-1 mb-2">
                {authRole ? `Signed In (${authRole})` : 'Portal Access'}
              </span>

              {authRole ? (
                <>
                  <button
                    type="button"
                    onClick={() => goTo(dashboardRoute)}
                    className="w-full py-3 px-4 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <LayoutDashboard size={15} /> Go to Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={triggerLogout}
                    className="w-full py-3 px-4 rounded-full bg-[#F5F5F5] hover:bg-rose-50 text-rose-600 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => triggerLogin('athlete_login')}
                    className="w-full py-2.5 px-4 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <Trophy size={14} /> Athlete Login
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerLogin('parent_login')}
                    className="w-full py-2.5 px-4 rounded-full bg-[#F5F5F5] hover:bg-zinc-200 text-[#111111] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <Shield size={14} className="text-[#111111]" /> Parent Login
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerLogin('recruiter_login')}
                    className="w-full py-2.5 px-4 rounded-full bg-[#F5F5F5] hover:bg-zinc-200 text-[#111111] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <Building size={14} className="text-[#111111]" /> College Scout Login
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerLogin('admin')}
                    className="w-full py-2 px-4 rounded-full bg-transparent hover:bg-[#F5F5F5] text-zinc-500 hover:text-[#111111] text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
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