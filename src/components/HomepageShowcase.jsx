// src/components/HomepageShowcase.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap, Shield, Video, Sparkles, Compass, Link2,
  ArrowRight, Trophy, GraduationCap, Globe, Flame
} from 'lucide-react';

const LANDSCAPE_STATS = [
  {
    icon: GraduationCap,
    value: 'NCAA',
    label: 'Emerging Sport',
    sub: 'Added Jan 2026 • Championship vote ahead',
    accent: 'text-[#1c7ed6]',
    bg: 'bg-blue-50 border-blue-100',
  },
  {
    icon: Trophy,
    value: '2027',
    label: 'First NAIA Nat’l Champ',
    sub: '80+ NAIA programs offering scholarships now',
    accent: 'text-[#d6336c]',
    bg: 'bg-pink-50 border-pink-100',
  },
  {
    icon: Flame,
    value: '320+',
    label: 'Tracked College Programs',
    sub: 'NCAA DI–DIII, NAIA, NJCAA & 3C2A directory',
    accent: 'text-emerald-600',
    bg: 'bg-emerald-50 border-emerald-100',
  },
  {
    icon: Globe,
    value: 'LA 2028',
    label: 'Olympic Debut',
    sub: 'Fastest-growing girls sport in America',
    accent: 'text-violet-600',
    bg: 'bg-violet-50 border-violet-100',
  },
];

const FEATURE_CARDS = [
  {
    icon: Zap,
    title: 'Laser-Verified DNA Score',
    desc: 'Electronic 40-yard dash, shuttle, and skill ratings scaled by age—never self-reported.',
    color: 'text-[#1c7ed6] bg-blue-50 border-blue-100',
  },
  {
    icon: Shield,
    title: '100% Parent-Safe Inbox',
    desc: 'Verified .edu coaches message your daughter only after a parent approves every thread.',
    color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  },
  {
    icon: Video,
    title: 'Playable Instagram Reels',
    desc: 'Pin up to 3 public highlight Reels directly on her profile right alongside her Hudl tape.',
    color: 'text-[#d6336c] bg-pink-50 border-pink-100',
  },
  {
    icon: Sparkles,
    title: '8-Step Pro Graphic Studio',
    desc: 'Create commitment, offer, and profile cards with AI cutouts and a scannable QR code.',
    color: 'text-violet-600 bg-violet-50 border-violet-100',
  },
  {
    icon: Compass,
    title: 'College Match & 1-Click Email',
    desc: 'Match her DNA Score and GPA to 320+ programs and pitch coaches in one click.',
    color: 'text-amber-600 bg-amber-50 border-amber-100',
  },
  {
    icon: Link2,
    title: 'One Profile. Every Link.',
    desc: 'Hudl, MaxPreps, NCSA, X, and verified clinic metrics—all in one shareable link.',
    color: 'text-slate-800 bg-slate-100 border-slate-200',
  },
];

const GRAPHIC_STEPS = [
  '1. Add your details',
  '2. Add your photo',
  '3. Remove background (AI)',
  '4. Add logo + QR code',
  '5. Choose school colors',
  '6. Pick pro background',
  '7. Customize headline',
  '8. Adjust & download HD',
];

export const HomepageShowcase = ({ collegeCount }) => {
  const navigate = useNavigate();

  const stats = LANDSCAPE_STATS.map((item) =>
    item.label === 'Tracked College Programs' && Number(collegeCount) > 0
      ? { ...item, value: `${collegeCount}+` }
      : item
  );

  return (
    <div className="space-y-12 mt-14 mb-8">
      {/* BAND 1: THE SPORT IS EXPLODING */}
      <section className="bg-slate-50 border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="min-w-0">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#d6336c]">
              The Landscape
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight leading-tight text-slate-900 font-display mt-1">
              Women’s Flag Football Is Exploding. Be Verified.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/colleges')}
            className="self-start md:self-auto inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1c7ed6] hover:text-slate-900 transition-colors"
          >
            Browse College Directory <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-5 shadow-2xs flex flex-col justify-between min-w-0"
              >
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center mb-3 sm:mb-4 ${s.bg} ${s.accent}`}>
                  <Icon size={17} />
                </div>
                <div className="min-w-0">
                  <div className={`text-2xl sm:text-3xl font-extrabold font-display tracking-tight ${s.accent}`}>
                    {s.value}
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-tight mt-0.5 break-words">
                    {s.label}
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-1 leading-snug">
                    {s.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* BAND 2: BUILT DIFFERENT FOR FLAG (6-CARD PUNCHY GRID) */}
      <section>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1c7ed6]">
              Why DNA Flag Ratings
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-slate-900 font-display mt-1">
              Built Different for Flag Recruiting
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/about')}
            className="self-start md:self-auto inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 hover:text-slate-900 transition-colors"
          >
            See All Features <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-4 sm:p-6 transition-all shadow-2xs"
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${card.color}`}>
                  <Icon size={18} />
                </div>
                <h3 className="text-base font-extrabold uppercase tracking-tight text-slate-900 font-display">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-600 font-medium mt-1.5 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* BAND 3: 8-STEP PRO GRAPHIC STUDIO TEASER */}
      <section className="bg-slate-950 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-10 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#1c7ed6] via-violet-500 to-[#d6336c]" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-5 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#38bdf8] mb-2">
              <Sparkles size={13} /> Free Inside Athlete Locker Room
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight font-display leading-tight sm:leading-[1.05]">
              8 Steps. Zero Design Skills. Pro Graphics.
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
              Build commitment announcements, offer graphics, and verified DNA profile cards with 1-click AI background removal and a scannable QR code—ready for Instagram and X.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 mt-6">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="min-h-[44px] w-full sm:w-auto justify-center px-5 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white inline-flex items-center gap-2 hover:opacity-95 transition-opacity shadow-md"
                style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
              >
                Sign In to Open Studio <ArrowRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="min-h-[44px] w-full sm:w-auto justify-center px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-200 bg-white/10 hover:bg-white/15 border border-white/15 transition-colors text-center"
              >
                How It Works
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {GRAPHIC_STEPS.map((label) => (
              <div
                key={label}
                className="bg-white/5 border border-white/10 rounded-xl p-3.5 text-xs font-bold text-slate-100 leading-snug"
              >
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};