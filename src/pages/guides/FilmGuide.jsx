// src/pages/guides/FilmGuide.jsx
import React from 'react';
import { GuideLayout } from '../../components/GuideLayout';
import { HighlightReelAnatomyBar } from '../../components/guides/HighlightReelAnatomyBar';
import { FilmCameraAngleDiagram } from '../../components/guides/FilmCameraAngleDiagram';
import { FilmCameraAngleExamples } from '../../components/guides/FilmCameraAngleExamples';
import { HubScreenshotFrame } from '../../components/hubs/HubScreenshotFrame';

const SECTIONS = [
  { id: 'reel-length', label: 'Ideal Reel Length & First 30 Seconds' },
  { id: 'camera-angles', label: 'Camera Angles & Filming Setup' },
  { id: 'clip-ordering', label: 'Clip Ordering by Position' },
  { id: 'what-coaches-look-for', label: 'What College Flag Coaches Grade' },
  { id: 'common-mistakes', label: 'Film Mistakes to Cut Immediately' },
];

const POSITION_CLIPS = [
  {
    pos: 'Quarterback (QB)',
    order: '1) Downfield accuracy under rush pressure, 2) Quick-game timing and ball placement on outs/crossers, 3) Pocket movement and off-platform throws, 4) Decision-making against zone vs. man.',
    note: 'Include the snap and pre-snap alignment—coaches want to see your footwork and eyes, not just the ball landing.',
  },
  {
    pos: 'Receiver / Slot / Center (WR / C)',
    order: '1) Route separation at the top of breaks (not just busted coverages), 2) Hands catches away from the body, 3) Yards after catch and hip-dip evasion in space, 4) Effort and spacing on plays away from the ball.',
    note: 'Show your release off the line of scrimmage and the full stem of the route.',
  },
  {
    pos: 'Defensive Back / Safety (DB)',
    order: '1) Clean open-field flag pulls in space, 2) Hip transition and recovery speed on vertical routes, 3) Zone awareness, baiting throws, and pass breakups/interceptions, 4) Communication and leverage discipline.',
    note: 'College coaches value consistent open-field flag pulls even more than highlight interceptions on bad throws.',
  },
  {
    pos: 'Rusher / Blitzer (RUSH)',
    order: '1) Get-off burst from the 7-yard rush marker, 2) Pass-rush bend and closing angle without overrunning the QB, 3) Forcing hurried throws or sacks, 4) Discipline containing mobile quarterbacks.',
    note: 'Include clips where you force an incompletion or bad throw, not only flag pulls behind the line.',
  },
];

export const FilmGuide = () => {
  return (
    <GuideLayout
      currentSlug="film-guide"
      metaTitle="Girls Flag Football Recruiting Film Guide — DNA Flag Ratings"
      metaDescription="How to film, edit, and order a girls flag football recruiting highlight reel: ideal length, camera angles, position clip order, and what college coaches actually look for."
      eyebrow="Recruiting Guide • Game Film"
      title="Girls Flag Football Recruiting Film Guide"
      lead="College coaches watch hundreds of highlight links every season. They do not need flashy graphics or music—they need clear angles, honest clips, and your best plays in the first 30 seconds."
      audience="Athletes & Parents"
      readTime="5 min read"
      sections={SECTIONS}
      hubCta={{
        kicker: 'For Athletes',
        breadcrumbLabel: 'For Athletes',
        title: 'Pair Your Game Film With Verified Combine Numbers',
        body: 'Link your Hudl tape and up to three playable Instagram Reels right beside your verified laser times on your DNA Flag Ratings profile.',
        buttonLabel: 'Go to For Athletes',
        to: '/for-athletes',
        secondaryLabel: 'Verification Standards',
        secondaryTo: '/guides/verification-standards',
      }}
    >
      <section id="reel-length" className="scroll-mt-32 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Ideal Reel Length &amp; the First 30 Seconds
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Keep your primary highlight reel between <span className="font-metric font-bold text-slate-900">2:30 and 3:00</span> (roughly 20–26 plays). A tight reel packed with varsity-speed reps beats a 7-minute video padded with routine plays against weak competition.
        </p>
        <HighlightReelAnatomyBar />
      </section>

      <section id="camera-angles" className="scroll-mt-32 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Camera Angles &amp; Filming Setup
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          You do not need an expensive camera crew. A smartphone or camcorder on a sturdy tripod from elevated bleachers produces better recruiting film than handheld sideline zoom.
        </p>
        <FilmCameraAngleDiagram showCaptions={false} />
        <FilmCameraAngleExamples />
        <ul className="space-y-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-5">
          <li><strong>Shoot landscape (horizontal) only:</strong> Vertical phone video cuts off receivers, safeties, and spacing—coaches cannot judge coverage or route leverage.</li>
          <li><strong>Get height:</strong> Top row of bleachers, press box, or an elevated tripod (8–12 ft) lets coaches see the whole field and how you read defenders.</li>
          <li><strong>Stay wide enough to see the secondary:</strong> Do not zoom tight onto the quarterback’s helmet. Keep the quarterback, rusher, and route concepts in frame together.</li>
          <li><strong>Pause and mark yourself before the snap:</strong> Use a brief 1-second freeze frame with a simple circle or arrow over your jersey before the ball is snapped so coaches never waste half the play looking for you.</li>
        </ul>
      </section>

      <section id="clip-ordering" className="scroll-mt-32 space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Clip Ordering by Position
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          If you play both sides of the ball (most high school flag athletes do), start with the position you project best at in college, then follow with your secondary side.
        </p>
        <div className="space-y-4">
          {POSITION_CLIPS.map((item) => (
            <div
              key={item.pos}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-2"
            >
              <h3 className="text-base font-extrabold text-slate-900">{item.pos}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{item.order}</p>
              <p className="text-xs font-medium text-slate-500 pt-1">
                Coach note: {item.note}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#1c7ed6]">
              How DNA Flag Ratings Helps • Profile Film Section
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Host Hudl, YouTube &amp; Instagram Reels Beside Your Verified Splits
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Once your clips are ordered cleanly, link your primary Hudl or YouTube highlight tape and up to three playable Instagram Reels directly in the Film &amp; Reels tab of your athlete profile so coaches evaluate game speed right beside your laser times.
            </p>
          </div>
          <HubScreenshotFrame
            testId="guide-visual-film-profile"
            label="Athlete Profile — Film & Reels Section"
            badge="Hudl & Reels"
            src="/images/hubs/feature-profile-film.webp"
            alt="Demo athlete profile Film and Reels section showing an embedded primary Hudl highlight player alongside three playable Instagram Reels and verified laser speed splits"
            caption="Demo profile film tab (fictional athlete): one clean recruiting link carries both game film and verified speed."
            ctaLabel="Create Athlete Profile"
            ctaTo="/for-athletes"
          />
        </div>
      </section>

      <section id="what-coaches-look-for" className="scroll-mt-32 space-y-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          What College Flag Coaches Actually Look For
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          Highlights show peak moments, but experienced college staffs watch how you move between the highlight moments.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              title: 'Deceleration & Hip Fluidity',
              desc: 'Flag football is won in 5-to-15 yard spaces. Coaches watch whether you sink your hips cleanly out of breaks without extra stutter steps.',
            },
            {
              title: 'Flag-Pull Angles & Closing Burst',
              desc: 'Breaking down under control, tracking the near hip, and finishing a clean pull in space translates directly to college varsity minutes.',
            },
            {
              title: 'Play Speed Against Good Competition',
              desc: 'Include clips against strong tournament or varsity opponents. Coaches can tell immediately when competition speed is slow.',
            },
            {
              title: 'Body Language & Effort',
              desc: 'Sprinting to finish a play from the backside, running crisp decoy routes, and communicating presnap all jump off film.',
            },
          ].map((card) => (
            <div key={card.title} className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <h3 className="text-sm font-extrabold text-slate-900">{card.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0e7490]">
              How DNA Flag Ratings Helps • Sending Film to Coaches
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Send Highlight Film, Verified Times &amp; Profile Link in One Email
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Coaches rarely open heavy video attachments or vague links. Pick any school in the College Directory to launch the Email Coaches modal—it pairs your Hudl link with your graduation year, position, GPA, laser splits, and profile URL automatically.
            </p>
          </div>
          <HubScreenshotFrame
            testId="guide-visual-film-email-coaches"
            label="Email Coaches Modal"
            badge="Film + Metrics"
            src="/images/hubs/feature-email-coaches.webp"
            alt="Demo Email Coaches modal showing an auto-filled college coach email containing a Hudl highlight link, verified laser splits, GPA, and verified athlete profile URL"
            caption="Demo outreach email (fictional athlete and college): send directly through Gmail, Outlook, Yahoo, or Apple Mail."
            ctaLabel="Open College Directory"
            ctaTo="/colleges"
          />
        </div>
      </section>

      <section id="common-mistakes" className="scroll-mt-32 space-y-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Common Film Mistakes to Cut Immediately
        </h2>
        <ul className="space-y-2.5 text-sm text-slate-700 bg-rose-50/50 border border-rose-200/80 rounded-2xl p-5">
          <li><strong>No spot marker before the snap:</strong> If a coach has to rewind twice to figure out which player you are, they will move on.</li>
          <li><strong>Slow-motion replays and flashy transitions:</strong> Coaches need to judge real game speed—keep every clip at 1x speed.</li>
          <li><strong>Only showing touchdowns on blown coverages:</strong> A 60-yard walk-in touchdown where no defender is within 15 yards tells a coach less than a sharp 12-yard dig against tight man coverage.</li>
          <li><strong>Private or login-walled links:</strong> Always test your Hudl, YouTube, or Instagram Reel link in a logged-out browser window before emailing coaches.</li>
        </ul>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#d6336c]">
              How DNA Flag Ratings Helps • Social Bio Toolkit
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Share Your Highlight Film Cleanly in Your Instagram &amp; X Bio
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              College coaches frequently check Instagram after reading an email. Use the Social Bio Toolkit inside your athlete portal to copy a formatted bio linking straight to your playable film, verified metrics, and shareable stat graphics.
            </p>
          </div>
          <HubScreenshotFrame
            testId="guide-visual-film-social-toolkit"
            label="Social Bio Toolkit & Shareable Graphics"
            badge="Instagram & X"
            src="/images/hubs/feature-social-bio-toolkit.webp"
            alt="Demo Social Bio Toolkit showing a formatted copy-paste Instagram recruiting bio with profile link beside a shareable verified stat graphic card"
            caption="Demo toolkit preview (fictional athlete): route coaches straight from Instagram to your public highlight film."
            ctaLabel="Explore Athlete Tools"
            ctaTo="/for-athletes"
          />
        </div>
      </section>
    </GuideLayout>
  );
};
