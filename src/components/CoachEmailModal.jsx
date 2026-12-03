// src/components/CoachEmailModal.jsx
import React, { useState } from 'react';
import { Mail, ExternalLink, XCircle, Check } from 'lucide-react';
import { getBestEverMetrics } from '../utils/bestMetrics';

const displayFont = { fontFamily: "'Outfit', sans-serif" };

export const buildCoachEmailPayload = (college, athlete) => {
  if (!college) return { to: '', subject: '', body: '' };
  const coachLastName =
    college.coach && college.coach !== 'TBA' ? college.coach.split(' ').pop() : 'Coach';
  const name = athlete?.name || '[Athlete Name]';
  const gradYear = athlete?.gradYear || '[Grad Year]';
  const pos = athlete?.primaryPos || '[Position]';
  const state = athlete?.state || '[State]';
  const best = getBestEverMetrics(athlete);
  const score = best.dnaScore || athlete?.dnaScore || 'N/A';
  const profileUrl = athlete?.id
    ? `https://www.dnaflagratings.com/player/${athlete.id}`
    : 'https://www.dnaflagratings.com';

  const subject = `${gradYear} Prospect - ${name} - ${pos} - DNA Score: ${score}`;
  const body =
    `Coach ${coachLastName},\n\n` +
    `My name is ${name} and I am a ${gradYear} ${pos} from ${state}. I am very interested in ${college.name}'s women's flag football program and would love to learn more about your recruiting process.\n\n` +
    `Here are my verified DNA Athletics metrics:\n` +
    `- DNA Score: ${score}/10.0\n` +
    `- 40-Yd Dash: ${best.sprint || 'N/A'}\n` +
    `- Shuttle: ${best.shuttle || 'N/A'}\n` +
    `- GPA: ${athlete?.gpa || 'N/A'}\n\n` +
    `Highlight Film: ${athlete?.hudlLink || '[Insert Hudl Link Here]'}\n` +
    `Verified Profile: ${profileUrl}\n\n` +
    `I would love to connect to discuss how I could be a fit for your program.\n\n` +
    `Best regards,\n${name}\n${athlete?.athletePhone || ''}\n${athlete?.athleteEmail || ''}`.trim();

  return { to: college.email || '', subject, body };
};

export const CoachEmailModal = ({ college, athlete, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!college) return null;

  const { to, subject, body } = buildCoachEmailPayload(college, athlete);

  const launchEmailClient = (provider) => {
    const encTo = encodeURIComponent(to);
    const encSub = encodeURIComponent(subject);
    const encBody = encodeURIComponent(body);

    if (provider === 'default') {
      window.location.href = `mailto:${to}?subject=${encSub}&body=${encBody}`;
      onClose();
      return;
    }

    const urls = {
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${encTo}&su=${encSub}&body=${encBody}`,
      outlook: `https://outlook.live.com/mail/0/deeplink/compose?to=${encTo}&subject=${encSub}&body=${encBody}`,
      yahoo: `https://compose.mail.yahoo.com/?to=${encTo}&subj=${encSub}&body=${encBody}`,
    };

    window.open(urls[provider], '_blank', 'noopener,noreferrer');
    onClose();
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(`To: ${to}\nSubject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="bg-slate-900 text-white p-6 flex justify-between items-center border-b border-slate-800">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-violet-400">
              Outbound Recruiting Engine
            </span>
            <h3 className="text-xl font-extrabold uppercase tracking-tight mt-0.5" style={displayFont}>
              Email {college.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-white/10 p-2 rounded-full transition-colors"
          >
            <XCircle size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-xs font-semibold text-slate-500 leading-relaxed">
            Choose how you want to send your pre-written recruiting pitch to{' '}
            <span className="font-bold text-slate-900">Coach {college.coach || 'Recruiting Staff'}</span> ({to}):
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => launchEmailClient('gmail')}
              className="bg-slate-50 hover:bg-slate-900 text-slate-800 hover:text-white border border-slate-200 hover:border-slate-900 font-bold py-3.5 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all shadow-2xs"
            >
              <Mail size={16} /> Open in Gmail (Web)
            </button>

            <button
              type="button"
              onClick={() => launchEmailClient('outlook')}
              className="bg-slate-50 hover:bg-slate-900 text-slate-800 hover:text-white border border-slate-200 hover:border-slate-900 font-bold py-3.5 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all shadow-2xs"
            >
              <Mail size={16} /> Open in Outlook (Web)
            </button>

            <button
              type="button"
              onClick={() => launchEmailClient('yahoo')}
              className="bg-slate-50 hover:bg-slate-900 text-slate-800 hover:text-white border border-slate-200 hover:border-slate-900 font-bold py-3.5 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all shadow-2xs"
            >
              <Mail size={16} /> Open in Yahoo (Web)
            </button>

            <button
              type="button"
              onClick={() => launchEmailClient('default')}
              className="bg-slate-50 hover:bg-slate-900 text-slate-800 hover:text-white border border-slate-200 hover:border-slate-900 font-bold py-3.5 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all shadow-2xs"
            >
              <ExternalLink size={16} /> Apple / Phone Mail App
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Or Copy &amp; Paste Manually
              </span>
              <button
                type="button"
                onClick={handleCopyAll}
                className="text-[10px] font-bold uppercase tracking-wider bg-violet-600 hover:bg-violet-700 text-white px-3 py-1 rounded-full transition-colors flex items-center gap-1"
              >
                {copied ? <><Check size={12} /> Copied!</> : 'Copy Full Email'}
              </button>
            </div>
            <p className="text-[11px] font-bold text-slate-700 truncate mb-1">
              To: <span className="font-medium text-slate-600">{to}</span>
            </p>
            <p className="text-[11px] font-bold text-slate-700 truncate mb-2">
              Subject: <span className="font-medium text-slate-600">{subject}</span>
            </p>
            <pre className="text-[11px] text-slate-600 bg-white border border-slate-200 rounded-xl p-3 max-h-36 overflow-y-auto whitespace-pre-wrap font-sans leading-relaxed">
              {body}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};