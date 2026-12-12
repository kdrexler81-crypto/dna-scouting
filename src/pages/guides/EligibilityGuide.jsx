// src/pages/guides/EligibilityGuide.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { GuideLayout } from '../../components/GuideLayout';

const SECTIONS = [
  { id: 'landscape-overview', label: 'Current College Flag Landscape' },
  { id: 'division-comparison', label: 'NCAA vs. NAIA vs. NJCAA Comparison' },
  { id: 'academic-baselines', label: 'GPA & Core-Course Baselines' },
  { id: 'parent-action-steps', label: 'Practical Action Steps for Families' },
];

const DIVISION_ROWS = [
  {
    division: 'NCAA D1 & D2',
    status: 'NCAA Emerging Sport for Women (approved Jan 2026); growing varsity sponsorship toward full championship threshold.',
    center: 'NCAA Eligibility Center',
    academics: '16 NCAA-approved core courses; sliding-scale GPA baseline (2.3+ D1 / 2.2+ D2 minimum—stronger GPA opens admission and merit aid).',
    aid: 'Athletic scholarships available at sponsoring D1/D2 programs (varies by institution) plus academic merit and need-based aid.',
  },
  {
    division: 'NCAA D3',
    status: 'Rapidly expanding varsity & club-to-varsity programs nationwide.',
    center: 'Admissions-based (no NCAA Eligibility Center certification required for D3)',
    academics: 'Determined by each university’s institutional admission standards.',
    aid: 'No athletic scholarships, but many D3 institutions offer substantial academic merit scholarships and need-based financial packages.',
  },
  {
    division: 'NAIA',
    status: 'Established women’s flag football leader with national championship competition and 80+ sponsoring programs.',
    center: 'PlayNAIA (NAIA Eligibility Center)',
    academics: 'High school graduate meeting NAIA academic requirements (typically 2 of 3: 2.0+ GPA, top 50% class rank, or minimum ACT/SAT—or qualifying 2.3+ GPA path).',
    aid: 'Athletic scholarships available and frequently stackable with academic merit scholarships.',
  },
  {
    division: 'NJCAA & 3C2A (Junior College)',
    status: 'Growing two-year varsity pathway for immediate playing time, academic development, and four-year transfer.',
    center: 'Institutional compliance & NJCAA / 3C2A eligibility verification',
    academics: 'High school diploma or GED plus full-time college enrollment and satisfactory progress.',
    aid: 'Varies by NJCAA division (D1/D2 offer athletic aid; D3 is non-scholarship) with lower base tuition.',
  },
];

export const EligibilityGuide = () => {
  return (
    <GuideLayout
      currentSlug="eligibility"
      metaTitle="NCAA, NAIA & NJCAA Eligibility Guide for Girls Flag Football — DNA Flag Ratings"
      metaDescription="Plain-English comparison of NCAA, NAIA, and NJCAA eligibility centers, GPA and core-course baselines, and college women's flag football division pathways."
      eyebrow="Recruiting Guide • Eligibility"
      title="NCAA / NAIA / NJCAA Eligibility Guide"
      lead="Women’s flag football spans NCAA, NAIA, and junior college divisions—each with its own registration center, academic baseline, and scholarship model. Here is how they compare without the legal jargon."
      audience="Parents & Athletes (Grades 9–12)"
      readTime="6 min read"
      sections={SECTIONS}
      hubCta={{
        kicker: 'For Parents',
        breadcrumbLabel: 'For Parents',
        title: 'Get the Full Parent Recruiting Breakdown',
        body: 'Review cost clarity, minor privacy protections, and our College Directory of 320+ women’s flag football programs.',
        buttonLabel: 'Explore For Parents',
        to: '/for-parents',
        secondaryLabel: 'Browse 320+ Colleges',
        secondaryTo: '/colleges',
      }}
    >
      <section id="landscape-overview" className="scroll-mt-32 space-y-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Where College Girls Flag Football Stands Today
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          College women’s flag football is no longer a distant idea. NAIA programs have been awarding varsity scholarships for multiple seasons, NCAA added women’s flag football to the Emerging Sports for Women program in January 2026, and NJCAA / 3C2A two-year colleges continue adding rosters every year.
        </p>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Because the sport is expanding quickly, families will encounter three distinct program types: established varsity programs, newly launched varsity programs, and university club teams preparing to transition to varsity. Always confirm a school’s exact status directly with its coaching staff and athletics department.
        </p>
      </section>

      <section id="division-comparison" className="scroll-mt-32 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Side-by-Side Division &amp; Eligibility Comparison
        </h2>
        <div className="space-y-4">
          {DIVISION_ROWS.map((row) => (
            <div
              key={row.division}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-slate-900">{row.division}</h3>
                <span className="font-metric text-xs font-bold text-[#1c7ed6] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                  {row.center}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                    Current Flag Status
                  </span>
                  <span className="text-slate-800 leading-relaxed">{row.status}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                    Academic Baseline
                  </span>
                  <span className="text-slate-800 leading-relaxed">{row.academics}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                    Scholarships &amp; Aid
                  </span>
                  <span className="text-slate-800 leading-relaxed">{row.aid}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Note: Eligibility center policies and division thresholds update periodically. Always verify final certification rules directly with the NCAA Eligibility Center, PlayNAIA, or the institution’s compliance office.
        </p>
      </section>

      <section id="academic-baselines" className="scroll-mt-32 space-y-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          GPA, Core Courses &amp; Why Grades Drive Scholarship Dollars
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Minimum eligibility numbers only get you cleared to play—they do not represent what wins financial packages. In women’s flag football, most varsity programs use equivalency (partial) athletic awards combined with academic merit scholarships.
        </p>
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3 text-sm text-slate-700">
          <p>
            <strong>The Coach’s Math:</strong> If two receivers run the same verified shuttle time, but Athlete A carries a <span className="font-metric font-bold text-slate-900">3.7 GPA</span> (qualifying for $15,000+ in academic merit aid) and Athlete B carries a <span className="font-metric font-bold text-slate-900">2.4 GPA</span>, Athlete A costs the coach far less athletic scholarship budget to bring onto the roster.
          </p>
          <p>
            <strong>Check Approved Core Courses Early:</strong> For NCAA D1 and D2 eligibility, make sure English, math, natural science, and social science classes appear on your high school’s approved NCAA core-course list by 10th grade.
          </p>
        </div>
      </section>

      <section id="parent-action-steps" className="scroll-mt-32 space-y-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Practical Eligibility Steps for Families
        </h2>
        <ul className="space-y-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-5">
          <li><strong>10th Grade:</strong> Meet with your high school counselor to verify core courses match NCAA and NAIA requirements.</li>
          <li><strong>11th Grade (Fall/Winter):</strong> Register with the NCAA Eligibility Center and/or PlayNAIA if you are targeting NCAA D1/D2 or NAIA programs.</li>
          <li><strong>Keep an unofficial transcript handy:</strong> College coaches routinely ask for an unofficial transcript alongside verified athletic metrics before making an official offer.</li>
          <li><strong>Cross-check every school on your list:</strong> Use the{' '}
            <Link to="/colleges" className="font-bold text-[#1c7ed6] hover:underline">
              DNA College Directory
            </Link>{' '}to filter by division and state, then confirm varsity vs. club status and aid policies directly with the head coach.</li>
        </ul>
      </section>
    </GuideLayout>
  );
};
