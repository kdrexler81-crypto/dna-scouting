// src/pages/ForAthletesPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';

const VERIFIED_METRICS = [
  {
    metric: '5-10-5 Pro Shuttle',
    standard: 'Electronic laser gates',
    why: 'Shows short-area change of direction—the single most tested trait on a flag field.',
  },
  {
    metric: '3-Cone L-Drill',
    standard: 'Electronic laser gates',
    why: 'Measures hip fluidity, bend, and deceleration in tight coverage or route breaks.',
  },
  {
    metric: '40-Yard Dash',
    standard: 'Electronic laser gates',
    why: 'Gives college staffs a verified straight-line speed benchmark across regions.',
  },
  {
    metric: 'Clinic Skill Stations',
    standard: 'Staff-graded reps',
    why: 'Evaluates flag pulling, catching consistency, and quarterback throwing accuracy.',
  },
  {
    metric: 'Max Speed (10m Fly)',
    standard: 'Display-only metric',
    why: 'Shown on your profile for top-end speed context without distorting your composite DNA Score.',
  },
];

const THREE_STEPS = [
  {
    num: '01',
    title: 'Record Verified Numbers',
    body: 'Attend a DNA Verification Event or approved combine. Electronic timing gates capture your 40-yard dash, 5-10-5 shuttle, and 3-cone L-drill alongside staff-graded skill reps.',
  },
  {
    num: '02',
    title: 'Claim Your Athlete Profile',
    body: 'Use your family access code to activate your account. Your verified testing metrics stay staff-locked for credibility, while you update your GPA, Hudl film, Instagram Reels, and season stats anytime.',
  },
  {
    num: '03',
    title: 'Get Seen by College Staffs',
    body: 'Share one clean recruiting link with coaches across 320+ NCAA, NAIA, and NJCAA programs. Track verified .edu coach views and reply through your parent-moderated inbox.',
  },
];

const ATHLETE_GUIDES = [
  {
    tag: 'Planning',
    title: '4-Year Recruiting Timeline',
    summary: 'Grade-by-grade milestones from 9th through 12th grade for GPA, combine testing, highlight film, and coach outreach.',
    to: '/guides/recruiting-timeline',
  },
  {
    tag: 'Film',
    title: 'Recruiting Film Guide',
    summary: 'Exact reel length, camera angles, and position-by-position clip order that college flag coaches expect to see.',
    to: '/guides/film-guide',
  },
  {
    tag: 'Testing',
    title: 'Verification Standards',
    summary: 'How laser timing, clinic drills (25–30%), timed measurables (70–75%), and middle school scaling work.',
    to: '/guides/verification-standards',
  },
];

const ATHLETE_FAQS = [
  {
    q: 'Do I need a verified combine before college coaches will take my email seriously?',
    a: 'Game film comes first, but verified numbers back up what coaches see on tape. When a college coach reviews 200 emails from different states, laser-timed shuttle and 40-yard marks prove your speed is real and not a generous stopwatch estimate.',
  },
  {
    q: 'What if I am in 6th, 7th, or 8th grade?',
    a: 'Middle school athletes compete on a dedicated Middle School Leaderboard (Grades 6–8) with developmental benchmarks scaled to their grade level. You can track your year-over-year progress long before high school recruiting begins.',
  },
  {
    q: 'Can I edit my own GPA, highlight links, and bio after claiming my profile?',
    a: 'Yes. Once your family claims your profile, you can update your photo, GPA, Hudl links, playable Instagram Reels, and season stats whenever they change. Only verified combine scores remain locked by DNA staff so recruiters trust the data.',
  },
  {
    q: 'Who can see my full combine times and contact information?',
    a: 'Public visitors only see your name, position, graduation year, basic overview, and DNA Score. Verified drill breakdowns, academic details, and coach contact paths stay locked behind account login—and college coach messages require parent approval.',
  },
];

export const ForAthletesPage = ({ onOpenLogin }) => {
  usePageMeta({
    title: 'For Athletes | Verified Girls Flag Football Profiles — DNA Flag Ratings',
    description:
      'Learn how verified combine measurables, DNA Scores, and athlete recruiting profiles help girls flag football players connect with 320+ college programs.',
  });

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-white text-slate-900 pb-20">
      {/* HERO */}
      <section className="bg-slate-50 border-b border-slate-200 py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1c7ed6]">
              For Athletes
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-2 leading-[1.08]">
              Verified Numbers College Flag Coaches Actually Trust
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mt-4 leading-relaxed">
              Every athlete says she is fast. Laser-timed combine marks and clean game film prove it. Put your verified times, DNA Score, academics, and highlights in one link built for college flag recruiting.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-7">
              <button
                type="button"
                onClick={() => onOpenLogin && onOpenLogin('athlete_signup')}
                className="min-h-[44px] px-6 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white shadow-xs hover:opacity-95 transition-opacity inline-flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
              >
                Claim Your Athlete Profile <ArrowRight size={15} />
              </button>
              <Link
                to="/events"
                className="min-h-[44px] px-5 py-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-extrabold uppercase tracking-wider text-slate-900 inline-flex items-center gap-2 transition-colors"
              >
                Find a Verification Event
              </Link>
              <Link
                to="/"
                className="min-h-[44px] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#1c7ed6] hover:underline inline-flex items-center gap-1"
              >
                View National Leaderboard <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
        {/* SECTION 1: 3-STEP FLOW */}
        <section aria-labelledby="athlete-steps-heading">
          <div className="max-w-2xl mb-8">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#d6336c]">
              3-Step Recruiting Workflow
            </span>
            <h2
              id="athlete-steps-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1.5"
            >
              How Your Verified Profile Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
              No complicated setup. Get tested once, keep your film and grades current, and let verified data do the talking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {THREE_STEPS.map((step) => (
              <div
                key={step.num}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block font-metric text-xs font-bold text-[#1c7ed6] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md mb-4">
                    STEP {step.num}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: WHAT GETS MEASURED */}
        <section aria-labelledby="athlete-metrics-heading">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div className="max-w-2xl">
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1c7ed6]">
                Combine Standards
              </span>
              <h2
                id="athlete-metrics-heading"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1.5"
              >
                What Gets Tested on Clinic Day
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                Your DNA Score weights laser-timed athletic measurables at{' '}
                <span className="font-metric font-bold text-slate-900">70–75%</span> and clinic skill drills at{' '}
                <span className="font-metric font-bold text-slate-900">25–30%</span>, adjusted by position so quarterbacks, receivers, defenders, and rushers are judged fairly.
              </p>
            </div>
            <Link
              to="/guides/verification-standards"
              className="text-xs font-extrabold uppercase tracking-wider text-[#1c7ed6] hover:underline inline-flex items-center gap-1.5 shrink-0"
            >
              Read Full Verification Standards <ArrowRight size={14} />
            </Link>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="hidden md:grid md:grid-cols-12 bg-slate-50 border-b border-slate-200 px-6 py-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <div className="col-span-3">Station</div>
              <div className="col-span-3">Timing / Standard</div>
              <div className="col-span-6">Why College Coaches Care</div>
            </div>
            <div className="divide-y divide-slate-200">
              {VERIFIED_METRICS.map((row) => (
                <div
                  key={row.metric}
                  className="px-5 sm:px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-start"
                >
                  <div className="md:col-span-3 font-bold text-sm text-slate-900">
                    {row.metric}
                  </div>
                  <div className="md:col-span-3">
                    <span className="inline-block font-metric text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-md">
                      {row.standard}
                    </span>
                  </div>
                  <div className="md:col-span-6 text-sm text-slate-600 leading-relaxed">
                    {row.why}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: GUIDES FOR ATHLETES */}
        <section aria-labelledby="athlete-guides-heading">
          <div className="max-w-2xl mb-6">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1c7ed6]">
              Recruiting Playbook
            </span>
            <h2
              id="athlete-guides-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1.5"
            >
              Start With the Two Guides Every Prospect Needs
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ATHLETE_GUIDES.map((guide) => (
              <Link
                key={guide.to}
                to={guide.to}
                className="group bg-white border border-slate-200 hover:border-[#1c7ed6] rounded-2xl p-6 flex flex-col justify-between transition-colors"
              >
                <div>
                  <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#1c7ed6] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md mb-3">
                    {guide.tag}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-[#1c7ed6] transition-colors">
                    {guide.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {guide.summary}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1c7ed6]">
                  Read Guide <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* SECTION 4: ATHLETE FAQ */}
        <section aria-labelledby="athlete-faq-heading">
          <div className="max-w-2xl mb-6">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#d6336c]">
              Common Questions
            </span>
            <h2
              id="athlete-faq-heading"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1.5"
            >
              Athlete FAQ
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ATHLETE_FAQS.map((item) => (
              <div
                key={item.q}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6"
              >
                <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                  {item.q}
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="bg-slate-50 border border-slate-200 rounded-2xl sm:rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1c7ed6]">
              Ready to Build Your Profile?
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1.5">
              Claim Your Profile or Sign Up for an Upcoming Event
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Already attended a DNA clinic? Grab your family access code and sign in now. Need verified times first? Check the national Events calendar.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenLogin && onOpenLogin('athlete_signup')}
              className="min-h-[44px] px-6 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white hover:opacity-95 transition-opacity inline-flex items-center gap-2"
              style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
            >
              Claim Profile <ArrowRight size={15} />
            </button>
            <Link
              to="/events"
              className="min-h-[44px] px-5 py-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-extrabold uppercase tracking-wider text-slate-900 inline-flex items-center gap-2 transition-colors"
            >
              Browse Events
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
