// src/components/HeroSlideshow.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';

export const HeroSlideshow = ({ onScrollToLeaderboard }) => {
  const navigate = useNavigate();

  return (
    <section
      data-testid="homepage-hero"
      className="relative w-full min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] py-16 sm:py-24 lg:py-28 overflow-hidden bg-[#0B162C] border-b border-[#112240]"
    >
      {/* Static RushLine Branded Background (text-free WebP) */}
      <img
        data-testid="homepage-hero-bg"
        src="/images/brand/hero-bg.webp"
        alt=""
        aria-hidden="true"
        width={1600}
        height={760}
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 z-0 w-full h-full object-cover object-center select-none pointer-events-none"
      />

      {/* Subtle Midnight Navy Scrim for WCAG AA Foreground Contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] bg-gradient-to-b from-[#071021]/65 via-[#0B162C]/45 to-[#071021]/80"
      />

      {/* Centered Native Hero Lockup, Subscript, Tagline & CTAs */}
      <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 flex flex-col items-center justify-center text-center">
        {/* Title + Tight Subscript Lockup */}
        <div className="flex flex-col items-center">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white leading-none font-display">
            RUSHLINE <span className="text-[#00E5FF]">RATINGS</span>
          </h1>
          <p
            data-testid="hero-subscript"
            className="mt-1 sm:mt-1.5 text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-cyan-300/90"
          >
            Powered by DNA Athletics
          </p>
        </div>

        {/* Deliberately Separated Tagline */}
        <p
          data-testid="hero-tagline"
          className="mt-4 sm:mt-5 text-base sm:text-xl font-medium text-slate-100 max-w-2xl leading-relaxed"
        >
          The Standard for Verified Flag Football Rankings &amp; Recruiting.
        </p>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 mt-7 sm:mt-8 w-full max-w-xs sm:max-w-none sm:w-auto">
          <button
            type="button"
            onClick={onScrollToLeaderboard}
            className="min-h-[44px] w-full sm:w-auto justify-center px-6 py-3 sm:py-3.5 rounded-xl bg-[#0E7490] hover:bg-[#0891B2] border border-[#00E5FF]/50 text-xs font-extrabold uppercase tracking-wider text-white inline-flex items-center gap-2 transition-colors shadow-lg cursor-pointer"
          >
            View Leaderboard <ArrowDown size={14} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/colleges')}
            className="min-h-[44px] w-full sm:w-auto justify-center px-6 py-3 sm:py-3.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            College Directory
          </button>
        </div>
      </div>
    </section>
  );
};