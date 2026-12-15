// src/components/guides/DivisionComparisonMatrix.jsx
import React from 'react';

const DIVISIONS = [
  {
    name: 'NCAA D1 & D2',
    badgeClass: 'text-[#007A99] bg-slate-100 border-[#B8C4D0]',
    eligibilityCenter: 'NCAA Eligibility Center',
    academicBaseline:
      '16 NCAA-approved core courses with minimum core-course GPA baselines (2.3+ D1 / 2.2+ D2). Stronger grades expand admissions and merit aid.',
    scholarshipStructure:
      'Athletic scholarships available at sponsoring D1/D2 programs (varies by school), often combined with academic merit or need-based aid.',
    flagPathway:
      'NCAA Emerging Sport for Women (approved Jan 2026); expanding varsity sponsorship moving toward full championship status.',
  },
  {
    name: 'NCAA D3',
    badgeClass: 'text-slate-800 bg-slate-100 border-slate-300',
    eligibilityCenter: 'Institutional Admissions (Free NCAA Profile Page ID for domestic D3)',
    academicBaseline:
      'Set directly by each university’s admissions office—strong high school GPA and college-prep coursework drive acceptance and awards.',
    scholarshipStructure:
      'No athletic scholarships, but many D3 institutions award substantial academic merit scholarships and need-based financial packages.',
    flagPathway:
      'Fast-growing collegiate varsity and club-to-varsity pathway across conferences nationwide.',
  },
  {
    name: 'NAIA',
    badgeClass: 'text-[#007A99] bg-rose-50 border-rose-200',
    eligibilityCenter: 'PlayNAIA (NAIA Eligibility Center)',
    academicBaseline:
      'High school graduate meeting NAIA academic criteria (typically 2.3+ GPA path, or 2 of 3: 2.0+ GPA, top 50% class rank, or minimum test score).',
    scholarshipStructure:
      'Athletic scholarships available and frequently stackable with academic merit scholarships to lower total net cost.',
    flagPathway:
      'Established varsity national championship division with 80+ sponsoring women’s flag football programs.',
  },
  {
    name: 'NJCAA',
    badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    eligibilityCenter: 'College-Level NJCAA Compliance',
    academicBaseline:
      'High school diploma or GED plus full-time college enrollment and satisfactory academic progress.',
    scholarshipStructure:
      'Varies by NJCAA division (D1/D2 offer athletic aid; D3 is non-scholarship) paired with lower two-year base tuition.',
    flagPathway:
      'Elevated to full NJCAA championship sport beginning in 2027–28 (inaugural championship Spring 2028); two-year varsity pathway for immediate playing time and transfer.',
  },
];

const COLUMNS = [
  { key: 'eligibilityCenter', label: 'Eligibility Center' },
  { key: 'academicBaseline', label: 'Academic Baseline' },
  { key: 'scholarshipStructure', label: 'Scholarship Structure' },
  { key: 'flagPathway', label: 'Girls Flag Football Pathway' },
];

export const DivisionComparisonMatrix = () => {
  return (
    <div
      data-testid="guide-visual-division-comparison"
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      {/* Header Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700">
          College Division Comparison Matrix
        </span>
        <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-md">
          NCAA (D1/D2/D3) • NAIA • NJCAA
        </span>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block">
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200">
              <th className="w-[15%] px-4 py-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-700">
                Division
              </th>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-700 border-l border-slate-200"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {DIVISIONS.map((div) => (
              <tr key={div.name} className="align-top bg-white">
                <td className="px-4 py-4">
                  <span
                    className={`inline-block font-metric text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md border ${div.badgeClass}`}
                  >
                    {div.name}
                  </span>
                </td>
                {COLUMNS.map((col) => (
                  <td
                    key={col.key}
                    className="px-4 py-4 text-xs text-slate-700 leading-relaxed border-l border-slate-200"
                  >
                    {col.key === 'eligibilityCenter' ? (
                      <span className="font-bold text-slate-900">{div[col.key]}</span>
                    ) : (
                      div[col.key]
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile / Tablet Stacked Division Cards */}
      <div className="lg:hidden divide-y divide-slate-200">
        {DIVISIONS.map((div) => (
          <div key={div.name} className="p-4 sm:p-5 space-y-3 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <span
                className={`font-metric text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md border ${div.badgeClass}`}
              >
                {div.name}
              </span>
              <span className="text-xs font-bold text-slate-800">
                {div.eligibilityCenter}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COLUMNS.map((col) => (
                <div
                  key={col.key}
                  className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-1 min-w-0"
                >
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    {col.label}
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {div[col.key]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Clearinghouse Accuracy Note */}
      <div className="bg-slate-50 border-t border-slate-200 px-5 py-3.5">
        <p className="text-xs text-slate-600 leading-relaxed">
          <strong className="text-slate-900">Verification Note:</strong> Academic baselines, core-course rules, and scholarship limits update periodically. Always confirm current division certification rules directly with the NCAA Eligibility Center, PlayNAIA, or the college’s compliance office.
        </p>
      </div>
    </div>
  );
};
