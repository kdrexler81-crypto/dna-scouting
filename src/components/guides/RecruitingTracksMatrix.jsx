// src/components/guides/RecruitingTracksMatrix.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const TRACKS = [
  { key: 'academics', label: 'Academics', accent: 'text-slate-800 bg-slate-100 border-slate-300', bar: 'bg-slate-700' },
  { key: 'testing', label: 'Verified Testing', accent: 'text-[#007A99] bg-slate-100 border-[#B8C4D0]', bar: 'bg-[#0A192F]' },
  { key: 'film', label: 'Game Film', accent: 'text-[#007A99] bg-rose-50 border-rose-200', bar: 'bg-[#0A192F]' },
  { key: 'outreach', label: 'Coach Outreach', accent: 'text-emerald-700 bg-emerald-50 border-emerald-200', bar: 'bg-emerald-600' },
];

const MATRIX_ROWS = [
  {
    step: '01',
    grade: '9th Grade',
    phase: 'Foundation',
    gradeBadge: 'border-[#007A99] text-[#007A99]',
    academics: 'Protect GPA from day one; confirm college-prep core classes on your schedule.',
    testing: 'Optional baseline combine to learn 5-10-5, 3-cone, and 40-yard mechanics.',
    film: 'Record games from an elevated sideline angle; learn what clean clips look like.',
    outreach: 'Skip mass emailing; follow college programs to learn NCAA, NAIA, and NJCAA levels.',
  },
  {
    step: '02',
    grade: '10th Grade',
    phase: 'Baseline & Film',
    gradeBadge: 'border-[#007A99] text-[#007A99]',
    academics: 'Target a 3.2+ GPA; verify NCAA/NAIA approved core courses with your counselor.',
    testing: 'Record first laser-timed 40-yard dash, shuttle, and 3-cone at a verified event.',
    film: 'Publish your first 2:30–3:00 highlight reel with your top 5–6 plays up front.',
    outreach: 'Build a realistic 25–30 school target list and complete free recruiting questionnaires.',
  },
  {
    step: '03',
    grade: '11th Grade',
    phase: 'Active Outreach',
    gradeBadge: 'border-[#007A99] text-[#007A99]',
    academics: 'Register with NCAA Eligibility Center and/or PlayNAIA; upload 6th-semester transcripts.',
    testing: 'Re-test at a verified event to document year-over-year speed and agility gains.',
    film: 'Lead with updated varsity reps; keep 1–2 full-game links ready when staffs ask.',
    outreach: 'Email target coaches with verified numbers and film; attend targeted campus prospect days.',
  },
  {
    step: '04',
    grade: '12th Grade',
    phase: 'Fit & Commit',
    gradeBadge: 'border-emerald-600 text-emerald-700',
    academics: 'Submit applications and FAFSA early; request final amateurism and academic certification.',
    testing: 'Optional final verification if pursuing late roster openings in winter or spring.',
    film: 'Send senior mid-season highlight updates to active college staffs on your shortlist.',
    outreach: 'Compare total net cost (athletic + merit aid), confirm roster depth, and commit.',
  },
];

export const RecruitingTracksMatrix = () => {
  return (
    <div
      data-testid="guide-visual-recruiting-tracks-matrix"
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      {/* Top Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700">
          4-Year Recruiting Tracks Matrix
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {TRACKS.map((track) => (
            <span
              key={track.key}
              className={`font-metric text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${track.accent}`}
            >
              {track.label}
            </span>
          ))}
        </div>
      </div>

      {/* Desktop 4-Column Track Header */}
      <div className="hidden md:grid md:grid-cols-4 border-b border-slate-200 bg-slate-50/70">
        {TRACKS.map((track, idx) => (
          <div
            key={track.key}
            className={`px-4 py-2.5 flex items-center gap-2 ${
              idx > 0 ? 'border-l border-slate-200' : ''
            }`}
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${track.bar}`} aria-hidden="true" />
            <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-800">
              {track.label}
            </span>
          </div>
        ))}
      </div>

      {/* Grade Rows (4-column grid on desktop, stacked grade-by-grade cards on mobile) */}
      <div className="divide-y divide-slate-200">
        {MATRIX_ROWS.map((row) => (
          <div key={row.grade} className="bg-white">
            {/* Grade Band Header */}
            <div className="px-4 sm:px-5 py-2.5 bg-slate-50/60 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`font-metric text-xs font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white border ${row.gradeBadge}`}
                >
                  {row.step} • {row.grade}
                </span>
                <span className="text-xs font-extrabold text-slate-900">
                  {row.phase}
                </span>
              </div>
              <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-slate-500">
                4 Active Tracks
              </span>
            </div>

            {/* 4 Track Cells */}
            <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200">
              {TRACKS.map((track) => (
                <div key={track.key} className="p-4 flex flex-col gap-1.5 min-w-0">
                  <div className="md:hidden flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${track.bar}`} aria-hidden="true" />
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-600">
                      {track.label}
                    </span>
                  </div>
                  <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                    {row[track.key]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Concise Legend & Contextual CTA */}
      <div className="bg-slate-50 border-t border-slate-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
          <strong className="text-slate-900">How to use this matrix:</strong> Keep all four tracks moving in parallel each school year—strong grades multiply scholarship aid while verified metrics and clean tape earn coach replies.
        </p>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/for-athletes"
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#0A192F] hover:bg-[#132F4C] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
          >
            For Athletes <ArrowRight size={13} />
          </Link>
          <Link
            to="/for-parents"
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
          >
            For Parents <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
};
