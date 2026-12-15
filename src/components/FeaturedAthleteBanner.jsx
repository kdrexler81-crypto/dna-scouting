// src/components/FeaturedAthleteBanner.jsx
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Shield, ArrowRight, Trophy, GraduationCap, MapPin } from 'lucide-react';

export const FeaturedAthleteBanner = ({ players = [], onSelect }) => {
  const navigate = useNavigate();

  // Pull ALL visible athletes tagged as featured (sorted by highest RushLine Score)
  const featuredPlayers = useMemo(() => {
    return players
      .filter((p) => p.isHidden !== true && Boolean(p.isFeatured || p.featured))
      .sort((a, b) => (Number(b.dnaScore) || 0) - (Number(a.dnaScore) || 0));
  }, [players]);

  if (featuredPlayers.length === 0) return null;

  const isMultiple = featuredPlayers.length > 1;

  return (
    <section className="max-w-[1600px] mx-auto px-3.5 sm:px-6 pt-8 sm:pt-10 pb-4">
      {/* Section Header */}
      <div className="mb-5 sm:mb-6">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c7ed6] flex items-center gap-1.5">
          <Sparkles size={13} /> {isMultiple ? 'Players of the Week' : 'Player of the Week'}
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-slate-900 mt-1">
          {isMultiple ? 'Featured Athletes' : 'Featured Athlete'}
        </h2>
      </div>

      {/* Vertical Portrait Tile Grid (Always stays vertical, up to 4 across on desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {featuredPlayers.map((player) => (
          <div
            key={player.id}
            onClick={() => (onSelect ? onSelect(player) : navigate(`/player/${player.id}`))}
            className="cursor-pointer group bg-white border border-slate-200 hover:border-[#1c7ed6]/60 hover:shadow-xl rounded-2xl overflow-hidden transition-all duration-300 flex flex-col shadow-xs"
          >
            {/* Large Prominent Portrait Photo */}
            <div className="relative aspect-[4/5] w-full bg-slate-950 overflow-hidden">
              <img
                src={
                  player.avatar ||
                  player.photo ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.name}`
                }
                alt={player.name}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />

              {/* Subtle Bottom Gradient for Prominent Name Readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/25 to-transparent" />

              {/* Top-Left: Verified Badge */}
              <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0B162C]/85 backdrop-blur-md border border-[#00E5FF]/40 text-[10px] font-bold uppercase tracking-wider text-white">
                <Shield size={11} className="text-[#00E5FF]" /> RushLine Verified
              </div>

              {/* Top-Right: Compact RushLine Score Pill */}
              <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md rounded-xl px-2.5 py-1.5 text-center shadow-sm border border-white">
                <span className="block text-[8px] font-extrabold uppercase tracking-wider text-slate-500 leading-none">
                  RushLine Score
                </span>
                <span className="text-lg font-extrabold text-[#d6336c] font-metric leading-tight">
                  {player.dnaScore || '0.0'}
                </span>
              </div>

              {/* Bottom Overlay: Large Prominent Name + Position/Class/State */}
              <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-none font-display drop-shadow-xs group-hover:text-blue-200 transition-colors">
                  {player.name}
                </h3>

                <div className="flex flex-wrap items-center gap-1.5 mt-2.5 text-[11px] font-bold text-slate-200">
                  <span className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/15">
                    <Trophy size={10} className="text-blue-300" />
                    {player.primaryPos || 'ATH'}
                    {player.secondaryPos ? ` / ${player.secondaryPos}` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/15 font-metric">
                    <GraduationCap size={10} className="text-slate-300" />
                    &apos;{String(player.gradYear || '').slice(-2) || 'N/A'}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/15">
                    <MapPin size={10} className="text-emerald-300" />
                    {player.state || 'NJ'}
                  </span>
                </div>
              </div>
            </div>

            {/* Clean Bottom Footer: Spotlight Blurb + View Profile */}
            <div className="p-4 bg-white flex flex-col justify-between gap-3 flex-1">
              <p className="text-xs font-medium text-slate-600 line-clamp-2 leading-relaxed">
                {player.featuredBlurb || player.spotlightNote || 'RushLine Verified Flag Football Prospect'}
              </p>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-900 group-hover:text-[#1c7ed6] transition-colors">
                  View Profile
                </span>
                <ArrowRight
                  size={14}
                  className="text-slate-400 group-hover:text-[#1c7ed6] group-hover:translate-x-0.5 transition-all"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};