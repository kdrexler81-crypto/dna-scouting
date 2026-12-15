// src/pages/guides/RecruitingTimelineGuide.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { GuideLayout } from '../../components/GuideLayout';
import { FourYearTimelineGraphic } from '../../components/hubs/FourYearTimelineGraphic';
import { HubScreenshotFrame } from '../../components/hubs/HubScreenshotFrame';
import { RecruitingTracksMatrix } from '../../components/guides/RecruitingTracksMatrix';

const SECTIONS = [
  { id: 'freshman-year', label: '9th Grade: Build the Foundation' },
  { id: 'sophomore-year', label: '10th Grade: Baseline Numbers & Film' },
  { id: 'junior-year', label: '11th Grade: Active Outreach & Visits' },
  { id: 'senior-year', label: '12th Grade: Offers & Commitment' },
  { id: 'year-by-year-matrix', label: '4-Year Milestone Matrix' },
];

export const RecruitingTimelineGuide = () => {
  return (
    <GuideLayout
      currentSlug="recruiting-timeline"
      metaTitle="4-Year Girls Flag Football Recruiting Timeline (9th–12th Grade) — RushLine Ratings"
      metaDescription="A plain-English 9th through 12th grade recruiting timeline for girls flag football covering GPA, verified combine testing, highlight film, and college coach outreach."
      eyebrow="Recruiting Guide • Timeline"
      title="4-Year Girls Flag Football Recruiting Timeline"
      lead="What actually matters in 9th, 10th, 11th, and 12th grade—so athletes and parents focus on academics, verified testing, film, and outreach in the right order."
      audience="Athletes & Parents (Grades 8–12)"
      readTime="6 min read"
      sections={SECTIONS}
      hubCta={{
        kicker: 'For Athletes',
        breadcrumbLabel: 'For Athletes',
        title: 'Put Your Timeline Into Action',
        body: 'Claim your verified profile, check upcoming Events, and track which college programs match your metrics and GPA.',
        buttonLabel: 'Explore For Athletes',
        to: '/for-athletes',
        secondaryLabel: 'For Parents Hub',
        secondaryTo: '/for-parents',
      }}
    >
      <FourYearTimelineGraphic
        testId="guide-visual-four-year-overview"
        showGuideLink={false}
      />

      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#007A99]">
            How RushLine Ratings Helps • 4-Year Recruiting Roadmap
          </span>
          <h3 className="text-lg font-extrabold text-slate-900">
            Turn This Timeline Into a Trackable Grade-by-Grade Checklist
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Inside your athlete dashboard, the Roadmap tab organizes profile setup, verified laser testing, highlight tape, target school lists, and eligibility center registration into clear milestones so nothing gets missed between 9th and 12th grade.
          </p>
        </div>
        <HubScreenshotFrame
          testId="guide-visual-timeline-roadmap"
          label="4-Year Recruiting Roadmap Tab"
          badge="Athlete Dashboard"
          src="/images/hubs/feature-roadmap-tab.webp"
          alt="Demo RushLine Ratings 4-Year Recruiting Roadmap tab showing completion progress and grade-by-grade recruiting milestones"
          caption="Demo roadmap checklist (fictional athlete): check off milestones across all four years of high school."
          ctaLabel="Create Athlete Profile"
          ctaTo="/for-athletes"
        />
      </div>

      <section id="freshman-year" className="scroll-mt-32 space-y-3">
        <span className="font-metric text-xs font-bold uppercase tracking-wider text-[#007A99]">
          Year 01 • Grade 9
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          9th Grade: Build the Foundation
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Freshman year is not about chasing offers. It is about protecting your GPA, developing athletic speed, and learning how college recruiting works before junior-year pressure hits.
        </p>
        <ul className="space-y-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-5">
          <li><strong>Academics first:</strong> Freshman grades count heavily toward your cumulative GPA. A strong 9th-grade transcript opens merit scholarships at every division later.</li>
          <li><strong>Play multiple sports if you can:</strong> Track, soccer, basketball, and lacrosse build the exact sprint mechanics, footwork, and spatial awareness college flag coaches look for.</li>
          <li><strong>Get comfortable being filmed:</strong> Ask a parent or teammate to record games from an elevated sideline angle rather than ground level behind the bench.</li>
          <li><strong>Optional baseline testing:</strong> Attending one verified event in 9th grade teaches drill technique (5-10-5 starts, 3-cone turns) so your 10th-grade numbers jump cleanly.</li>
        </ul>
      </section>

      <section id="sophomore-year" className="scroll-mt-32 space-y-3">
        <span className="font-metric text-xs font-bold uppercase tracking-wider text-[#007A99]">
          Year 02 • Grade 10
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          10th Grade: Record Baseline Numbers &amp; First Film
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Sophomore year is when you move from curiosity to a real recruiting profile. College coaches start tracking sophomores who show verified speed and clean game tape.
        </p>
        <ul className="space-y-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-5">
          <li><strong>Record verified laser times:</strong> Attend a verified combine or RushLine Verification Clinic to post official 40-yard dash, 5-10-5 shuttle, and 3-cone L-drill benchmarks.</li>
          <li><strong>Build your first 2.5–3 minute reel:</strong> Put your best 4–5 plays in the first 30 seconds. See our{' '}
            <Link to="/guides/film-guide" className="font-bold text-[#007A99] hover:underline">
              Recruiting Film Guide
            </Link>{' '}for exact camera angles and clip order.</li>
          <li><strong>Research 25–30 realistic schools:</strong> Use the{' '}
            <Link to="/colleges" className="font-bold text-[#007A99] hover:underline">
              College Directory
            </Link>{' '}to shortlist NCAA, NAIA, and NJCAA programs that fit your academic major, geography, and playing level.</li>
          <li><strong>Start filling out recruiting questionnaires:</strong> Official athletics websites almost always have a free online recruiting questionnaire—complete them for every school on your list.</li>
        </ul>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 pt-5">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#007A99]">
              How RushLine Ratings Helps • Sophomore &amp; Junior Outreach
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Email College Coaches With Verified Metrics &amp; Film Pre-Filled
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              When outreach picks up in late 10th and 11th grade, open any program in the College Directory to launch the Email Coaches modal. It inserts your verified RushLine Score, laser 40-yard and shuttle splits, GPA, Hudl film, and profile link directly into Gmail, Outlook, Yahoo, or Apple Mail.
            </p>
          </div>
          <HubScreenshotFrame
            testId="guide-visual-timeline-email-coaches"
            label="Email Coaches Modal"
            badge="Outreach Milestone"
            src="/images/hubs/feature-email-coaches.webp"
            alt="Demo Email Coaches modal showing an auto-filled recruiting email with verified combine metrics, GPA, highlight film, and verified profile link"
            caption="Demo coach email (fictional athlete and college): send structured outreach directly from your own inbox."
            ctaLabel="Open College Directory"
            ctaTo="/colleges"
          />
        </div>
      </section>

      <section id="junior-year" className="scroll-mt-32 space-y-3">
        <span className="font-metric text-xs font-bold uppercase tracking-wider text-[#007A99]">
          Year 03 • Grade 11
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          11th Grade: Active Coach Outreach &amp; Prospect Days
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Junior year is the primary evaluation window for college women’s flag football staffs. Coaches are actively projecting roster needs and scholarship budgets for your graduation class.
        </p>
        <ul className="space-y-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-5">
          <li><strong>Register with eligibility centers:</strong> Open your NCAA Eligibility Center and/or PlayNAIA account early in 11th grade so there are zero transcript surprises. Review our{' '}
            <Link to="/guides/eligibility" className="font-bold text-[#007A99] hover:underline">
              Eligibility Guide
            </Link>.</li>
          <li><strong>Email coaches with verified data:</strong> Keep emails short—graduation year, primary position, GPA, verified combine metrics, one profile link, and why you like their specific school.</li>
          <li><strong>Pick targeted campus prospect days:</strong> Instead of flying to random showcases, prioritize ID camps hosted by schools that match your target list on the{' '}
            <Link to="/events" className="font-bold text-[#007A99] hover:underline">
              Events Calendar
            </Link>.</li>
          <li><strong>Re-test to show year-over-year growth:</strong> Dropping 0.15 seconds off your shuttle or 40-yard dash between 10th and 11th grade signals trainability to college staffs.</li>
        </ul>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#007A99]">
              How RushLine Ratings Helps • Prospect Days &amp; Clinics
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Filter Upcoming Verification Clinics &amp; College Prospect Days
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Match your junior-year travel budget to real opportunities. The Events tab filters official RushLine Verification Clinics and NCAA, NAIA, and NJCAA campus ID camps by state, division, grade range, and cost.
            </p>
          </div>
          <HubScreenshotFrame
            testId="guide-visual-timeline-events"
            label="Events & Prospect Days Calendar"
            badge="Junior Year Camps"
            src="/images/hubs/feature-events-calendar.webp"
            alt="Demo Events calendar showing upcoming RushLine Verification Clinics and NCAA/NAIA college prospect days with state and division filters"
            caption="Demo events calendar (fictional dates): find regional verification clinics and target-school prospect days."
            ctaLabel="View Verification Clinics"
            ctaTo="/events"
          />
        </div>
      </section>

      <section id="senior-year" className="scroll-mt-32 space-y-3">
        <span className="font-metric text-xs font-bold uppercase tracking-wider text-emerald-700">
          Year 04 • Grade 12
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          12th Grade: Roster Fit, Financial Aid &amp; Commitment
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Senior year is about comparing concrete numbers—not just athletic scholarships, but total out-of-pocket cost, academic fit, and roster depth.
        </p>
        <ul className="space-y-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-5">
          <li><strong>Compare total net cost:</strong> Ask admissions and financial aid for an official estimate combining athletic aid, academic merit scholarships, and grants.</li>
          <li><strong>Ask direct coaching questions:</strong> How many players are at your position? What is the team’s practice and travel schedule? Is the program varsity-funded or transitioning from club?</li>
          <li><strong>Stay active if you are still uncommitted:</strong> Many NAIA, NCAA D2/D3, and NJCAA flag rosters fill late into winter and spring of senior year. Send updated fall/winter film and verified metrics.</li>
        </ul>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#059669]">
              How RushLine Ratings Helps • Profile Analytics
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Track Which Verified .edu Coaches Are Viewing Your Profile
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Before prioritizing campus visits or final offers, check the Analytics tab to see 14-day .edu recruiter activity, distinct college programs reviewing your metrics, and follow up with coaches showing real interest.
            </p>
          </div>
          <HubScreenshotFrame
            testId="guide-visual-timeline-analytics"
            label="Profile Analytics Tab"
            badge=".EDU Coach Views"
            src="/images/hubs/feature-analytics-tab.webp"
            alt="Demo Profile Analytics tab showing 14-day verified .edu college coach activity chart and list of visiting college staffs"
            caption="Demo analytics view (fictional schools): measure coach momentum and follow up after verified profile views."
            ctaLabel="Explore Athlete Dashboard"
            ctaTo="/for-athletes"
          />
        </div>
      </section>

      <section id="year-by-year-matrix" className="scroll-mt-32 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          4-Year Recruiting Milestone Matrix
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Use this four-track matrix to coordinate academics, verified testing, game film, and coach outreach across every year of high school.
        </p>
        <RecruitingTracksMatrix />
      </section>
    </GuideLayout>
  );
};
