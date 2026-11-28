// src/components/HeroSlideshow.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, GraduationCap, ArrowDown } from 'lucide-react';

// Update these filenames if your 4 hero images in /public are named differently
const HERO_IMAGES = [
  '/hero/hero-1.jpg',
  '/hero/hero-2.jpg',
  '/hero/hero-3.jpg',
  '/hero/hero-4.jpg',
];

export const HeroSlideshow = ({ onScrollToLeaderboard }) => {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);

  // Silent autoscroll every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full h-[520px] sm:h-[600px] lg:h-[680px] overflow-hidden bg-slate-950">
      {/* Background Autoscrolling Slideshow with Slow Zoom-In */}
      {HERO_IMAGES.map((src, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={src}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={src}
              alt={`DNA Flag Football Action ${idx + 1}`}
              className={`w-full h-full object-cover object-center transition-transform duration-[7000ms] ease-out ${
                isActive ? 'scale-110' : 'scale-100'
              }`}
            />
          </div>
        );
      })}

      {/* Layered SheFlag-Style Gradient Shading */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-slate-950/90 via-slate-950/55 to-slate-950/35" />
      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/40" />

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