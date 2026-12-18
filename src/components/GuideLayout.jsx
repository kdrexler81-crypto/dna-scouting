// src/components/GuideLayout.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { getSeoForPath } from '../config/seo';

export const ALL_GUIDES = [
  {
    slug: 'recruiting-timeline',
    path: '/guides/recruiting-timeline',
    title: '4-Year Recruiting Timeline',
    shortDesc: '9th–12th grade milestones for academics, testing, film, and outreach.',
  },
  {
    slug: 'film-guide',
    path: '/guides/film-guide',
    title: 'Recruiting Film Guide',
    shortDesc: 'Reel length, camera angles, clip order, and what coaches actually grade.',
  },
  {
    slug: 'eligibility',
    path: '/guides/eligibility',
    title: 'NCAA / NAIA / NJCAA Eligibility',
    shortDesc: 'Plain-English comparison of divisions, GPA baselines, and aid paths.',
  },
  {
    slug: 'verification-standards',
    path: '/guides/verification-standards',
    title: 'Verification Standards',
    shortDesc: 'Laser timing vs. clinic drills, middle school scaling, and auditing.',
  },
];

export const GuideLayout = ({
  currentSlug,
  metaTitle,
  metaDescription,
  eyebrow,
  title,
  lead,
  readTime,
  audience,
  sections = [],
  hubCta,
  children,
}) => {
  const guideSeo = getSeoForPath(`/guides/${currentSlug}`);
  usePageMeta({
    ...guideSeo,
    title: metaTitle || guideSeo.title,
    description: metaDescription || guideSeo.description,
    canonicalPath: `/guides/${currentSlug}`,
  });

  const otherGuides = ALL_GUIDES.filter((g) => g.slug !== currentSlug);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-white text-slate-900 pb-20">
      {/* HEADER + BREADCRUMB */}
      <section className="bg-slate-50 border-b border-slate-200 py-10 sm:py-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500 mb-4"
          >
            <Link to="/" className="hover:text-[#007A99] transition-colors">
              Home
            </Link>
            <ChevronRight size={13} className="text-slate-400 shrink-0" />
            <Link
              to={hubCta?.to || '/for-parents'}
              className="hover:text-[#007A99] transition-colors"
            >
              {hubCta?.breadcrumbLabel || 'Recruiting Guides'}
            </Link>
            <ChevronRight size={13} className="text-slate-400 shrink-0" />
            <span className="text-slate-900 font-bold">{title}</span>
          </nav>

          <div className="max-w-3xl">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#007A99]">
              {eyebrow}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-2 leading-[1.08]">
              {title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mt-3.5 leading-relaxed">
              {lead}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-5 text-xs font-semibold text-slate-500">
              {audience && (
                <span className="bg-white border border-slate-200 px-3 py-1 rounded-md text-slate-700">
                  Audience: {audience}
                </span>
              )}
              {readTime && (
                <span className="font-metric bg-white border border-slate-200 px-3 py-1 rounded-md text-slate-700">
                  {readTime}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BODY + JUMP ANCHORS */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* JUMP-TO-SECTION NAV */}
          <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-32 space-y-5 min-w-0">
            {sections.length > 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-slate-500 mb-3">
                  On This Page
                </p>
                <ol className="space-y-2">
                  {sections.map((sec, idx) => (
                    <li key={sec.id}>
                      <a
                        href={`#${sec.id}`}
                        className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#007A99] transition-colors leading-snug"
                      >
                        <span className="font-metric text-[11px] font-bold text-slate-400 pt-0.5 shrink-0">
                          0{idx + 1}
                        </span>
                        <span>{sec.label}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {hubCta && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#007A99]">
                  {hubCta.kicker || 'Next Step'}
                </p>
                <p className="text-sm font-extrabold text-slate-900 leading-snug">
                  {hubCta.title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {hubCta.body}
                </p>
                <Link
                  to={hubCta.to}
                  className="w-full min-h-[40px] px-4 py-2.5 rounded-xl bg-[#0A192F] hover:bg-[#132F4C] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  {hubCta.buttonLabel} <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </aside>

          {/* MAIN ARTICLE */}
          <article className="lg:col-span-8 xl:col-span-9 min-w-0 space-y-12">
            {children}

            {/* CONTEXTUAL BOTTOM CTA BACK TO ROLE HUB */}
            {hubCta && (
              <section className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="max-w-xl">
                  <span className="block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#007A99]">
                    {hubCta.kicker || 'Continue Exploring'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 mt-1">
                    {hubCta.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {hubCta.body}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                  <Link
                    to={hubCta.to}
                    className="min-h-[44px] px-5 py-3 rounded-xl bg-[#0A192F] hover:bg-[#132F4C] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                  >
                    {hubCta.buttonLabel} <ArrowRight size={14} />
                  </Link>
                  {hubCta.secondaryTo && (
                    <Link
                      to={hubCta.secondaryTo}
                      className="min-h-[44px] px-5 py-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                    >
                      {hubCta.secondaryLabel}
                    </Link>
                  )}
                </div>
              </section>
            )}

            {/* OTHER RECRUITING GUIDES */}
            <section className="pt-4 border-t border-slate-200">
              <h2 className="text-lg font-extrabold text-slate-900 mb-4">
                More Girls Flag Football Recruiting Guides
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {otherGuides.map((guide) => (
                  <Link
                    key={guide.slug}
                    to={guide.path}
                    className="group bg-white border border-slate-200 hover:border-[#007A99] rounded-xl p-4 flex flex-col justify-between transition-colors"
                  >
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-[#007A99] transition-colors">
                        {guide.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {guide.shortDesc}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#007A99]">
                      Read Guide <ArrowRight size={12} />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
};
