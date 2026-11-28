// src/pages/AboutPage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, Lock, Edit3, TrendingUp, Compass, HeartHandshake,
  Building, ChevronRight, GraduationCap, Trophy, Key, CheckCircle2
} from 'lucide-react';

const STEPS = [
  {
    num: '01',
    icon: Trophy,
    title: 'Get Verified',
    desc: 'Compete at a DNA Clinic for laser-timed 40-yard dash, shuttle, L-drill, and skill testing.',
  },
  {
    num: '02',
    icon: Key,
    title: 'Claim & Customize',
    desc: 'Use your 6-digit family code to unlock her profile. Add Hudl film, GPA, and season stats anytime.',
  },
  {
    num: '03',
    icon: GraduationCap,
    title: 'Connect Safely',
    desc: 'Track verified .edu coach views, email 320+ programs in one click, and approve every message.',
  },
];

const FEATURES = [
  {
    icon: Lock,
    badge: 'Privacy Gate',
    title: 'Blurred to the Public',
    desc: 'Anonymous visitors only see her name, position, grad year, and DNA Score. Full times, GPA, and film stay locked to verified .edu coaches and your family.',
  },
  {
    icon: Edit3,
    badge: 'Self-Service',
    title: 'Trusted Data, Fresh Film',
    desc: 'Update her photo, GPA, Hudl highlights, and season stats anytime—while DNA locks her laser-timed clinic numbers so coaches know they are 100% real.',
  },
  {
    icon: TrendingUp,
    badge: 'Analytics',
    title: 'See Which Colleges View Her',
    desc: 'Get a live log of every verified .edu coach who opens her profile, complete with a one-click button to send a personalized follow-up.',
  },
  {
    icon: Compass,
    badge: '320+ Programs',
    title: 'College Match & 1-Click Email',
    desc: 'Match her DNA Score, GPA, and region against NCAA, NAIA, and JuCo programs, then launch pre-written recruiting emails in Gmail, Outlook, or Yahoo.',
  },
  {
    icon: HeartHandshake,
    badge: 'SafeSport Aligned',
    title: '100% Parent-Moderated Inbox',
    desc: 'Zero unsupervised DMs. Every inbound coach message and outbound athlete reply routes through your Parent Inbox for approval first.',
  },
  {
    icon: Building,
    badge: '.EDU Scout Portal',
    title: 'Built for College Recruiters',
    desc: 'Verified coaching staffs filter by DNA Score, speed, and GPA, compare up to 4 prospects side-by-side, and organize targets on recruiting boards.',
  },
];

export const AboutPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-24 animate-in fade-in">
      {/* 1. HERO */}
      <section className="bg-slate-50 border-b border-slate-200 pt-12 pb-16">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c7ed6] mb-3">
            <Shield size={13} /> Platform Features
          </span>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight text-slate-900 leading-[1.05] max-w-4xl mx-auto font-display">
            Verified Metrics.{' '}
            <span className="text-[#d6336c]">Direct College Access.</span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto mt-4 leading-relaxed">
            Everything your family needs to turn clinic testing into college flag football opportunities—with complete parent control over privacy and communication.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 mt-8">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-6 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-2 hover:opacity-95 transition-opacity shadow-sm"
              style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
            >
              Explore Leaderboard <ChevronRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/colleges')}
              className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition-colors"
            >
              <GraduationCap size={15} className="text-[#1c7ed6]" /> Browse 320+ Colleges
            </button>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS (3-STEP ROW) */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-16 pb-12">
        <div className="mb-8">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c7ed6]">
            How It Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            From Clinic Day to College Offers in 3 Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#1c7ed6] flex items-center justify-center shadow-2xs">
                      <Icon size={18} />
                    </div>
                    <span className="text-2xl font-extrabold text-slate-300 font-metric">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. CORE FEATURES (6-CARD GRID) */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#d6336c]">
            Built For Families &amp; Coaches
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            What You Get Inside DNA Flag Ratings
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white border border-slate-200 hover:border-[#1c7ed6]/50 hover:shadow-md rounded-2xl p-6 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 text-[#1c7ed6] flex items-center justify-center">
                    <Icon size={18} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 text-slate-600">
                    {feat.badge}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-2">
                  {feat.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. BOTTOM CTA */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-8">
        <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-12 text-center border border-slate-800">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400 mb-3">
            <CheckCircle2 size={13} /> Ready To Get Started?
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight font-display mb-3">
            Claim Your Daughter&apos;s Profile Today
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto mb-7 leading-relaxed">
            Have your 6-digit family code ready? Open <strong className="text-white">Menu</strong> in the top right, choose <strong className="text-white">Parent</strong> or <strong className="text-white">Athlete</strong>, and unlock her full recruiting dashboard.
          </p>
          <div className="flex flex-wrap justify-center gap-3.5">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-7 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white hover:opacity-95 transition-opacity"
              style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
            >
              Open Menu to Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/roster')}
              className="px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-extrabold uppercase tracking-wider transition-colors"
            >
              View Official Roster
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};