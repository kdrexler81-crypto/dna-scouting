// src/pages/guides/EligibilityGuide.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { GuideLayout } from '../../components/GuideLayout';
import { DivisionComparisonMatrix } from '../../components/guides/DivisionComparisonMatrix';
import { ClearinghouseMilestoneStrip } from '../../components/guides/ClearinghouseMilestoneStrip';

const SECTIONS = [
  { id: 'landscape-overview', label: 'Current College Flag Landscape' },
  { id: 'division-comparison', label: 'NCAA vs. NAIA vs. NJCAA Comparison' },
  { id: 'academic-baselines', label: 'GPA & Core-Course Baselines' },
  { id: 'parent-action-steps', label: 'Practical Action Steps for Families' },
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
        <DivisionComparisonMatrix />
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

      <section id="parent-action-steps" className="scroll-mt-32 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Practical Eligibility Steps for Families
        </h2>
        <ClearinghouseMilestoneStrip />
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
