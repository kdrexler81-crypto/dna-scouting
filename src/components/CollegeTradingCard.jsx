// src/components/CollegeTradingCard.jsx
import React from 'react';
import {
  MapPin, Star, Flag, User, Mail, Phone, ClipboardList, ExternalLink, Lock
} from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';

export const getQuestionnaireUrl = (school = {}) => {
  const raw = String(
    school.questionnaireUrl || school.questionnaire || school.recruitUrl || ''
  ).trim();
  if (!raw) return '';
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
};

export const CollegeTradingCard = ({
  school,
  isLocked = false,
  starred = false,
  savingTarget = false,
  canStar = false,
  onToggleStar,
  onReport,
  onEmailClick,
  matchPct = null,
  matchReason = '',
}) => {
  const phoneNum = school.phone || school.coachPhone || school.phoneNumber || '';
  const questionnaireLink = getQuestionnaireUrl(school);

  return (
    <div
      data-testid="college-trading-card"
      className="w-full max-w-full min-w-0 bg-white rounded-2xl border border-[#B8C4D0] hover:border-[#00E5FF] hover:shadow-lg flex flex-col justify-between overflow-hidden transition-all shadow-xs group"
    >
      {/* TOP BAR — Midnight Navy Band + Electric Cyan Rush-Line Strip */}
      <div>
        <div
          data-testid="college-card-accent"
          className="h-1 w-full bg-[#00E5FF]"
        />
        <div
          data-testid="college-card-header"
          className="px-4 py-2.5 flex items-center justify-between gap-2 bg-[#0A192F] border-b border-[#132F4C]"
        >
          <div className="flex items-center gap-1.5 flex-wrap min-w-0 flex-1">
            <span className="px-2.5 py-0.5 rounded-md bg-[#132F4C] text-[#00E5FF] border border-[#00E5FF]/35 text-[10px] font-extrabold uppercase tracking-wider">
              {school.division || 'College'}
            </span>
            {school.activelyRecruiting && (
              <span className="px-2 py-0.5 rounded-md bg-[#132F4C] text-white border border-[#00E5FF]/40 text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-pulse" /> Recruiting
              </span>
            )}
            {matchPct && (
              <span className="px-2 py-0.5 rounded-md bg-[#00E5FF] text-[#0A192F] text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 font-metric">
                <Star size={10} className="fill-[#0A192F] text-[#0A192F]" /> {matchPct}%
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="flex items-center gap-1 text-[11px] font-bold text-[#B8C4D0] font-metric">
              <MapPin size={11} className="text-[#00E5FF]" />
              {school.state || 'USA'}
            </span>

            {canStar && (
              <button
                type="button"
                onClick={() => onToggleStar?.(school)}
                disabled={savingTarget}
                title={starred ? 'Remove from Target Schools' : 'Save to Target Schools'}
                className={`p-1 rounded-md border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] ${
                  starred
                    ? 'bg-[#00E5FF] border-[#00E5FF] text-[#0A192F]'
                    : 'bg-[#132F4C] border-[#B8C4D0]/30 text-[#B8C4D0] hover:text-[#00E5FF] hover:border-[#00E5FF]/60'
                }`}
              >
                <Star size={13} className={starred ? 'fill-[#0A192F]' : ''} />
              </button>
            )}
          </div>
        </div>

        {/* LARGE CENTERED CREST WELL (Crisp White) & SCHOOL NAME */}
        <div className="px-5 pt-6 pb-4 text-center flex flex-col items-center bg-white">
          <div className="w-24 h-24 rounded-2xl bg-white border border-[#B8C4D0]/80 flex items-center justify-center mb-3.5 shadow-2xs transform group-hover:scale-105 transition-transform overflow-hidden">
            <div className="scale-125">
              <CollegeLogo school={school} size="lg" />
            </div>
          </div>
          <h2 className="text-base font-extrabold text-[#0A192F] leading-snug line-clamp-2 min-h-[2.5rem] flex items-center justify-center font-metric tracking-tight">
            {school.name}
          </h2>
          {matchReason && (
            <span className="text-[10px] font-bold text-[#007A99] uppercase tracking-wider mt-1">
              {matchReason}
            </span>
          )}
        </div>
      </div>

      {/* CONTACT PANEL + ACTION BUTTONS */}
      <div className="px-4 pb-4 flex-1 flex flex-col justify-end">
        {((Array.isArray(school.recruitingNeeds) && school.recruitingNeeds.length > 0) || school.recruitingNote) && (
          <div className="rounded-xl bg-slate-50 border border-[#B8C4D0]/70 p-3 mb-3 space-y-2">
            {Array.isArray(school.recruitingNeeds) && school.recruitingNeeds.length > 0 && (
              <div>
                <span className="block text-[9px] font-extrabold uppercase tracking-widest text-[#007A99] mb-1.5">
                  Team Needs
                </span>
                <div className="flex flex-wrap gap-1">
                  {school.recruitingNeeds.map((need, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-[#132F4C] text-white text-[10px] font-extrabold"
                    >
                      {need}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {school.recruitingNote && (
              <p className="text-[11px] font-semibold text-[#0A192F] leading-snug">
                {school.recruitingNote}
              </p>
            )}
          </div>
        )}

        <div className="relative rounded-xl bg-slate-50 border border-[#B8C4D0]/70 p-3.5 mb-3.5 overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest">
              Recruiting Contact
            </span>
            {!isLocked && onReport && (
              <button
                type="button"
                onClick={() => onReport(school)}
                title="Report outdated coach or email"
                className="text-[10px] font-semibold text-slate-500 hover:text-[#0A192F] flex items-center gap-1 transition-colors"
              >
                <Flag size={10} /> Report
              </button>
            )}
          </div>

          <div
            style={isLocked ? { filter: 'blur(6px)', WebkitFilter: 'blur(6px)' } : {}}
            className={`space-y-1.5 text-xs font-semibold text-[#0A192F] ${
              isLocked ? 'select-none pointer-events-none opacity-50' : ''
            }`}
          >
            <div className="flex items-center gap-2 min-w-0 truncate">
              <User size={12} className="text-slate-500 shrink-0" />
              <span className="truncate">
                {isLocked ? 'Coach Alex Morgan' : school.coach || 'Contact Athletics'}
              </span>
            </div>

            <div className="flex items-center gap-2 min-w-0 truncate">
              <Mail size={12} className="text-[#007A99] shrink-0" />
              {isLocked ? (
                <span>coach@university.edu</span>
              ) : school.email ? (
                <button
                  type="button"
                  onClick={() => onEmailClick?.(school)}
                  className="text-[#007A99] hover:text-[#0A192F] hover:underline truncate text-left min-w-0"
                >
                  {school.email}
                </button>
              ) : (
                <span className="text-slate-400">Lookup Staff Directory</span>
              )}
            </div>

            <div className="flex items-center gap-2 min-w-0 truncate">
              <Phone size={12} className="text-[#007A99] shrink-0" />
              {isLocked ? (
                <span>(555) 234-5678</span>
              ) : phoneNum ? (
                <a
                  href={`tel:${phoneNum.replace(/[^\d+]/g, '')}`}
                  className="text-[#0A192F] hover:text-[#007A99] font-metric truncate"
                >
                  {phoneNum}
                </a>
              ) : (
                <span className="text-slate-400 font-normal">Phone not listed</span>
              )}
            </div>
          </div>

          {isLocked && (
            <div className="absolute inset-0 bg-slate-200/50 backdrop-blur-[2px] flex items-center justify-center p-2">
              <div className="bg-white px-3 py-1.5 rounded-lg border border-[#B8C4D0] shadow-xs flex items-center gap-1.5">
                <Lock size={11} className="text-[#007A99]" />
                <span className="text-[10px] font-bold text-[#0A192F]">Login to Unlock</span>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          {!isLocked && questionnaireLink && (
            <a
              href={questionnaireLink}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2 px-3 rounded-xl bg-white hover:bg-[#0A192F] text-[#007A99] hover:text-white border border-[#007A99] text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <ClipboardList size={13} /> Questionnaire <ExternalLink size={11} />
            </a>
          )}

          {isLocked ? (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-[#0A192F] text-[#0A192F] hover:text-white border border-[#0A192F] text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <Lock size={12} /> Portal Login to Contact
            </button>
          ) : school.email ? (
            <button
              type="button"
              onClick={() => onEmailClick?.(school)}
              className="w-full py-2.5 px-3 rounded-xl bg-[#0A192F] hover:bg-[#132F4C] text-white text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <Mail size={13} className="text-[#00E5FF]" /> Email Coaching Staff
            </button>
          ) : (
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(
                `${school.name} women's flag football coach email staff directory`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-[#0A192F] text-[#0A192F] hover:text-white border border-[#0A192F] text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              Lookup Staff Directory <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
