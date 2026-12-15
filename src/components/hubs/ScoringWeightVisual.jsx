// src/components/hubs/ScoringWeightVisual.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const POSITION_GROUPS = [
  { group: 'WR / DB / ATH', timed: '70%', drills: '30%', focus: 'Shuttle, 3-Cone, 40-Yd + Flag Pull & Catching' },
  { group: 'Rusher', timed: '75%', drills: '25%', focus: 'Shuttle, 3-Cone, 40-Yd + Flag Pull & Catching' },
  { group: 'Quarterback', timed: '60–70%*', drills: '30–40%*', focus: 'Shuttle, 3-Cone, 40-Yd + Throwing Accuracy' },
];

export const ScoringWeightVisual = ({
  testId = 'hub-visual-scoring-weights',
  showGuideLink = true,
} = {}) => {
  return (
    <div
      data-testid={testId}
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700">
          RushLine Score Breakdown
        </span>
        <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-[#007A99] bg-slate-100 border border-[#B8C4D0] px-2 py-0.5 rounded-md">
          1.0 – 10.0 Scale
        </span>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        <div>
          <p className="text-sm font-extrabold text-slate-900">
            Reliability-Weighted Formula
          </p>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
            Repeatable electronic timing carries the primary weight so combine rankings stay consistent across states and events.
          </p>
        </div>

        {/* Horizontal Stacked Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#007A99]">Laser-Timed Measurables (70–75%)</span>
            <span className="text-[#007A99]">Clinic Drills (25–30%)</span>
          </div>

          <div
            className="w-full h-9 rounded-xl overflow-hidden border border-slate-200 flex"
            role="img"
            aria-label="RushLine Score weighting bar: 70 to 75 percent laser-timed measurables and 25 to 30 percent clinic drills"
          >
            <div className="w-[72%] bg-[#0A192F] text-white flex items-center justify-center px-2">
              <span className="font-metric text-xs font-bold whitespace-nowrap">70–75%</span>
            </div>
            <div className="w-[28%] bg-[#0A192F] text-white flex items-center justify-center px-2 border-l border-white/40">
              <span className="font-metric text-xs font-bold whitespace-nowrap">25–30%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
              <span className="block font-metric text-[11px] font-bold text-[#007A99] uppercase tracking-wider">
                70–75% Timed Measurables
              </span>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                5-10-5 Pro Shuttle, 3-Cone L-Drill, and 40-Yard Dash recorded on electronic laser gates.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
              <span className="block font-metric text-[11px] font-bold text-[#007A99] uppercase tracking-wider">
                25–30% Clinic Drills
              </span>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                Staff-graded flag pulling, catching consistency, and QB throwing accuracy reps.
              </p>
            </div>
          </div>
        </div>

        {/* Position Parity Summary */}
        <div className="border-t border-slate-200 pt-4 space-y-2">
          <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
            Position-Adjusted Parity
          </span>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {POSITION_GROUPS.map((row) => (
              <div
                key={row.group}
                className="px-3.5 py-2.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
              >
                <span className="font-extrabold text-slate-900">{row.group}</span>
                <span className="text-slate-600">{row.focus}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Key Invariants Callouts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <span className="block font-metric text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Display-Only Metric
            </span>
            <p className="text-xs font-bold text-slate-900 mt-0.5">
              Max Speed (10m Fly)
            </p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Shown for top-end speed context on your profile—excluded from composite RushLine Score math.
            </p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <span className="block font-metric text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Youth Scaling
            </span>
            <p className="text-xs font-bold text-slate-900 mt-0.5">
              Grades 6–8 Benchmarks
            </p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Middle school athletes use scaled developmental benchmarks on their own leaderboard.
            </p>
          </div>
        </div>

        {showGuideLink && (
          <div className="pt-1 flex justify-end">
            <Link
              to="/guides/verification-standards"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#007A99] hover:underline"
            >
              Full Verification Standards <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
