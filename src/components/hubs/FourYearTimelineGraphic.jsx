// src/components/hubs/FourYearTimelineGraphic.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const TIMELINE_STAGES = [
  {
    grade: '9th Grade',
    tag: 'Foundation',
    accent: 'border-[#007A99] text-[#007A99]',
    bullets: [
      'Protect GPA & college-prep core classes',
      'Build multi-sport speed & agility habits',
      'Optional baseline combine to learn drills',
    ],
  },
  {
    grade: '10th Grade',
    tag: 'Baseline & Film',
    accent: 'border-[#007A99] text-[#007A99]',
    bullets: [
      'Record verified laser combine times',
      'Cut first 2.5–3 min varsity highlight reel',
      'Shortlist 25–30 realistic college programs',
    ],
  },
  {
    grade: '11th Grade',
    tag: 'Active Outreach',
    accent: 'border-[#007A99] text-[#007A99]',
    bullets: [
      'Register with NCAA / PlayNAIA centers',
      'Email coaches with verified data & film',
      'Attend targeted campus prospect days',
    ],
  },
  {
    grade: '12th Grade',
    tag: 'Fit & Commit',
    accent: 'border-emerald-600 text-emerald-700',
    bullets: [
      'Compare total aid (athletic + merit)',
      'Confirm varsity status & roster depth',
      'Submit applications, FAFSA & commit',
    ],
  },
];

export const FourYearTimelineGraphic = ({
  testId = 'hub-visual-four-year-timeline',
  showGuideLink = true,
} = {}) => {
  return (
    <div
      data-testid={testId}
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700">
            4-Year Recruiting Roadmap (Grades 9–12)
          </span>
        </div>
        {showGuideLink ? (
          <Link
            to="/guides/recruiting-timeline"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#007A99] hover:underline shrink-0"
          >
            Read Full Timeline Guide <ArrowRight size={13} />
          </Link>
        ) : (
          <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-[#007A99] bg-slate-100 border border-[#B8C4D0] px-2 py-0.5 rounded-md self-start sm:self-auto">
            At-a-Glance Overview
          </span>
        )}
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
          {TIMELINE_STAGES.map((stage, idx) => (
            <div
              key={stage.grade}
              className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col justify-between min-w-0"
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200">
                  <span
                    className={`font-metric text-xs font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white border ${stage.accent}`}
                  >
                    0{idx + 1} • {stage.grade}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-slate-900">
                  {stage.tag}
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600 leading-relaxed">
                  {stage.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <span className="font-metric text-slate-400 select-none">—</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {showGuideLink && (
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Every stage breaks down exact academic, athletic testing, highlight film, and coach outreach steps.
            </p>
            <Link
              to="/guides/recruiting-timeline"
              className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#132F4C] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
            >
              Open 4-Year Recruiting Timeline <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
