// src/components/guides/RegistrationChecklistCard.jsx
import React from 'react';

const CHECKLIST_ITEMS = [
  {
    num: '01',
    title: 'Personal Non-School Email',
    detail:
      'Use an email you check often and will still control after high school graduation (never a school-issued .org/.edu address).',
  },
  {
    num: '02',
    title: 'Exact Legal Name & Student Info',
    detail:
      'Match the legal name printed on your official high school transcript, plus date of birth and mailing address.',
  },
  {
    num: '03',
    title: 'Complete Education History',
    detail:
      'Names, cities, and dates for every high school attended since 9th grade.',
  },
  {
    num: '04',
    title: 'Sports Participation History',
    detail:
      'Club, travel, and high school teams played since 9th grade.',
  },
  {
    num: '05',
    title: 'Payment or Fee Waiver Info',
    detail:
      'Confirm with your school counselor whether you qualify for a fee waiver before starting a paid certification account.',
  },
];

export const RegistrationChecklistCard = () => {
  return (
    <div
      data-testid="guide-visual-registration-checklist"
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      {/* Header Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700">
          Before You Open eligibilitycenter.org
        </span>
        <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
          15–30 Min When Prepared
        </span>
      </div>

      {/* Numbered 5-Item List */}
      <ol className="divide-y divide-slate-200">
        {CHECKLIST_ITEMS.map((item) => (
          <li
            key={item.num}
            className="px-5 py-4 flex items-start gap-3.5 bg-white"
          >
            <span className="font-metric text-xs font-extrabold text-[#007A99] bg-slate-100 border border-[#B8C4D0] rounded-lg px-2 py-1 shrink-0 mt-0.5">
              {item.num}
            </span>
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-extrabold text-slate-900 leading-snug">
                {item.title}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};
