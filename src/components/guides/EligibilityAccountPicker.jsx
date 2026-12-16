// src/components/guides/EligibilityAccountPicker.jsx
import React from 'react';

const ACCOUNT_ROWS = [
  {
    level: 'NCAA Division I or II',
    badgeClass: 'text-[#007A99] bg-slate-100 border-[#B8C4D0]',
    portalName: 'Academic & Athletics Certification Account',
    portalHost: 'eligibilitycenter.org',
    whoNeedsIt:
      'Required for D1/D2 competition, official visits, athletics aid agreements, and walk-ons.',
    costTiming:
      'Paid one-time fee (typically $120 domestic / $180 international; fee waivers available—verify current rate at checkout). Upgrade or register by junior year.',
  },
  {
    level: 'NCAA Division III (Domestic) or Undecided / Underclassmen',
    badgeClass: 'text-slate-800 bg-slate-100 border-slate-300',
    portalName: 'Profile Page Account',
    portalHost: 'eligibilitycenter.org',
    whoNeedsIt:
      'Free account for domestic D3 prospects (who still need an NCAA ID even though D3 schools handle their own admissions), underclassmen, or undecided recruits.',
    costTiming:
      'Free; never expires. Upgrades cleanly to a Certification Account later while keeping the same 10-digit NCAA ID.',
  },
  {
    level: 'NAIA (Championship Sport)',
    badgeClass: 'text-[#007A99] bg-rose-50 border-rose-200',
    portalName: 'PlayNAIA Eligibility Center',
    portalHost: 'play.mynaia.org',
    whoNeedsIt:
      'Required for all incoming NAIA athletes. No 16-core-course list: automatic freshman eligibility with a 2.3+ unweighted GPA, or meet 2 of 3 (2.0+ GPA, top 50% class rank, or 18 ACT / 970 SAT).',
    costTiming:
      'Paid one-time fee ($110 domestic / $170 international; domestic fee waivers available).',
  },
  {
    level: 'NJCAA (Junior College)',
    badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    portalName: 'School-Level Certification',
    portalHost: 'No Central Clearinghouse',
    whoNeedsIt:
      'Certified directly by each college’s compliance and admissions office.',
    costTiming: 'No central registration fee.',
  },
];

export const EligibilityAccountPicker = () => {
  return (
    <div
      data-testid="guide-visual-account-picker"
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      {/* Header Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700">
          Which Account Do You Need? Quick-Picker
        </span>
        <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-[#007A99] bg-slate-100 border border-[#B8C4D0] px-2.5 py-0.5 rounded-md">
          4 Collegiate Pathways
        </span>
      </div>

      {/* Desktop 4-Column Table */}
      <div className="hidden lg:block">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200">
              <th className="w-[21%] px-4 py-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-700">
                Target Level
              </th>
              <th className="w-[21%] px-4 py-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-700 border-l border-slate-200">
                Account / Portal
              </th>
              <th className="w-[31%] px-4 py-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-700 border-l border-slate-200">
                Who Needs It
              </th>
              <th className="w-[27%] px-4 py-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-700 border-l border-slate-200">
                Cost &amp; Timing
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {ACCOUNT_ROWS.map((row) => (
              <tr key={row.level} className="align-top bg-white">
                <td className="px-4 py-4">
                  <span
                    className={`inline-block text-xs font-extrabold leading-snug px-2.5 py-1 rounded-md border ${row.badgeClass}`}
                  >
                    {row.level}
                  </span>
                </td>
                <td className="px-4 py-4 border-l border-slate-200">
                  <p className="text-xs font-extrabold text-slate-900 leading-snug">
                    {row.portalName}
                  </p>
                  <p className="font-metric text-[11px] font-semibold text-slate-500 mt-1 break-words">
                    {row.portalHost}
                  </p>
                </td>
                <td className="px-4 py-4 text-xs text-slate-700 leading-relaxed border-l border-slate-200">
                  {row.whoNeedsIt}
                </td>
                <td className="px-4 py-4 text-xs text-slate-700 leading-relaxed border-l border-slate-200">
                  {row.costTiming}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile / Tablet Stacked Cards */}
      <div className="lg:hidden divide-y divide-slate-200">
        {ACCOUNT_ROWS.map((row) => (
          <div key={row.level} className="p-4 sm:p-5 space-y-3 bg-white">
            <div className="space-y-2 pb-2.5 border-b border-slate-100">
              <span
                className={`inline-block text-xs font-extrabold leading-snug px-2.5 py-1 rounded-md border ${row.badgeClass}`}
              >
                {row.level}
              </span>
              <div>
                <p className="text-sm font-extrabold text-slate-900 leading-snug">
                  {row.portalName}
                </p>
                <p className="font-metric text-[11px] font-semibold text-slate-500 mt-0.5 break-words">
                  {row.portalHost}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1 min-w-0">
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  Who Needs It
                </span>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {row.whoNeedsIt}
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1 min-w-0">
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  Cost &amp; Timing
                </span>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {row.costTiming}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footnote for International D3 & Transfers */}
      <div className="bg-slate-50 border-t border-slate-200 px-5 py-3.5">
        <p className="text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Division III Note:</strong> International D3 prospects and certain transfer athletes need the paid <strong className="text-slate-800">Athletics Certification Account</strong> rather than the free Profile Page Account.
        </p>
      </div>
    </div>
  );
};
