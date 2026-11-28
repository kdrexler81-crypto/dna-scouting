// src/components/HeroSlideshow.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, GraduationCap, ArrowDown } from 'lucide-react';

export const HeroSlideshow = ({ onScrollToLeaderboard }) => {
  const navigate = useNavigate();

  return (
    <section className="relative w-full h-[520px] sm:h-[600px] lg:h-[680px] overflow-hidden bg-slate-950">
      {/* Background Looping MP4 Video */}
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src="/hero-video.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      />

      {/* Dark Gradient Overlay for Crisp Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/35" />

      {/* Centered Hero Content */}
      <div className="relative z-10 h-full max-w-[1600px] mx-auto px-4 sm:px-6 flex flex-col items-center justify-center text-center">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-200 mb-5">
          Verified Girls&apos; Flag Football Recruiting
        </span>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white leading-[1.05] max-w-4xl font-display drop-shadow-sm">
          Verified Metrics.{' '}
          <span className="text-[#d6336c]">National Exposure.</span>
        </h1>

        <p className="text-sm sm:text-lg text-slate-200 max-w-2xl mt-4 leading-relaxed font-medium">
          Laser-timed clinic testing, verified DNA Scores, and a live national directory of collegiate women&apos;s flag football programs.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 mt-8">
          <button
            type="button"
            onClick={onScrollToLeaderboard}
            className="px-6 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-2 hover:opacity-95 transition-opacity shadow-lg"
            style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
          >
            <Trophy size={15} /> View Leaderboard <ArrowDown size={14} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/colleges')}
            className="px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition-colors"
          >
            <GraduationCap size={16} /> College Directory
          </button>
        </div>
      </div>
    </section>
  );
};