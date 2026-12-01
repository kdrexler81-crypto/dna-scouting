// src/pages/CollegeDirectory.jsx
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, MapPin, GraduationCap, Lock, Mail, User, Phone, ClipboardList,
  ExternalLink, Building2, Filter, ArrowLeft, Eye, EyeOff, Star, Flag,
  X, Copy, Check, Send
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useColleges } from '../hooks/useColleges';
import { useCollegeActions } from '../hooks/useCollegeActions';
import { CollegeLogo } from '../components/CollegeLogo';

const DIVISIONS = [
  { value: 'All', label: 'All Divisions' },
  { value: 'NCAA DI', label: 'NCAA Division I' },
  { value: 'NCAA DII', label: 'NCAA Division II' },
  { value: 'NCAA DIII', label: 'NCAA Division III' },
  { value: 'NAIA', label: 'NAIA' },
  { value: 'NJCAA', label: 'NJCAA (JuCo)' },
  { value: '3C2A', label: '3C2A (Cali JuCo)' },
  { value: 'USCAA', label: 'USCAA' },
  { value: 'Club', label: 'Club' },
];

const ensureHttps = (url = '') => {
  const clean = String(url || '').trim();
  if (!clean) return '';
  return /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
};

export const CollegeDirectory = ({ onBack }) => {
  const navigate = useNavigate();
  const { db, appId, isFirebaseActive, authRole, players, familyData, user } = useApp();
  const { colleges: COLLEGES_DB } = useColleges(db, appId, isFirebaseActive);

  // Find the logged-in family/athlete's linked player profile (for Target Schools & Email Template)
  const activeEmail = (familyData?.email || user?.email || '').toLowerCase();
  const linkedPlayer = useMemo(() => {
    if (!activeEmail || !Array.isArray(players)) return null;
    return (
      players.find(
        (p) =>
          (p.guardianEmail || '').toLowerCase() === activeEmail ||
          (p.athleteEmail || '').toLowerCase() === activeEmail
      ) || null
    );
  }, [players, activeEmail]);

  const {
    targetSchools,
    isTargetSchool,
    toggleTargetSchool,
    reportOutdatedSchool,
    savingTarget
  } = useCollegeActions({
    db,
    appId,
    linkedPlayer,
    userEmail: activeEmail
  });

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('All');
  const [selectedState, setSelectedState] = useState('All');
  const [showTargetsOnly, setShowTargetsOnly] = useState(false);
  const [showQuestionnaireOnly, setShowQuestionnaireOnly] = useState(false);
  const [forceBlurPreview, setForceBlurPreview] = useState(false);

  const questionnaireCount = useMemo(
    () =>
      COLLEGES_DB.filter((c) =>
        Boolean(ensureHttps(c.questionnaireUrl || c.questionnaire || c.recruitUrl || ''))
      ).length,
    [COLLEGES_DB]
  );

  // Email Coach Modal State
  const [emailModalSchool, setEmailModalSchool] = useState(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const openEmailModal = (school) => {
    const coachFirst = school.coach ? school.coach.split(' ')[0] : 'Coach';
    const athleteName = linkedPlayer?.name || '[Athlete Name]';
    const gradYear = linkedPlayer?.gradYear || '[Grad Year]';
    const pos = linkedPlayer?.primaryPos || '[Position]';
    const score = linkedPlayer?.dnaScore ? ` | DNA Score: ${linkedPlayer.dnaScore}` : '';
    const gpa = linkedPlayer?.gpa ? ` | GPA: ${linkedPlayer.gpa}` : '';
    const profileUrl = linkedPlayer?.id
      ? `https://www.dnaflagratings.com/player/${linkedPlayer.id}`
      : 'https://www.dnaflagratings.com';

    setEmailModalSchool(school);
    setEmailSubject(
      `${athleteName} | Class of ${gradYear} ${pos} — ${school.name} Women's Flag Football`
    );
    setEmailBody(
      `Coach ${coachFirst},\n\n` +
      `My name is ${athleteName} (Class of ${gradYear}, ${pos}${gpa}${score}). I am very interested in ${school.name}'s Women's Flag Football program and would love to learn more about your recruiting process and upcoming camps.\n\n` +
      `You can view my verified laser-timed metrics, highlight film, and academic profile here:\n${profileUrl}\n\n` +
      `Thank you for your time and consideration!\n\n` +
      `Best regards,\n${athleteName}`
    );
    setCopiedEmail(false);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(`Subject: ${emailSubject}\n\n${emailBody}`);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const hasValidRole = ['admin', 'recruiter', 'scout', 'parent', 'athlete'].includes(authRole);
  const isLocked = !hasValidRole || forceBlurPreview;

  const availableStates = useMemo(() => {
    const states = new Set(
      COLLEGES_DB.map((c) => (c.state || '').trim().toUpperCase()).filter(Boolean)
    );
    return ['All', ...Array.from(states).sort()];
  }, [COLLEGES_DB]);

  const filteredColleges = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return COLLEGES_DB.filter((c) => {
      const matchesSearch =
        !term ||
        (c.name || '').toLowerCase().includes(term) ||
        (c.state || '').toLowerCase().includes(term) ||
        (c.division || '').toLowerCase().includes(term);

      const matchesDiv =
        selectedDivision === 'All' ||
        new RegExp(`\\b${selectedDivision}\\b`, 'i').test(c.division || '');

      const matchesState =
        selectedState === 'All' ||
        (c.state || '').trim().toUpperCase() === selectedState;

      const matchesTarget = !showTargetsOnly || isTargetSchool(c.name);
      const matchesQuestionnaire =
        !showQuestionnaireOnly ||
        Boolean(ensureHttps(c.questionnaireUrl || c.questionnaire || c.recruitUrl || ''));

      return matchesSearch && matchesDiv && matchesState && matchesTarget && matchesQuestionnaire;
    }).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [COLLEGES_DB, searchTerm, selectedDivision, selectedState, showTargetsOnly, showQuestionnaireOnly, targetSchools]);

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 pb-24 animate-in fade-in">
      {/* HEADER */}
      <div className="bg-white border-b border-slate-200 pt-8 pb-16">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <button
              onClick={() => (onBack ? onBack() : navigate('/'))}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors text-xs font-bold uppercase tracking-wider"
            >
              <ArrowLeft size={15} /> Back to Hub
            </button>

            {hasValidRole && (
              <button
                onClick={() => setForceBlurPreview(!forceBlurPreview)}
                className={`text-xs font-bold px-3.5 py-2 rounded-xl border flex items-center gap-2 transition-colors ${
                  forceBlurPreview
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {forceBlurPreview ? (
                  <>
                    <Eye size={14} /> Exit Guest Preview
                  </>
                ) : (
                  <>
                    <EyeOff size={14} /> Preview Public Blur
                  </>
                )}
              </button>
            )}
          </div>

          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#1c7ed6] flex items-center gap-1.5 mb-2">
              <GraduationCap size={14} /> National Recruiting Directory
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-3">
              College Women&apos;s Flag Football Database
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Browse all <span className="font-metric font-bold text-slate-900">{COLLEGES_DB.length}</span> active and emerging collegiate women&apos;s flag football programs across NCAA, NAIA, and JuCo divisions. Direct coaching staff contact info is unlocked for verified DNA Families and Athletes.
            </p>
          </div>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm mb-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-5 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search school or state..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 rounded-xl pl-11 pr-4 py-3 text-sm font-medium focus:outline-none focus:bg-white focus:border-[#1c7ed6]"
              />
            </div>

            <div className="md:col-span-4 flex items-center gap-2">
              <Filter size={15} className="text-slate-400 shrink-0 hidden sm:block" />
              <select
                value={selectedDivision}
                onChange={(e) => setSelectedDivision(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#1c7ed6]"
              >
                {DIVISIONS.map((div) => (
                  <option key={div.value} value={div.value}>{div.label}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#1c7ed6]"
              >
                {availableStates.map((st) => (
                  <option key={st} value={st}>{st === 'All' ? 'All States' : st}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100 text-xs font-medium text-slate-500">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                Showing <span className="font-metric font-bold text-slate-900">{filteredColleges.length}</span> of{' '}
                <span className="font-metric font-bold text-slate-900">{COLLEGES_DB.length}</span> programs
              </span>

              {linkedPlayer && (
                <button
                  type="button"
                  onClick={() => setShowTargetsOnly(!showTargetsOnly)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-colors border ${
                    showTargetsOnly
                      ? 'bg-amber-400 text-slate-950 border-amber-400'
                      : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  <Star size={12} className={showTargetsOnly ? 'fill-slate-950' : 'fill-amber-500'} />
                  My Target Schools (<span className="font-metric">{targetSchools.length}</span>)
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowQuestionnaireOnly(!showQuestionnaireOnly)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-colors border ${
                  showQuestionnaireOnly
                    ? 'bg-[#1c7ed6] text-white border-[#1c7ed6]'
                    : 'bg-blue-50 text-[#1c7ed6] border-blue-200 hover:bg-blue-100'
                }`}
              >
                <ClipboardList size={12} />
                Has Questionnaire (<span className="font-metric">{questionnaireCount}</span>)
              </button>
            </div>

            {isLocked && (
              <span className="flex items-center gap-1.5 text-[#1c7ed6] font-semibold">
                <Lock size={13} /> Sign in via Menu to unlock Coach Names, Phones &amp; Emails
              </span>
            )}
          </div>
        </div>

        {/* VERTICAL TRADING-CARD GRID */}
        {filteredColleges.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <Building2 size={36} className="mx-auto text-slate-400 mb-3" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">No Programs Match Your Filters</h3>
            <p className="text-xs text-slate-500">
              Try clearing your search or switching to All Divisions / All States.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredColleges.map((school, idx) => {
              const starred = isTargetSchool(school.name);
              const phoneNum = school.phone || school.coachPhone || school.phoneNumber || '';
              const questionnaireLink = ensureHttps(
                school.questionnaireUrl || school.questionnaire || school.recruitUrl || ''
              );

              return (
                <div
                  key={school.id || idx}
                  className="bg-white rounded-2xl border-2 border-slate-200/90 hover:border-[#1c7ed6]/60 hover:shadow-lg flex flex-col justify-between overflow-hidden transition-all shadow-xs group"
                >
                  {/* TRADING CARD TOP HEADER STRIP */}
                  <div>
                    <div
                      className="h-1.5 w-full"
                      style={{ background: 'linear-gradient(90deg, #1c7ed6 0%, #d6336c 100%)' }}
                    />
                    <div className="px-4 pt-3.5 pb-2 flex items-center justify-between gap-2 bg-slate-50/70 border-b border-slate-100">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-extrabold uppercase tracking-wider">
                        {school.division || 'College'}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span className="flex items-center gap-1 text-[11px] font-bold text-slate-600 font-metric">
                          <MapPin size={11} className="text-[#1c7ed6]" />
                          {school.state || 'USA'}
                        </span>

                        {linkedPlayer && (
                          <button
                            type="button"
                            onClick={() => toggleTargetSchool(school)}
                            disabled={savingTarget === school.name}
                            title={starred ? 'Remove from Target Schools' : 'Save to Target Schools'}
                            className={`p-1 rounded-md border transition-colors ${
                              starred
                                ? 'bg-amber-50 border-amber-300 text-amber-500'
                                : 'bg-white border-slate-200 text-slate-400 hover:text-amber-500'
                            }`}
                          >
                            <Star size={13} className={starred ? 'fill-amber-400' : ''} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* CENTERED CREST & SCHOOL NAME (PORTRAIT TRADING CARD) */}
                    <div className="px-5 pt-6 pb-4 text-center flex flex-col items-center">
                      <div className="mb-3 transform group-hover:scale-105 transition-transform">
                        <CollegeLogo school={school} size="lg" />
                      </div>
                      <h2 className="text-base font-extrabold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem] flex items-center justify-center">
                        {school.name}
                      </h2>
                    </div>
                  </div>

                  {/* MIDDLE: GATED COACH CONTACT & QUESTIONNAIRE PANEL */}
                  <div className="px-4 pb-4 flex-1 flex flex-col justify-end">
                    <div className="relative rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 mb-3.5 overflow-hidden">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">
                          Recruiting Contact
                        </span>
                        {!isLocked && (
                          <button
                            type="button"
                            onClick={() => reportOutdatedSchool(school)}
                            title="Report outdated coach or email"
                            className="text-[10px] font-semibold text-slate-400 hover:text-[#d6336c] flex items-center gap-1 transition-colors"
                          >
                            <Flag size={10} /> Report
                          </button>
                        )}
                      </div>

                      <div
                        style={isLocked ? { filter: 'blur(6px)', WebkitFilter: 'blur(6px)' } : {}}
                        className={`space-y-1.5 text-xs font-semibold text-slate-700 ${
                          isLocked ? 'select-none pointer-events-none opacity-50' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <User size={12} className="text-slate-400 shrink-0" />
                          <span className="truncate">
                            {isLocked ? 'Coach Alex Morgan' : school.coach || 'Contact Athletics'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 truncate">
                          <Mail size={12} className="text-[#1c7ed6] shrink-0" />
                          {isLocked ? (
                            <span>coach@university.edu</span>
                          ) : school.email ? (
                            <button
                              type="button"
                              onClick={() => openEmailModal(school)}
                              className="text-[#1c7ed6] hover:underline truncate text-left"
                            >
                              {school.email}
                            </button>
                          ) : (
                            <span className="text-slate-400">Lookup Staff Directory</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 truncate">
                          <Phone size={12} className="text-emerald-600 shrink-0" />
                          {isLocked ? (
                            <span>(555) 234-5678</span>
                          ) : phoneNum ? (
                            <a href={`tel:${phoneNum.replace(/[^\d+]/g, '')}`} className="text-slate-700 hover:text-[#1c7ed6] font-metric truncate">
                              {phoneNum}
                            </a>
                          ) : (
                            <span className="text-slate-400 font-normal">Phone not listed</span>
                          )}
                        </div>
                      </div>

                      {isLocked && (
                        <div className="absolute inset-0 bg-slate-200/50 backdrop-blur-[2px] flex items-center justify-center p-2">
                          <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs flex items-center gap-1.5">
                            <Lock size={11} className="text-[#1c7ed6]" />
                            <span className="text-[10px] font-bold text-slate-800">Login to Unlock</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* CARD FOOTER ACTIONS */}
                    <div className="space-y-2">
                      {!isLocked && questionnaireLink && (
                        <a
                          href={questionnaireLink}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1c7ed6] border border-blue-200 text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <ClipboardList size={13} /> Recruiting Questionnaire <ExternalLink size={11} />
                        </a>
                      )}

                      {isLocked ? (
                        <button
                          type="button"
                          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                          className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Lock size={12} /> Portal Login to Contact
                        </button>
                      ) : school.email ? (
                        <button
                          type="button"
                          onClick={() => openEmailModal(school)}
                          className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-[#1c7ed6] text-white text-[11px] font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Mail size={13} /> Email Coaching Staff
                        </button>
                      ) : (
                        <a
                          href={`https://www.google.com/search?q=${encodeURIComponent(
                            `${school.name} women's flag football coach email staff directory`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                        >
                          Lookup Staff Directory <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* EMAIL COACHING STAFF MODAL */}
      {emailModalSchool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
            <div className="bg-slate-950 text-white p-5 flex items-center justify-between">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 block">
                  Recruiting Outreach
                </span>
                <h3 className="text-lg font-extrabold truncate mt-0.5">
                  Email {emailModalSchool.name}
                </h3>
                <p className="text-xs text-slate-400 truncate">
                  To: {emailModalSchool.coach || 'Coaching Staff'} ({emailModalSchool.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEmailModalSchool(null)}
                className="text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Subject Line
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-[#1c7ed6]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Message
                </label>
                <textarea
                  rows={8}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-800 leading-relaxed focus:outline-none focus:bg-white focus:border-[#1c7ed6]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  {copiedEmail ? <><Check size={14} className="text-emerald-600" /> Copied!</> : <><Copy size={14} /> Copy Message</>}
                </button>
                <a
                  href={`mailto:${emailModalSchool.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`}
                  className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 hover:opacity-95 transition-opacity"
                  style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
                >
                  <Send size={13} /> Open in Email App
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};