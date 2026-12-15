// src/components/guides/HighlightReelAnatomyBar.jsx
import React from 'react';

const REEL_SEGMENTS = [
  {
    step: '01',
    time: '0:00–0:10',
    title: 'Player Slate',
    detail: 'Name, grad year, position(s), high school/club, GPA, and verified metrics.',
    widthClass: 'w-[14%]',
    barBg: 'bg-slate-800 text-white',
    badgeClass: 'text-slate-800 bg-slate-100 border-slate-300',
    dotClass: 'bg-slate-800',
  },
  {
    step: '02',
    time: '0:10–1:00',
    title: 'Best 5–6 Impact Plays First',
    detail: 'No slow-motion intros or music build-ups. Open with full-speed varsity plays.',
    widthClass: 'w-[28%]',
    barBg: 'bg-[#0A192F] text-white',
    badgeClass: 'text-[#007A99] bg-rose-50 border-rose-200',
    dotClass: 'bg-[#0A192F]',
  },
  {
    step: '03',
    time: '1:00–2:30',
    title: 'Position Versatility & Both-Way Clips',
    detail: 'Clean flag pulls, sharp route breaks, spatial reads, and secondary-side reps.',
    widthClass: 'w-[43%]',
    barBg: 'bg-[#0A192F] text-white',
    badgeClass: 'text-[#007A99] bg-slate-100 border-[#B8C4D0]',
    dotClass: 'bg-[#0A192F]',
  },
  {
    step: '04',
    time: '2:30–3:00',
    title: 'End Card',
    detail: 'RushLine Verified profile link, jersey number/color, and parent/coach contact info.',
    widthClass: 'w-[15%]',
    barBg: 'bg-emerald-600 text-white',
    badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    dotClass: 'bg-emerald-600',
  },
];

export const HighlightReelAnatomyBar = () => {
  return (
    <div
      data-testid="guide-visual-highlight-reel-anatomy"
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      {/* Header */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700">
          Ideal Recruiting Highlight Reel Anatomy
        </span>
        <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-[#007A99] bg-slate-100 border border-[#B8C4D0] px-2.5 py-0.5 rounded-md">
          Target Length: 2:30 – 3:00
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {/* Desktop Segmented Horizontal Bar */}
        <div className="hidden md:block space-y-4">
          <div
            className="w-full h-11 rounded-xl overflow-hidden border border-slate-200 flex"
            role="img"
            aria-label="Ideal 2:30 to 3:00 highlight reel timeline: 0:00 to 0:10 player slate, 0:10 to 1:00 best 5 to 6 impact plays first, 1:00 to 2:30 position versatility and both-way clips, and 2:30 to 3:00 end card"
          >
            {REEL_SEGMENTS.map((seg, idx) => (
              <div
                key={seg.step}
                className={`${seg.widthClass} ${seg.barBg} flex items-center justify-center px-2 ${
                  idx > 0 ? 'border-l border-white/40' : ''
                }`}
              >
                <span className="font-metric text-[11px] font-bold whitespace-nowrap">
                  {seg.time}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-3">
            {REEL_SEGMENTS.map((seg) => (
              <div
                key={seg.step}
                className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col gap-1.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`font-metric text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${seg.badgeClass}`}
                  >
                    {seg.time}
                  </span>
                  <span className="font-metric text-[10px] font-bold text-slate-400">
                    {seg.step}
                  </span>
                </div>
                <p className="text-xs font-extrabold text-slate-900 leading-snug pt-0.5">
                  {seg.title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {seg.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Stepped Vertical Timeline */}
        <div className="md:hidden relative pl-5 space-y-4">
          <div
            className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-200"
            aria-hidden="true"
          />
          {REEL_SEGMENTS.map((seg) => (
            <div key={seg.step} className="relative">
              <span
                className={`absolute -left-5 top-3.5 w-3.5 h-3.5 rounded-full border-2 border-white ring-1 ring-slate-300 ${seg.dotClass}`}
                aria-hidden="true"
              />
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-metric text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${seg.badgeClass}`}
                  >
                    {seg.time}
                  </span>
                  <span className="font-metric text-[10px] font-bold text-slate-400">
                    STEP {seg.step}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-slate-900 leading-snug">
                  {seg.title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {seg.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 pt-3.5 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Coach rule of thumb:</strong> Keep every clip at 1x real game speed with a brief 1-second pre-snap freeze marker so college evaluators spot your jersey immediately.
        </p>
      </div>
    </div>
  );
};
