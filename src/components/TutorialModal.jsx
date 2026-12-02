// src/components/TutorialModal.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  Sparkles,
  Search,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Building,
  Shield,
  Trophy,
  Video,
  Compass,
  Eye,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';

const displayFont = { fontFamily: "'Outfit', sans-serif" };

const ROLE_CONFIG = {
  scout: {
    label: 'College Scout Guide',
    title: 'Welcome to the Scout Portal',
    accent: '#1c7ed6',
    softBg: 'bg-blue-50',
    softBorder: 'border-blue-200',
    softText: 'text-[#1c7ed6]',
    badgeBg: 'bg-[#1c7ed6]/15 text-blue-300 border-blue-400/30',
    HeaderIcon: Building,
    steps: [
      {
        title: 'Filter & Compare Verified Prospects',
        description:
          'Search the national prospect database by position, grad year, state, GPA, verified DNA combine metrics, film links, and uncommitted status. Select up to 4 athletes in the Compare tab for side-by-side evaluation.',
        tip: 'Use the "Has Film" and "Uncommitted Only" quick toggles to narrow down active targets in seconds.',
        Icon: Search,
      },
      {
        title: 'Drag-and-Drop Recruiting Board & Private Notes',
        description:
          'Organize prospects into Priority, Interested, and Pass columns using drag-and-drop or batch actions. Add private staff notes directly on any athlete card—visible only to your account.',
        tip: 'Export your entire filtered database or custom recruiting board + notes to CSV anytime.',
        Icon: LayoutDashboard,
      },
      {
        title: 'Compliance-Approved Family Messaging',
        description:
          'Reach out to athletes directly from the Database or Interested tabs. All messages route through our parent-moderated inbox to keep outreach transparent and NCAA/NAIA compliant.',
        tip: 'Watch for checkmarks in your Inbox to confirm when an athlete has read your approved message.',
        Icon: MessageSquare,
      },
      {
        title: 'Program Needs & Account Settings',
        description:
          'Click "Claim & Set Team Needs" to turn on your school\'s live Actively Recruiting badge. Visit Account Settings (/account) anytime to update your staff title, division, email alerts, or download a CSV backup.',
        tip: 'Keep your position & class needs updated so interested athletes find your program first.',
        Icon: Settings,
        showAccountLink: true,
      },
    ],
  },
  parent: {
    label: 'Parent & Guardian Guide',
    title: 'Welcome to Your Family Dashboard',
    accent: '#059669',
    softBg: 'bg-emerald-50',
    softBorder: 'border-emerald-200',
    softText: 'text-emerald-700',
    badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    HeaderIcon: Shield,
    steps: [
      {
        title: "Review & Update Your Athlete's Profile and Film",
        description:
          "Use the View Public Profile and Copy Bio Link buttons in your header to inspect your athlete's verified DNA measurables, academic GPA, and highlight tape links.",
        tip: 'Pin the verified DNA profile link to college questionnaires and social bios so coaches see official numbers immediately.',
        Icon: Video,
      },
      {
        title: 'Track Target Colleges & 1-Click Intro Emails',
        description:
          'Explore the national women\'s flag football College Directory, star target programs, and launch pre-filled introductory recruiting emails with your athlete\'s verified DNA metrics.',
        tip: 'Check the Recruiting Radar card at the top of your dashboard to see how many verified college programs have viewed your athlete.',
        Icon: GraduationCap,
      },
      {
        title: 'Moderate Scout Messages for Compliance',
        description:
          'Every inbound message from a verified .edu college coach—and every reply drafted by your athlete—appears in your approval queues first so you maintain full NCAA/NAIA oversight.',
        tip: 'Approve legitimate coach outreach with one click, or reject and block anything you do not want forwarded.',
        Icon: Shield,
      },
      {
        title: 'Manage Contact Info & Security in Account Settings',
        description:
          'Open Account Settings (/account) anytime to update your phone number, mailing address, optional secondary guardian email, notification preferences, or password.',
        tip: 'Need to update privacy or manage account deletion options? Everything is centralized safely in Account Settings.',
        Icon: Settings,
        showAccountLink: true,
      },
    ],
  },
  athlete: {
    label: 'Athlete Locker Room Guide',
    title: 'Welcome to Your Locker Room',
    accent: '#8b5cf6',
    softBg: 'bg-violet-50',
    softBorder: 'border-violet-200',
    softText: 'text-violet-700',
    badgeBg: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
    HeaderIcon: Trophy,
    steps: [
      {
        title: 'Keep Highlight Film, GPA & Measurables Updated',
        description:
          'Your My Profile tab brings together your DNA-verified combine metrics, academic info, highlight film links, and Social Bio Toolkit so college coaches get a complete snapshot in seconds.',
        tip: 'Put your top 8–10 plays at the very beginning of your Hudl or YouTube highlight reel.',
        Icon: Video,
      },
      {
        title: 'Monitor Coach Radar Profile Views',
        description:
          'Open Profile Analytics to track 14-day recruiting momentum and see which verified .edu college coaches have viewed your profile—then click "Pitch Coach Back" to follow up.',
        tip: 'Coaches who view your profile are already showing interest—a quick follow-up email goes a long way.',
        Icon: Eye,
      },
      {
        title: 'Track Target Schools & Camps',
        description:
          'Use Matches & Directory to discover programs matched to your DNA Score, GPA, and region, star your target schools, work through your Recruiting Roadmap, and browse upcoming Camps.',
        tip: 'Starring a college notifies their verified coach on the "Interested" warm-leads list in the Scout Portal.',
        Icon: Compass,
      },
      {
        title: 'Control Public Profile Visibility in Account Settings',
        description:
          'Head to Account Settings (/account) anytime to toggle your Public Profile Visibility, check your guardian compliance email on file, update email notifications, or change your password.',
        tip: 'You can temporarily hide or re-publish your public leaderboard visibility with a single switch.',
        Icon: Settings,
        showAccountLink: true,
      },
    ],
  },
};

const normalizeRole = (role) => {
  if (role === 'recruiter' || role === 'scout') return 'scout';
  if (role === 'parent') return 'parent';
  return 'athlete';
};

const TutorialModalContent = ({ role, onClose }) => {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);

  const config = ROLE_CONFIG[normalizeRole(role)] || ROLE_CONFIG.athlete;
  const steps = config.steps;
  const totalSteps = steps.length;
  const currentStep = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;

  const HeaderIcon = config.HeaderIcon;
  const StepIcon = currentStep.Icon;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleGoToAccount = () => {
    onClose();
    navigate('/account');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 animate-in fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
    >
      <div
        className="bg-white border border-slate-100 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Role Accent Bar + Dark Header */}
        <div
          className="bg-slate-900 text-white p-6 relative"
          style={{ borderTop: `4px solid ${config.accent}` }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${config.accent}26`, color: '#ffffff' }}
              >
                <HeaderIcon size={22} />
              </div>
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full border ${config.badgeBg}`}
                >
                  <Sparkles size={10} /> {config.label}
                </span>
                <h2
                  id="tutorial-modal-title"
                  className="text-xl font-extrabold uppercase tracking-tight mt-1.5"
                  style={displayFont}
                >
                  {config.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close tutorial"
              className="text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors shrink-0"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Active Step Content */}
        <div className="p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Step {stepIndex + 1} of {totalSteps}
            </span>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Tutorial steps">
              {steps.map((step, idx) => {
                const isActive = idx === stepIndex;
                return (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => setStepIndex(idx)}
                    aria-label={`Go to step ${idx + 1}: ${step.title}`}
                    className="h-2 rounded-full transition-all cursor-pointer"
                    style={{
                      width: isActive ? '24px' : '8px',
                      backgroundColor: isActive ? config.accent : '#cbd5e1',
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${config.softBg} ${config.softBorder} ${config.softText}`}
            >
              <StepIcon size={22} />
            </div>
            <div className="space-y-2">
              <h3
                className="text-lg font-extrabold text-slate-900 uppercase tracking-tight leading-snug"
                style={displayFont}
              >
                {currentStep.title}
              </h3>
              <p className="text-sm text-slate-600 font-medium leading-relaxed">
                {currentStep.description}
              </p>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 ${config.softBg} ${config.softBorder}`}
          >
            <span
              className={`text-[10px] font-black uppercase tracking-widest block mb-1 ${config.softText}`}
            >
              Quick Tip
            </span>
            <p className="text-xs font-semibold text-slate-700 leading-relaxed">
              {currentStep.tip}
            </p>
            {currentStep.showAccountLink && (
              <button
                type="button"
                onClick={handleGoToAccount}
                className={`mt-3 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider hover:underline ${config.softText}`}
              >
                Open Account Settings <ArrowRight size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Footer Actions: Skip | Back / Next / Done */}
        <div className="px-6 sm:px-7 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-700 px-2 py-2 transition-colors"
          >
            Skip
          </button>

          <div className="flex items-center gap-2.5">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition-colors"
              >
                <ChevronLeft size={14} /> Back
              </button>
            )}

            {isLast ? (
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-md hover:opacity-95 transition-opacity"
                style={{ backgroundColor: config.accent }}
              >
                <Check size={14} /> Done
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1))}
                className="px-5 py-2.5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 shadow-md hover:opacity-95 transition-opacity"
                style={{ backgroundColor: config.accent }}
              >
                Next <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const TutorialModal = ({ isOpen, onClose, role }) => {
  if (!isOpen) return null;
  return <TutorialModalContent role={role} onClose={onClose} />;
};
