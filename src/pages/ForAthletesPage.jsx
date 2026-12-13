// src/pages/ForAthletesPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { HubScreenshotFrame } from '../components/hubs/HubScreenshotFrame';
import { ScoringWeightVisual } from '../components/hubs/ScoringWeightVisual';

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

const AthleteProfileFallback = () => (
  <div className="space-y-3 text-left">
    <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
      <div>
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
          Verified DNA Prospect
        </span>
        <p className="text-base font-extrabold text-slate-900 mt-1">Maya Brooks (Demo)</p>
        <p className="text-xs text-slate-500">WR / DB • Class of 2028 • GPA 3.88</p>
      </div>
      <div className="text-right bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
        <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">DNA Score</span>
        <span className="font-metric text-xl font-extrabold text-[#d6336c]">8.6</span>
      </div>
    </div>
    <div className="grid grid-cols-3 gap-2">
      {[
        { label: '40-Yd Laser', val: '5.26s' },
        { label: '5-10-5 Laser', val: '4.72s' },
        { label: 'L-Drill Laser', val: '7.58s' },
      ].map((m) => (
        <div key={m.label} className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-center">
          <span className="block text-[10px] font-bold uppercase text-slate-500">{m.label}</span>
          <span className="font-metric text-sm font-extrabold text-[#1c7ed6]">{m.val}</span>
        </div>
      ))}
    </div>
  </div>
);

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
                className="min-h-[44px] px-6 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white bg-[#1c7ed6] hover:bg-[#1971c2] shadow-xs transition-colors inline-flex items-center gap-2"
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
        {/* SECTION 1: ALTERNATING SPLIT — TEXT LEFT, PROFILE SCREENSHOT RIGHT */}
        <section aria-labelledby="athlete-steps-heading" className="space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4 min-w-0">
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#d6336c]">
                Your Verified Recruiting Card
              </span>
              <h2
                id="athlete-steps-heading"
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 leading-tight"
              >
                One Verified Link for Times, Film, and Academics
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Coaches evaluate dozens of prospects in a single sitting. Instead of burying your numbers across social bios and emails, your DNA profile displays staff-locked laser splits right beside your GPA, clinic history, and highlight links.
              </p>
              <ul className="space-y-2 text-sm text-slate-700 pt-1">
                <li className="flex items-start gap-2.5">
                  <span className="font-metric text-xs font-bold text-[#1c7ed6] pt-0.5">01</span>
                  <span>Electronic laser badges verify each timed combine station.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-metric text-xs font-bold text-[#1c7ed6] pt-0.5">02</span>
                  <span>Best verified marks carry forward automatically across events.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-metric text-xs font-bold text-[#1c7ed6] pt-0.5">03</span>
                  <span>Update your GPA, Hudl tape, and Instagram Reels anytime.</span>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7 min-w-0">
              <HubScreenshotFrame
                testId="hub-visual-athlete-profile"
                label="Verified Athlete Profile"
                badge="Laser Verified"
                src="/images/hubs/athlete-profile-verified.webp"
                alt="Demo verified DNA Flag Ratings athlete profile showing laser-timed 40-yard dash, 5-10-5 shuttle, L-drill, catching percentage, flag pull percentage, and clinic history"
                caption="Demo profile (fictional athlete): electronic laser-timed splits stay staff-locked while athletes keep academics, awards, and film updated."
                fallbackPreview={<AthleteProfileFallback />}
              />
            </div>
          </div>

          {/* 3-STEP WORKFLOW ROW */}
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

        {/* SECTION 2: ALTERNATING SPLIT — SCORING WEIGHT DIAGRAM LEFT, STATION BREAKDOWN RIGHT */}
        <section aria-labelledby="athlete-metrics-heading">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-6 min-w-0">
              <ScoringWeightVisual />
            </div>

            <div className="lg:col-span-6 space-y-5 min-w-0">
              <div>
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
                  Every station has a clear purpose on a college recruiting board. Timed measurables drive <span className="font-metric font-bold text-slate-900">70–75%</span> of your DNA Score, and clinic drills contribute <span className="font-metric font-bold text-slate-900">25–30%</span>.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-200">
                {VERIFIED_METRICS.map((row) => (
                  <div key={row.metric} className="px-5 py-4 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900">{row.metric}</span>
                      <span className="font-metric text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                        {row.standard}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {row.why}
                    </p>
                  </div>
                ))}
              </div>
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
              Start With the Guides Every Prospect Needs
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
              className="min-h-[44px] px-6 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white bg-[#1c7ed6] hover:bg-[#1971c2] transition-colors inline-flex items-center gap-2"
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
