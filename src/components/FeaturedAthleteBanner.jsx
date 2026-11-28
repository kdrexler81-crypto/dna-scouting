// src/components/FeaturedAthleteBanner.jsx
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Shield, ArrowRight, Trophy, GraduationCap, MapPin } from 'lucide-react';

export const FeaturedAthleteBanner = ({ players = [] }) => {
  const navigate = useNavigate();

  // Pull ALL athletes tagged as featured (sorted by highest DNA Score)
  const featuredPlayers = useMemo(() => {
    return players
      .filter((p) => Boolean(p.isFeatured || p.featured))
      .sort((a, b) => (Number(b.dnaScore) || 0) - (Number(a.dnaScore) || 0));
  }, [players]);

  if (featuredPlayers.length === 0) return null;

  const isMultiple = featuredPlayers.length > 1;

  // Responsive grid that stays compact whether you tag 1, 2, or 3+ athletes
  const gridClass =
    featuredPlayers.length === 1
      ? 'grid-cols-1 max-w-2xl'
      : featuredPlayers.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <section className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-10 pb-2">
      {/* Section Header */}
      <div className="mb-4">
        <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c7ed6] flex items-center gap-1.5">
          <Sparkles size={13} /> {isMultiple ? 'Players of the Week' : 'Player of the Week'}
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
          {isMultiple ? 'Featured Athlete Spotlights' : 'Featured Athlete Spotlight'}
        </h2>
      </div>

      {/* Condensed Featured Cards Grid */}
      <div className={`grid ${gridClass} gap-4`}>
        {featuredPlayers.map((player) => (
          <div
            key={player.id}
            onClick={() => navigate(`/profile/${player.id}`)}
            className="cursor-pointer group bg-slate-50 hover:bg-white border border-slate-200 hover:border-[#1c7ed6]/50 hover:shadow-md rounded-2xl p-4 sm:p-5 transition-all flex flex-col justify-between gap-3.5 shadow-2xs"
          >
            {/* Top Row: Avatar + Identity + Compact DNA Score */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src={
                      player.avatar ||
                      player.photo ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.name}`
                    }
                    alt={player.name}
                    className="w-14 h-14 rounded-full border-2 border-white shadow-xs object-cover bg-white"
                  />
                  <div
                    className="absolute -bottom-0.5 -right-0.5 bg-[#1c7ed6] text-white p-1 rounded-full border-2 border-slate-50"
                    title="Verified DNA Athlete"
                  >
                    <Shield size={10} />
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold text-slate-900 truncate group-hover:text-[#1c7ed6] transition-colors leading-tight">
                    {player.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      <Trophy size={10} className="text-[#1c7ed6]" />
                      {player.primaryPos || 'ATH'}
                      {player.secondaryPos ? ` / ${player.secondaryPos}` : ''}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-md border border-slate-200 font-metric">
                      <GraduationCap size={10} className="text-slate-400" />
                      &apos;{String(player.gradYear || '').slice(-2) || 'N/A'}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      <MapPin size={10} className="text-emerald-600" />
                      {player.state || 'NJ'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Compact Score Pill */}
              <div className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-center shrink-0">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400 leading-none mb-0.5">
                  DNA Score
                </span>
                <span className="text-xl font-bold text-[#d6336c] font-metric leading-none">
                  {player.dnaScore || '0.0'}
                </span>
              </div>
            </div>

            {/* Bottom Row: Optional Blurb + Compact View Profile CTA */}
            <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-200/70">
              <p className="text-xs font-medium text-slate-600 line-clamp-1 flex-1">
                {player.featuredBlurb || player.spotlightNote || 'Verified DNA Flag Football Prospect'}
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-900 group-hover:text-[#1c7ed6] transition-colors shrink-0">
                View Profile <ArrowRight size={13} />
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};