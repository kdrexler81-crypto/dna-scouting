// src/pages/CollegeDirectory.jsx
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, MapPin, GraduationCap, Lock, Mail, User,
  ExternalLink, Building2, Filter, ArrowLeft, Eye, EyeOff, Star, Flag
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useColleges } from '../hooks/useColleges';
import { useCollegeActions } from '../hooks/useCollegeActions';
import { CollegeLogo } from '../components/CollegeLogo';

const DIVISIONS = [
  { value: 'All', label: 'All Divisions' },
  { value: 'NCAA DI', label: 'NCAA Division I' },
  { value: 'NCAA DII', label: 'NCAA Division II' },
  { value: 'NCAA DIII', label: 'NCAA Division III' },
  { value: 'NAIA', label: 'NAIA' },
  { value: 'NJCAA', label: 'NJCAA (JuCo)' },
  { value: '3C2A', label: '3C2A (Cali JuCo)' },
  { value: 'USCAA', label: 'USCAA' },
  { value: 'Club', label: 'Club' },
];

export const CollegeDirectory = ({ onBack }) => {
  const navigate = useNavigate();
  const { db, appId, isFirebaseActive, authRole, players, familyData, user } = useApp();
  const { colleges: COLLEGES_DB } = useColleges(db, appId, isFirebaseActive);

  // Find the logged-in family/athlete's linked player profile (for Target Schools)
  const activeEmail = (familyData?.email || user?.email || '').toLowerCase();
  const linkedPlayer = useMemo(() => {
    if (!activeEmail || !Array.isArray(players)) return null;
    return (
      players.find(
        (p) =>
          (p.guardianEmail || '').toLowerCase() === activeEmail ||
          (p.athleteEmail || '').toLowerCase() === activeEmail
      ) || null
    );
  }, [players, activeEmail]);

  const {
    targetSchools,
    isTargetSchool,
    toggleTargetSchool,
    reportOutdatedSchool,
    savingTarget
  } = useCollegeActions({
    db,
    appId,
    linkedPlayer,
    userEmail: activeEmail
  });

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('All');
  const [selectedState, setSelectedState] = useState('All');
  const [showTargetsOnly, setShowTargetsOnly] = useState(false);
  const [forceBlurPreview, setForceBlurPreview] = useState(false);

  // Same auth gate as ProfilePage.jsx
  const hasValidRole = ['admin', 'recruiter', 'scout', 'parent', 'athlete'].includes(authRole);
  const isLocked = !hasValidRole || forceBlurPreview;

  // Unique sorted states from live Firestore colleges
  const availableStates = useMemo(() => {
    const states = new Set(
      COLLEGES_DB.map((c) => (c.state || '').trim().toUpperCase()).filter(Boolean)
    );
    return ['All', ...Array.from(states).sort()];
  }, [COLLEGES_DB]);

  // Filtered & sorted list
  const filteredColleges = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return COLLEGES_DB.filter((c) => {
      const matchesSearch =
        !term ||
        (c.name || '').toLowerCase().includes(term) ||
        (c.state || '').toLowerCase().includes(term) ||
        (c.division || '').toLowerCase().includes(term);

      const matchesDiv =
        selectedDivision === 'All' ||
        new RegExp(`\\b${selectedDivision}\\b`, 'i').test(c.division || '');

      const matchesState =
        selectedState === 'All' ||
        (c.state || '').trim().toUpperCase() === selectedState;

      const matchesTarget = !showTargetsOnly || isTargetSchool(c.name);

      return matchesSearch && matchesDiv && matchesState && matchesTarget;
    }).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [COLLEGES_DB, searchTerm, selectedDivision, selectedState, showTargetsOnly, targetSchools]);

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-24 animate-in fade-in">
      {/* HEADER */}
      <div className="bg-slate-50 border-b border-slate-200 pt-8 pb-16">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              onClick={() => (onBack ? onBack() : navigate('/'))}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors text-xs font-bold uppercase tracking-wider"
            >
              <ArrowLeft size={15} /> Back to Hub
            </button>

            {hasValidRole && (
              <button
                onClick={() => setForceBlurPreview(!forceBlurPreview)}
                className={`text-xs font-bold px-3.5 py-2 rounded-xl border flex items-center gap-2 transition-colors ${
                  forceBlurPreview
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {forceBlurPreview ? (
                  <>
                    <Eye size={14} /> Exit Guest Preview
                  </>
                ) : (
                  <>
                    <EyeOff size={14} /> Preview Public Blur
                  </>
                )}
              </button>
            )}
          </div>

          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#1c7ed6] flex items-center gap-1.5 mb-2">
              <GraduationCap size={14} /> National Recruiting Directory
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-3">
              College Women&apos;s Flag Football Database
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Browse all <span className="font-metric font-bold text-slate-900">{COLLEGES_DB.length}</span> active and emerging collegiate women&apos;s flag football programs across NCAA, NAIA, and JuCo divisions. Direct coaching staff contact info is unlocked for verified DNA Families and Athletes.
            </p>
          </div>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm mb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Search */}
            <div className="md:col-span-5 relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search school or state..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 rounded-xl pl-11 pr-4 py-3 text-sm font-medium focus:outline-none focus:bg-white focus:border-[#1c7ed6]"
              />
            </div>

            {/* Division Filter */}
            <div className="md:col-span-4 flex items-center gap-2">
              <Filter size={15} className="text-slate-400 shrink-0 hidden sm:block" />
              <select
                value={selectedDivision}
                onChange={(e) => setSelectedDivision(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#1c7ed6]"
              >
                {DIVISIONS.map((div) => (
                  <option key={div.value} value={div.value}>
                    {div.label}
                  </option>
                ))}
              </select>
            </div>

            {/* State Filter */}
            <div className="md:col-span-3">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#1c7ed6]"
              >
                {availableStates.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All States' : st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100 text-xs font-medium text-slate-500">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Showing <span className="font-metric font-bold text-slate-900">{filteredColleges.length}</span> of{' '}
                <span className="font-metric font-bold text-slate-900">{COLLEGES_DB.length}</span> programs
              </span>

              {linkedPlayer && (
                <button
                  type="button"
                  onClick={() => setShowTargetsOnly(!showTargetsOnly)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-colors border ${
                    showTargetsOnly
                      ? 'bg-amber-400 text-slate-950 border-amber-400'
                      : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  <Star size={12} className={showTargetsOnly ? 'fill-slate-950' : 'fill-amber-500'} />
                  My Target Schools (<span className="font-metric">{targetSchools.length}</span>)
                </button>
              )}
            </div>

            {isLocked && (
              <span className="flex items-center gap-1.5 text-[#1c7ed6] font-semibold">
                <Lock size={13} /> Sign in via Menu to unlock Coach Names &amp; Emails
              </span>
            )}
          </div>
        </div>

        {/* COLLEGE CARDS GRID */}
        {filteredColleges.length === 0 ? (
          <div className="bg-slate-50 rounded-2xl p-12 text-center border border-slate-200">
            <Building2 size={36} className="mx-auto text-slate-400 mb-3" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              No Programs Match Your Filters
            </h3>
            <p className="text-xs text-slate-500">
              Try clearing your search or switching to All Divisions / All States.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredColleges.map((school, idx) => {
              const starred = isTargetSchool(school.name);
              return (
                <div
                  key={school.id || idx}
                  className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-[#1c7ed6]/50 hover:shadow-md flex flex-col justify-between transition-all shadow-xs"
                >
                  {/* PUBLIC TOP SECTION */}
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <span className="px-2.5 py-1 rounded-md bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider">
                        {school.division || 'College'}
                      </span>

                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-xs font-semibold text-slate-500 font-metric">
                          <MapPin size={12} className="text-[#1c7ed6]" />
                          {school.state || 'USA'}
                        </span>

                        {/* Star Target School Button */}
                        {linkedPlayer && (
                          <button
                            type="button"
                            onClick={() => toggleTargetSchool(school)}
                            disabled={savingTarget === school.name}
                            title={starred ? 'Remove from Target Schools' : 'Save to Target Schools'}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              starred
                                ? 'bg-amber-50 border-amber-300 text-amber-500'
                                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-500'
                            }`}
                          >
                            <Star size={14} className={starred ? 'fill-amber-400' : ''} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5 mb-5">
                      <CollegeLogo school={school} size="md" />
                      <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
                        {school.name}
                      </h2>
                    </div>
                  </div>

                  {/* GATED COACH CONTACT SECTION */}
                  <div className="relative rounded-xl bg-slate-50 border border-slate-200/80 p-4 mb-4 overflow-hidden">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Recruiting Staff Contact
                      </span>
                      {!isLocked && (
                        <button
                          type="button"
                          onClick={() => reportOutdatedSchool(school)}
                          title="Report outdated coach or email"
                          className="text-[10px] font-semibold text-slate-400 hover:text-[#d6336c] flex items-center gap-1 transition-colors"
                        >
                          <Flag size={10} /> Report
                        </button>
                      )}
                    </div>

                    <div
                      style={
                        isLocked
                          ? { filter: 'blur(6px)', WebkitFilter: 'blur(6px)' }
                          : {}
                      }
                      className={`space-y-2 text-xs font-semibold text-slate-700 ${
                        isLocked ? 'select-none pointer-events-none opacity-50' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <User size={13} className="text-slate-400 shrink-0" />
                        <span className="truncate">
                          {isLocked
                            ? 'Coach Alex Morgan'
                            : school.coach || 'Contact Athletics'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 truncate">
                        <Mail size={13} className="text-[#1c7ed6] shrink-0" />
                        {isLocked ? (
                          <span>coach@university.edu</span>
                        ) : school.email ? (
                          <a
                            href={`mailto:${school.email}`}
                            className="text-[#1c7ed6] hover:underline truncate"
                          >
                            {school.email}
                          </a>
                        ) : (
                          <span className="text-slate-400">Lookup Staff Directory</span>
                        )}
                      </div>
                    </div>

                    {/* Lock Overlay for Guests */}
                    {isLocked && (
                      <div className="absolute inset-0 bg-slate-200/50 backdrop-blur-[2px] flex flex-col items-center justify-center p-3 text-center">
                        <div className="bg-white px-3.5 py-2 rounded-lg border border-slate-200 shadow-xs flex items-center gap-2">
                          <Lock size={12} className="text-[#1c7ed6]" />
                          <span className="text-[11px] font-bold text-slate-800">
                            Login to Unlock Contact
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ACTION BUTTON */}
                  {isLocked ? (
                    <button
                      type="button"
                      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                    >
                      <Lock size={13} /> Portal Login to Contact
                    </button>
                  ) : school.email ? (
                    <a
                      href={`mailto:${school.email}`}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-[#1c7ed6] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                    >
                      <Mail size={13} /> Email Coaching Staff
                    </a>
                  ) : (
                    <a
                      href={`https://www.google.com/search?q=${encodeURIComponent(
                        `${school.name} women's flag football coach email staff directory`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                    >
                      Lookup Staff Directory <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};