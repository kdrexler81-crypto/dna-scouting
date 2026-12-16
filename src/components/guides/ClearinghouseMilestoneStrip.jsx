// src/components/guides/ClearinghouseMilestoneStrip.jsx
import React from 'react';
import { ArrowRight } from 'lucide-react';

const MILESTONES = [
  {
    step: '01',
    timing: '10th–11th Grade',
    title: 'Create Account',
    accent: 'border-[#007A99] text-[#007A99]',
    detail:
      'Open your NCAA Eligibility Center and/or PlayNAIA profile early to log your high school, sport, and graduation year.',
  },
  {
    step: '02',
    timing: '11th Grade',
    title: 'Upload Transcripts & Check Core Courses',
    accent: 'border-[#007A99] text-[#007A99]',
    detail:
      'Have your school counselor submit 6th-semester transcripts and confirm every core class matches division approval lists.',
  },
  {
    step: '03',
    timing: '12th Grade',
    title: 'Request Final Amateurism & Certification',
    accent: 'border-emerald-600 text-emerald-700',
    detail:
      'Submit final high school transcripts after graduation and request final amateurism and academic clearance before enrollment.',
  },
];

export const ClearinghouseMilestoneStrip = () => {
  return (
    <div
      data-testid="guide-visual-clearinghouse-milestones"
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700">
          3-Step Clearinghouse Milestone Progression
        </span>
        <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-[#007A99] bg-slate-100 border border-[#B8C4D0] px-2 py-0.5 rounded-md">
          Grades 10 → 12
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {MILESTONES.map((item, idx) => (
            <div key={item.step} className="relative flex flex-col min-w-0">
              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 flex flex-col">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
                  <span
                    className={`font-metric text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white border ${item.accent}`}
                  >
                    Step {item.step}
                  </span>
                  <span className="font-metric text-[11px] font-bold text-slate-500">
                    {item.timing}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-slate-900 leading-snug pt-0.5">
                  {item.title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.detail}
                </p>
              </div>

              {idx < MILESTONES.length - 1 && (
                <div
                  className="hidden md:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-slate-300 text-slate-500"
                  aria-hidden="true"
                >
                  <ArrowRight size={12} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
