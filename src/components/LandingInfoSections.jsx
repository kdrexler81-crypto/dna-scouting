// src/components/LandingInfoSections.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, ArrowRight, Camera, ExternalLink
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useCollegeActions } from '../hooks/useCollegeActions';
import { CollegeTradingCard } from './CollegeTradingCard';
import { CoachEmailModal } from './CoachEmailModal';

// --- INSTAGRAM SETTINGS (Edit these anytime) ---
const INSTAGRAM_HANDLE = '@dna_girlsflagfootball';
const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/dna_girlsflagfootball/';
const BEHOLD_FEED_ID = 'hqxM0A49SqJJfyX5S1Vv';

const getTimestampMs = (school = {}) => {
  const raw = school.createdAt ?? school.addedAt ?? school.updatedAt ?? 0;
  if (raw && typeof raw.toMillis === 'function') return raw.toMillis();
  if (raw && typeof raw.seconds === 'number') return raw.seconds * 1000;
  return Number(raw) || 0;
};

export const LandingInfoSections = ({ colleges = [] }) => {
  const navigate = useNavigate();
  const { db, appId, authUser, authRole, players, playerPiiById, familyData, user } = useApp();
  const [emailModalSchool, setEmailModalSchool] = useState(null);

  const hasValidRole = ['admin', 'recruiter', 'scout', 'parent', 'athlete'].includes(authRole);
  const isLocked = !hasValidRole;

  const activeEmail = (familyData?.email || authUser?.email || user?.email || '').toLowerCase();
  const activeUid = authUser?.uid || familyData?.uid || null;
  const linkedPlayer = useMemo(() => {
    if (!['parent', 'athlete'].includes(authRole) || !Array.isArray(players)) return null;
    const matched =
      players.find(
        (p) =>
          (activeUid && (p.athleteUid === activeUid || p.guardianUid === activeUid)) ||
          (familyData?.athleteId && p.id === familyData.athleteId) ||
          Boolean(playerPiiById?.[p.id])
      ) || null;
    if (!matched) return null;
    const pii = playerPiiById?.[matched.id];
    return pii ? { ...matched, ...pii } : matched;
  }, [authRole, players, activeUid, familyData?.athleteId, playerPiiById]);

  const {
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

  useEffect(() => {
    if (window.__bhldScript) return;
    window.__bhldScript = true;
    const s = document.createElement('script');
    s.type = 'module';
    s.src = 'https://w.behold.so/widget.js';
    document.head.append(s);
  }, []);

  // Pull the 4 most recently added college programs
  const newestColleges = useMemo(() => {
    if (!Array.isArray(colleges) || colleges.length === 0) return [];
    return [...colleges]
      .sort((a, b) => {
        const diff = getTimestampMs(b) - getTimestampMs(a);
        if (diff !== 0) return diff;
        return String(b.id || '').localeCompare(String(a.id || ''));
      })
      .slice(0, 4);
  }, [colleges]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-3.5 sm:px-6 space-y-12 sm:space-y-16 pb-10 sm:pb-16 pt-2 sm:pt-4 overflow-x-clip box-border">
      {/* 1. RECENTLY ADDED COLLEGE PROGRAMS */}
      <section className="space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#1c7ed6] flex items-center gap-1.5">
              <GraduationCap size={14} /> National Program Directory
            </span>
            <h2 className="text-2xl sm:text-5xl font-extrabold tracking-tight leading-tight text-slate-900 mt-1.5">
              Recently Added College Programs
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('/colleges')}
            className="min-h-[44px] w-full sm:w-auto justify-center inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white bg-[#1c7ed6] hover:bg-[#1971c2] px-5 py-3 rounded-xl transition-colors shadow-xs self-stretch sm:self-auto"
          >
            Browse All <span className="font-metric">{colleges.length || '300+'}</span> Schools <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {newestColleges.map((school, idx) => (
            <CollegeTradingCard
              key={school.id || `${school.name}-${idx}`}
              school={school}
              isLocked={isLocked}
              starred={isTargetSchool(school.name)}
              savingTarget={savingTarget === school.name}
              canStar={Boolean(linkedPlayer)}
              onToggleStar={toggleTargetSchool}
              onReport={reportOutdatedSchool}
              onEmailClick={(s) => setEmailModalSchool(s)}
            />
          ))}
        </div>
      </section>

      {/* 2. LIVE FROM THE TURF (INSTAGRAM) */}
      <section className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-10 space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#d6336c] flex items-center gap-1.5">
              <Camera size={14} /> Live From The Turf
            </span>
            <h2 className="text-2xl sm:text-5xl font-extrabold tracking-tight leading-tight text-slate-900 mt-1.5">
              Follow DNA Flag Football
            </h2>
            <p className="text-xs font-semibold text-slate-500 mt-1 font-metric break-words">{INSTAGRAM_HANDLE}</p>
          </div>

          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noreferrer"
            className="min-h-[44px] w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-slate-900 hover:bg-[#1c7ed6] transition-colors self-stretch sm:self-auto"
          >
            <Camera size={15} /> Follow {INSTAGRAM_HANDLE} <ExternalLink size={13} />
          </a>
        </div>

        <div className="w-full overflow-hidden rounded-xl bg-white border border-slate-200 p-3 sm:p-4">
          <behold-widget feed-id={BEHOLD_FEED_ID}></behold-widget>
        </div>
      </section>

      {/* SHARED WEBMAIL LAUNCHER MODAL */}
      <CoachEmailModal
        college={emailModalSchool}
        athlete={linkedPlayer}
        onClose={() => setEmailModalSchool(null)}
      />
    </div>
  );
};