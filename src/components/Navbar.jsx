// src/components/Navbar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu, X, Trophy, GraduationCap, Home, Shield, Users,
  LogOut, LayoutDashboard, Building, Lock, Calendar, Settings, ChevronDown
} from 'lucide-react';

const FAMILIES_HUB_LINKS = [
  {
    label: 'For Athletes',
    desc: 'Verified combine profiles & 3-step setup',
    path: '/for-athletes',
  },
  {
    label: 'For Parents',
    desc: 'Cost clarity, privacy & recruiting facts',
    path: '/for-parents',
  },
];

const RECRUITING_GUIDE_LINKS = [
  {
    label: '4-Year Recruiting Timeline',
    path: '/guides/recruiting-timeline',
  },
  {
    label: 'Recruiting Film Guide',
    path: '/guides/film-guide',
  },
  {
    label: 'NCAA / NAIA / NJCAA Eligibility',
    path: '/guides/eligibility',
  },
  {
    label: 'Verification Standards',
    path: '/guides/verification-standards',
  },
];

export const Navbar = ({
  authRole,
  dbStatus,
  dashboardRoute,
  onOpenLogin,
  onLogout
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [familiesDropdownOpen, setFamiliesDropdownOpen] = useState(false);
  const [mobileFamiliesOpen, setMobileFamiliesOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false);
    setFamiliesDropdownOpen(false);
  }, [location.pathname]);

  // Escape key & outside-click dismissal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setFamiliesDropdownOpen(false);
        setMenuOpen(false);
      }
    };

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setFamiliesDropdownOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const goTo = (path) => {
    setMenuOpen(false);
    setFamiliesDropdownOpen(false);
    navigate(path);
  };

  const triggerLogin = (mode) => {
    setMenuOpen(false);
    setFamiliesDropdownOpen(false);
    onOpenLogin(mode);
  };

  const triggerLogout = () => {
    setMenuOpen(false);
    setFamiliesDropdownOpen(false);
    onLogout();
  };

  const isFamiliesActive =
    location.pathname === '/for-athletes' ||
    location.pathname === '/for-parents' ||
    location.pathname.startsWith('/guides/');

  return (
    <>
      {/* Exact Footer-Matched Top Banner (bg-slate-950 + Pink Accent + Brand Gradient Menu) */}
      <header className="sticky top-0 z-40 w-full max-w-full box-border bg-slate-950 text-slate-300 shadow-md border-b border-slate-800 print:hidden">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 h-20 sm:h-24 xl:h-28 flex items-center justify-between gap-2 sm:gap-3 lg:gap-4 min-w-0 box-border">
          {/* Left: Responsive Brand Logo + Wordmark */}
          <button
            type="button"
            onClick={() => goTo('/')}
            className="flex items-center gap-2 sm:gap-3 text-left group min-w-0 flex-1 xl:flex-initial shrink overflow-hidden"
          >
            <img
              src="/DNA Logo.png"
              alt="DNA Flag Ratings Logo"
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

          {/* Center: Option A 5-Item Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-5 2xl:gap-7 min-w-0 shrink"
          >
            <button
              type="button"
              onClick={() => goTo('/')}
              className={`text-[13px] 2xl:text-sm font-semibold transition-colors whitespace-nowrap ${
                location.pathname === '/' || location.pathname === '/leaderboard'
                  ? 'text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Leaderboard
            </button>

            <button
              type="button"
              onClick={() => goTo('/colleges')}
              className={`text-[13px] 2xl:text-sm font-semibold transition-colors whitespace-nowrap ${
                location.pathname === '/colleges'
                  ? 'text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              College Directory
            </button>

            <button
              type="button"
              onClick={() => goTo('/events')}
              className={`text-[13px] 2xl:text-sm font-semibold transition-colors whitespace-nowrap ${
                location.pathname.startsWith('/events')
                  ? 'text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Events
            </button>

            {/* Accessible Families & Athletes Dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={familiesDropdownOpen}
                aria-controls="families-athletes-menu"
                onClick={() => setFamiliesDropdownOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 text-[13px] 2xl:text-sm font-semibold transition-colors whitespace-nowrap ${
                  isFamiliesActive || familiesDropdownOpen
                    ? 'text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <span>Families &amp; Athletes</span>
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-150 ${
                    familiesDropdownOpen ? 'rotate-180 text-[#d6336c]' : 'text-slate-400'
                  }`}
                />
              </button>

              {familiesDropdownOpen && (
                <div
                  id="families-athletes-menu"
                  role="menu"
                  aria-label="Families and Athletes menu"
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-4 w-80 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 p-3 z-50"
                >
                  <div className="space-y-1 pb-2.5 border-b border-slate-100">
                    <span className="block px-3 pt-1 pb-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                      Role Hubs
                    </span>
                    {FAMILIES_HUB_LINKS.map((item) => (
                      <Link
                        key={item.path}
                        role="menuitem"
                        to={item.path}
                        onClick={() => setFamiliesDropdownOpen(false)}
                        className="block px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        <span className="block text-sm font-bold text-slate-900">
                          {item.label}
                        </span>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          {item.desc}
                        </span>
                      </Link>
                    ))}
                  </div>

                  <div className="space-y-0.5 pt-2.5">
                    <span className="block px-3 pt-0.5 pb-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1c7ed6]">
                      Recruiting Guides
                    </span>
                    {RECRUITING_GUIDE_LINKS.map((guide) => (
                      <Link
                        key={guide.path}
                        role="menuitem"
                        to={guide.path}
                        onClick={() => setFamiliesDropdownOpen(false)}
                        className="block px-3 py-2 rounded-xl hover:bg-slate-50 text-xs font-semibold text-slate-700 hover:text-[#1c7ed6] transition-colors"
                      >
                        {guide.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => goTo('/for-recruiters')}
              className={`text-[13px] 2xl:text-sm font-semibold transition-colors whitespace-nowrap ${
                location.pathname === '/for-recruiters'
                  ? 'text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              For Recruiters
            </button>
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
              aria-expanded={menuOpen}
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
        <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in" role="dialog" aria-modal="true" aria-label="Site navigation">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />

          <div className="relative z-10 w-full max-w-xs bg-white text-slate-900 h-full shadow-2xl border-l border-slate-200 flex flex-col justify-between p-5 sm:p-6 overflow-y-auto box-border">
            <div className="space-y-5">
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
                  aria-label="Close navigation menu"
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <nav aria-label="Mobile Navigation" className="space-y-1">
                <button
                  type="button"
                  onClick={() => goTo('/')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                >
                  <Home size={16} className="text-[#1c7ed6] shrink-0" /> Leaderboard
                </button>

                <button
                  type="button"
                  onClick={() => goTo('/colleges')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                >
                  <GraduationCap size={16} className="text-[#1c7ed6] shrink-0" /> College Directory
                </button>

                <button
                  type="button"
                  onClick={() => goTo('/events')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                >
                  <Calendar size={16} className="text-[#d6336c] shrink-0" /> Events
                </button>

                {/* Expandable Families & Athletes Accordion */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={mobileFamiliesOpen}
                    aria-controls="mobile-families-accordion"
                    onClick={() => setMobileFamiliesOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Users size={16} className="text-[#1c7ed6] shrink-0" />
                      <span className="truncate">Families &amp; Athletes</span>
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-slate-500 shrink-0 transition-transform duration-150 ${
                        mobileFamiliesOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {mobileFamiliesOpen && (
                    <div
                      id="mobile-families-accordion"
                      className="px-3 pb-3 pt-1 space-y-1 border-t border-slate-200/70 bg-white"
                    >
                      {FAMILIES_HUB_LINKS.map((item) => (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => goTo(item.path)}
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-xs font-bold text-slate-900 transition-colors"
                        >
                          {item.label}
                        </button>
                      ))}
                      <div className="pt-2 mt-1 border-t border-slate-100 space-y-0.5">
                        <span className="block px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                          Recruiting Guides
                        </span>
                        {RECRUITING_GUIDE_LINKS.map((guide) => (
                          <button
                            key={guide.path}
                            type="button"
                            onClick={() => goTo(guide.path)}
                            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 text-xs font-semibold text-slate-700 hover:text-[#1c7ed6] transition-colors"
                          >
                            {guide.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => goTo('/for-recruiters')}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 text-sm font-semibold text-slate-800 transition-colors text-left"
                >
                  <Building size={16} className="text-[#1c7ed6] shrink-0" /> For Recruiters
                </button>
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
