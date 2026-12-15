// src/pages/guides/VerificationStandardsGuide.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { GuideLayout } from '../../components/GuideLayout';
import { ScoringWeightVisual } from '../../components/hubs/ScoringWeightVisual';
import { LaserVerificationDiagram } from '../../components/guides/LaserVerificationDiagram';
import { HubScreenshotFrame } from '../../components/hubs/HubScreenshotFrame';
import { VerificationBadge } from '../../components/VerificationBadge';
import { VERIFIED_BADGE_LABEL, UNVERIFIED_BADGE_LABEL } from '../../config/verification';

const SECTIONS = [
  { id: 'why-verification', label: 'Why Verified Testing Exists' },
  { id: 'score-weighting', label: 'Measurables vs. Clinic Drills' },
  { id: 'laser-vs-hand', label: 'Laser Timing vs. Hand Timing' },
  { id: 'max-speed-display', label: 'Why Max Speed Is Display-Only' },
  { id: 'middle-school-scaling', label: 'Middle School Scaling (Grades 6–8)' },
  { id: 'profile-auditing', label: 'Profile Locking & Auditing' },
];

export const VerificationStandardsGuide = () => {
  return (
    <GuideLayout
      currentSlug="verification-standards"
      metaTitle="Verification Standards & RushLine Score Methodology — RushLine Ratings"
      metaDescription="Plain-language guide to RushLine Ratings verification standards: 70–75% laser-timed measurables, 25–30% clinic drills, display-only Max Speed, middle school scaling, and profile auditing."
      eyebrow="Recruiting Guide • Standards"
      title="RushLine Ratings Verification Standards"
      lead="College coaches only rely on a national rating when they know exactly how the numbers were recorded. Here is the plain-English standard behind every RushLine Verified profile."
      audience="College Recruiters, Parents & Athletes"
      readTime="5 min read"
      sections={SECTIONS}
      hubCta={{
        kicker: 'For College Recruiters',
        breadcrumbLabel: 'For Recruiters',
        title: 'Evaluate Verified Prospects With Free .edu Access',
        body: 'Verified college coaching staffs view full drill splits, academic metrics, recruiting boards, and parent-moderated messaging.',
        buttonLabel: 'Explore For Recruiters',
        to: '/for-recruiters',
        secondaryLabel: 'For Athletes Hub',
        secondaryTo: '/for-athletes',
      }}
    >
      <section id="why-verification" className="scroll-mt-32 space-y-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Why Verified Testing Exists
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Girls flag football is played coast to coast, which makes comparing athletes from different leagues and states difficult on film alone. Self-reported 40-yard times vary wildly depending on surface, starting stance, and stopwatch reaction time.
        </p>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          RushLine Verification Standards replace guesswork with one consistent testing baseline. Every athlete on the national leaderboard is evaluated on the same core stations, under clear timing rules, with transparent verification badges.
        </p>
      </section>

      <section id="score-weighting" className="scroll-mt-32 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          How Measurables &amp; Clinic Drills Are Weighted
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          The composite RushLine Score operates on a clear <span className="font-metric font-bold text-slate-900">1.0 to 10.0</span> scale. Because timed athletic testing is more repeatable across clinics than a small handful of live skill reps, measurables carry the primary weight while position-specific drills complete the picture.
        </p>
        <ScoringWeightVisual
          testId="guide-visual-scoring-weights"
          showGuideLink={false}
        />
        <p className="text-sm text-slate-600 leading-relaxed">
          Position weighting maintains scoring parity across the field: quarterbacks emphasize throwing accuracy alongside agility and speed, rushers emphasize 3-cone bend and flag pulling, and receivers/defensive backs balance shuttle, 3-cone, 40-yard speed, catching, and flag pulling.
        </p>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0E7490]">
              How RushLine Ratings Helps • Verified Leaderboard Filtering
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              How College Coaches Sort Verified Prospects by Position &amp; Laser Times
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Consistent weighting means college staffs can filter the national leaderboard by RushLine Score, 40-yard dash, 5-10-5 shuttle, L-drill, broad jump, GPA, graduation class, and state with apples-to-apples confidence.
            </p>
          </div>
          <HubScreenshotFrame
            testId="guide-visual-verification-leaderboard"
            label="Recruiter Leaderboard Filter View"
            badge="Verified Sorting"
            src="/images/hubs/recruiter-leaderboard.webp"
            alt="Demo recruiter leaderboard showing metric sliders and sortable table of verified girls flag football prospects with RushLine Scores, 40-yard dash, shuttle, max speed, and GPA"
            caption="Demo leaderboard view (fictional prospects): verified staffs sort prospects across regions on one uniform standard."
            ctaLabel="Explore National Leaderboard"
            ctaTo="/leaderboard"
          />
        </div>
      </section>

      <section id="laser-vs-hand" className="scroll-mt-32 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Electronic Laser Timing vs. Hand Timing
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Electronic laser gates are the RushLine Ratings standard. Human thumb reaction at the start and finish routinely makes hand-timed sprints look 0.15 to 0.25 seconds faster than true electronic times.
        </p>
        <LaserVerificationDiagram />
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-sm text-slate-700 leading-relaxed">
          Whenever a station mark is logged via handheld stopwatch rather than electronic gates, RushLine applies a standardized hand-timing adjustment before calculating the composite score—and labels the timing source clearly so college coaches know exactly how each mark was captured.
        </div>
      </section>

      <section id="max-speed-display" className="scroll-mt-32 space-y-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Why Max Speed Is Display-Only
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          When captured at an event, flying top-end speed (Max Speed) appears on an athlete’s profile as a standalone display metric. It is intentionally excluded from the composite RushLine Score calculation so every athlete—whether or not a flying-sprint station was run at her specific event—remains scored on the exact same national foundation.
        </p>
      </section>

      <section id="middle-school-scaling" className="scroll-mt-32 space-y-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Middle School Scaling (Grades 6–8)
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          A 6th or 7th grader should never be graded on the same physical benchmark as an 18-year-old high school senior. Middle school prospects compete on a separate{' '}
          <Link to="/" className="font-bold text-[#1c7ed6] hover:underline">
            Middle School Leaderboard
          </Link>{' '}
          using age-adjusted developmental benchmarks for 6th, 7th, and 8th grade. Once an athlete enters 9th grade, her profile transitions automatically to the High School National Leaderboard standard.
        </p>
      </section>

      <section id="profile-auditing" className="scroll-mt-32 space-y-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Profile Locking, Public Gating &amp; Auditing
        </h2>
        <ul className="space-y-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-5">
          <li><strong>Staff-locked clinic metrics:</strong> Verified laser times, drill percentages, and historical clinic entries are entered and locked by RushLine verification staff. Neither athletes nor parents can manually overwrite verified numbers.</li>
          <li><strong>Best verified marks retained:</strong> When an athlete tests at multiple verified clinics over time, her profile tracks clinic history and credits her best verified marks across eligible events.</li>
          <li><strong>Family-managed recruiting details:</strong> Families freely update GPA, high school/club team, Hudl highlights, Instagram Reels, and profile photos from their dashboard.</li>
          <li><strong>Public privacy gate:</strong> Unauthenticated public visitors only see basic profile details and the composite score. Full verified splits, academic info, and direct recruiting communication remain gated behind account login.</li>
        </ul>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0e7490]">
              How RushLine Ratings Helps • Verified Profile Metrics View
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Instant Clarity Between {VERIFIED_BADGE_LABEL} &amp; {UNVERIFIED_BADGE_LABEL} Data
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every profile displays electronic laser tags on staff-locked combine stations and clearly distinguishes {VERIFIED_BADGE_LABEL} clinic results from {UNVERIFIED_BADGE_LABEL} family entries—so recruiters know the exact origin of every stat.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <VerificationBadge isVerified={true} size="md" />
              <span className="text-xs font-semibold text-slate-500">Staff-locked laser clinic results</span>
              <span className="text-slate-300">|</span>
              <VerificationBadge isVerified={false} size="md" />
              <span className="text-xs font-semibold text-slate-500">Family-submitted metrics</span>
            </div>
          </div>
          <HubScreenshotFrame
            testId="guide-visual-verification-profile-metrics"
            label="Verified Profile Metrics View"
            badge={VERIFIED_BADGE_LABEL}
            src="/images/hubs/athlete-profile-verified.webp"
            alt="Demo verified athlete profile showing laser-timed 40-yard dash, 5-10-5 shuttle, L-drill, display-only max speed, catching percentage, flag pull percentage, and clinic history"
            caption="Demo verified profile (fictional athlete): electronic laser badges lock official combine results beside clinic history."
            ctaLabel="See Athlete Profile Standards"
            ctaTo="/for-athletes"
          />
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#d6336c]">
              How RushLine Ratings Helps • Get Verified
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Register for an Official RushLine Verification Clinic on the Events Tab
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Ready to post electronic laser times and lock verified metrics onto your profile? Filter upcoming RushLine Verification Clinics, DNA Athletics events, and college prospect days by state and division on the Events calendar.
            </p>
          </div>
          <HubScreenshotFrame
            testId="guide-visual-verification-events"
            label="Events Tab — Official Verification Clinics"
            badge="Laser Timing Events"
            src="/images/hubs/feature-events-calendar.webp"
            alt="Demo Events calendar featuring official RushLine Verification Clinics and NCAA/NAIA campus prospect days with dates, locations, grade ranges, and registration buttons"
            caption="Demo events calendar (fictional dates): register directly for upcoming laser verification clinics."
            ctaLabel="View Verification Clinics"
            ctaTo="/events"
          />
        </div>
      </section>
    </GuideLayout>
  );
};
