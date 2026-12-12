// src/pages/guides/RecruitingTimelineGuide.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { GuideLayout } from '../../components/GuideLayout';

const SECTIONS = [
  { id: 'freshman-year', label: '9th Grade: Build the Foundation' },
  { id: 'sophomore-year', label: '10th Grade: Baseline Numbers & Film' },
  { id: 'junior-year', label: '11th Grade: Active Outreach & Visits' },
  { id: 'senior-year', label: '12th Grade: Offers & Commitment' },
  { id: 'year-by-year-matrix', label: '4-Year Milestone Matrix' },
];

const YEAR_MATRIX = [
  {
    grade: '9th Grade',
    academics: 'Protect GPA from day one; confirm college-prep core classes.',
    testing: 'Optional baseline combine to learn drill mechanics.',
    film: 'Record games from an elevated sideline angle; learn what good clips look like.',
    outreach: 'No mass emailing yet; follow college programs to learn divisions.',
  },
  {
    grade: '10th Grade',
    academics: 'Target 3.2+ GPA; review NCAA/NAIA core courses with counselor.',
    testing: 'Record first laser-timed 40, shuttle, and 3-cone at a verified event.',
    film: 'Publish a clean 2.5–3 minute highlight reel after your season.',
    outreach: 'Build a 25–30 school target list across NCAA, NAIA, and NJCAA; send intro emails.',
  },
  {
    grade: '11th Grade',
    academics: 'Register with NCAA Eligibility Center and/or PlayNAIA; take SAT/ACT if needed.',
    testing: 'Re-test to show verified speed/agility progression for recruiting boards.',
    film: 'Update top 5 clips first; add 1–2 full-game links if coaches request them.',
    outreach: 'Email coaches consistently; attend targeted campus prospect days and unofficial visits.',
  },
  {
    grade: '12th Grade',
    academics: 'Submit college applications and FAFSA early; verify final core-course credits.',
    testing: 'Optional final verification if still targeting open roster spots.',
    film: 'Send senior mid-season updates to active staffs on your shortlist.',
    outreach: 'Compare total financial aid packages (athletic + merit), ask roster questions, commit.',
  },
];

export const RecruitingTimelineGuide = () => {
  return (
    <GuideLayout
      currentSlug="recruiting-timeline"
      metaTitle="4-Year Girls Flag Football Recruiting Timeline (9th–12th Grade) — DNA Flag Ratings"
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
      <section id="freshman-year" className="scroll-mt-32 space-y-3">
        <span className="font-metric text-xs font-bold uppercase tracking-wider text-[#1c7ed6]">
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
        <span className="font-metric text-xs font-bold uppercase tracking-wider text-[#1c7ed6]">
          Year 02 • Grade 10
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          10th Grade: Record Baseline Numbers &amp; First Film
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Sophomore year is when you move from curiosity to a real recruiting profile. College coaches start tracking sophomores who show verified speed and clean game tape.
        </p>
        <ul className="space-y-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-5">
          <li><strong>Record verified laser times:</strong> Attend a verified combine or DNA clinic to post official 40-yard dash, 5-10-5 shuttle, and 3-cone L-drill benchmarks.</li>
          <li><strong>Build your first 2.5–3 minute reel:</strong> Put your best 4–5 plays in the first 30 seconds. See our{' '}
            <Link to="/guides/film-guide" className="font-bold text-[#1c7ed6] hover:underline">
              Recruiting Film Guide
            </Link>{' '}for exact camera angles and clip order.</li>
          <li><strong>Research 25–30 realistic schools:</strong> Use the{' '}
            <Link to="/colleges" className="font-bold text-[#1c7ed6] hover:underline">
              College Directory
            </Link>{' '}to shortlist NCAA, NAIA, and NJCAA programs that fit your academic major, geography, and playing level.</li>
          <li><strong>Start filling out recruiting questionnaires:</strong> Official athletics websites almost always have a free online recruiting questionnaire—complete them for every school on your list.</li>
        </ul>
      </section>

      <section id="junior-year" className="scroll-mt-32 space-y-3">
        <span className="font-metric text-xs font-bold uppercase tracking-wider text-[#d6336c]">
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
            <Link to="/guides/eligibility" className="font-bold text-[#1c7ed6] hover:underline">
              Eligibility Guide
            </Link>.</li>
          <li><strong>Email coaches with verified data:</strong> Keep emails short—graduation year, primary position, GPA, verified combine metrics, one profile link, and why you like their specific school.</li>
          <li><strong>Pick targeted campus prospect days:</strong> Instead of flying to random showcases, prioritize ID camps hosted by schools that match your target list on the{' '}
            <Link to="/events" className="font-bold text-[#1c7ed6] hover:underline">
              Events Calendar
            </Link>.</li>
          <li><strong>Re-test to show year-over-year growth:</strong> Dropping 0.15 seconds off your shuttle or 40-yard dash between 10th and 11th grade signals trainability to college staffs.</li>
        </ul>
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
      </section>

      <section id="year-by-year-matrix" className="scroll-mt-32 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          4-Year Recruiting Milestone Matrix
        </h2>
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="divide-y divide-slate-200">
            {YEAR_MATRIX.map((row) => (
              <div key={row.grade} className="p-5 sm:p-6 space-y-3">
                <div className="font-metric text-sm font-extrabold uppercase tracking-wider text-[#1c7ed6]">
                  {row.grade}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                      Academics
                    </span>
                    <span className="text-slate-800">{row.academics}</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                      Athletic Testing
                    </span>
                    <span className="text-slate-800">{row.testing}</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                      Highlight Film
                    </span>
                    <span className="text-slate-800">{row.film}</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                      Coach Outreach
                    </span>
                    <span className="text-slate-800">{row.outreach}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </GuideLayout>
  );
};
