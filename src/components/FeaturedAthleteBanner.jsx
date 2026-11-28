// src/components/FeaturedAthleteBanner.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Trophy, GraduationCap, MapPin, Shield, ArrowRight } from 'lucide-react';

export const FeaturedAthleteBanner = ({ players = [] }) => {
  const navigate = useNavigate();

  const featured = [...players]
    .filter((p) => p.featured === true)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0];

  if (!featured) return null;

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-14 pb-4 animate-in fade-in">
      {/* Section Header */}
      <div className="mb-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1c7ed6] flex items-center gap-1.5">
          <Sparkles size={13} /> Player of the Week
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] mt-1.5">
          Featured Athlete Spotlight
        </h2>
      </div>

      {/* Spotlight Card */}
      <div className="rounded-2xl bg-[#F5F5F5] border border-zinc-200/80 p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8">
        {/* Athlete Photo */}
        <div className="relative shrink-0">
          <img
            src={
              featured.avatar ||
              featured.photo ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${featured.name}`
            }
            alt={featured.name}
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-2 border-white shadow-sm bg-white"
          />
          <div
            className="absolute -bottom-1 -right-1 bg-[#1c7ed6] text-white p-1.5 rounded-full border-4 border-[#F5F5F5]"
            title="Verified DNA Prospect"
          >
            <Shield size={13} />
          </div>
        </div>

        {/* Center Details */}
        <div className="flex-1 text-center md:text-left min-w-0">
          <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#111111] mb-3 truncate">
            {featured.name}
          </h3>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-[#111111] text-xs font-semibold mb-3">
            <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-zinc-200">
              <Trophy size={13} className="text-[#111111]" />
              {featured.primaryPos || 'ATH'}
              {featured.secondaryPos ? ` / ${featured.secondaryPos}` : ''}
            </span>
            <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-zinc-200 font-metric">
              <GraduationCap size={13} className="text-[#111111]" />
              Class of {featured.gradYear || 'N/A'}
            </span>
            <span className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-zinc-200">
              <MapPin size={13} className="text-[#111111]" />
              {featured.state || 'NJ'}
            </span>
          </div>

          {(featured.featuredBlurb || featured.scoutNotes) && (
            <p className="text-sm text-zinc-600 line-clamp-2 max-w-2xl leading-relaxed">
              {featured.featuredBlurb || featured.scoutNotes}
            </p>
          )}
        </div>

        {/* Right Side: DNA Score + CTA */}
        <div className="flex flex-row md:flex-col items-center gap-4 shrink-0">
          <div className="bg-white border border-zinc-200 px-6 py-3.5 rounded-xl text-center min-w-[130px]">
            <span className="block text-[10px] font-bold text-zinc-500 uppercase tracking-[0.18em]">
              DNA Score
            </span>
            <span className="text-3xl sm:text-4xl font-bold text-[#d6336c] font-metric">
              {featured.dnaScore || '0.0'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/player/${featured.id}`)}
            className="px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#111111] hover:bg-zinc-800 flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            View Profile <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};