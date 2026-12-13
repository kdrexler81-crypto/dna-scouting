// src/components/guides/FilmCameraAngleExamples.jsx
import React from 'react';

const CAMERA_EXAMPLES = [
  {
    title: 'Elevated Midfield / Press Box',
    status: 'Coach-Ready',
    isRecommended: true,
    src: '/images/guides/film-angle-midfield.webp',
    alt: 'Elevated midfield press-box camera view of a girls flag football field showing the quarterback, 7-yard rusher, full route stems, and deep secondary in a wide landscape frame',
    caption:
      'Shows the QB, 7-yard rusher, full route stems, and deep secondary in one wide landscape frame.',
  },
  {
    title: 'High End-Zone Angle',
    status: 'Coach-Ready',
    isRecommended: true,
    src: '/images/guides/film-angle-endzone.webp',
    alt: 'High end-zone camera view looking downfield at offensive spacing, defensive leverage, hip transitions, and open-field flag-pull angles',
    caption:
      'Ideal secondary view for evaluating hip transitions, defensive leverage, and open-field flag-pull angles.',
  },
  {
    title: 'Ground-Level Tight Zoom',
    status: 'Skip-Worthy',
    isRecommended: false,
    src: '/images/guides/film-angle-tight-zoom.webp',
    alt: 'Ground-level sideline tight zoom camera angle that cuts off defensive coverage shells and route spacing',
    caption:
      'Hides defensive coverage shells and route spacing, making it impossible to grade play speed or reads.',
  },
  {
    title: 'Behind-the-Bench Obstructed',
    status: 'Skip-Worthy',
    isRecommended: false,
    src: '/images/guides/film-angle-bench-obstructed.webp',
    alt: 'Behind-the-bench sideline camera angle with players standing and walking across the frame, blocking the snap and play development',
    caption:
      'Players walking across the frame block the snap, pre-snap alignment, and finish of the play.',
  },
];

export const FilmCameraAngleExamples = () => {
  return (
    <div
      data-testid="guide-visual-camera-examples"
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      {/* Header Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700">
          On-Field Camera Angle Visual Reference
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
            Coach-Ready
          </span>
          <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
            Skip-Worthy
          </span>
        </div>
      </div>

      {/* 2x2 Responsive Grid */}
      <div className="p-4 sm:p-6 bg-white">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CAMERA_EXAMPLES.map((item) => (
            <figure
              key={item.title}
              className="m-0 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col min-w-0"
            >
              <div className="w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  className="aspect-video w-full object-cover block"
                />
              </div>
              <figcaption className="p-4 space-y-2 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <span
                    className={`font-metric text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border shrink-0 ${
                      item.isRecommended
                        ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                        : 'text-rose-800 bg-rose-50 border-rose-200'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  {item.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
};
