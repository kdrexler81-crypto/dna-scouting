// src/components/CoachEmailModal.jsx
import React, { useState } from 'react';
import { Mail, ExternalLink, XCircle, Check } from 'lucide-react';
import { getBestEverMetrics } from '../utils/bestMetrics';
import { getPlayerProfileUrl } from '../config/site';

const displayFont = { fontFamily: "'Barlow Condensed', 'Inter', sans-serif" };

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
  const profileUrl = getPlayerProfileUrl(athlete?.id);

  const subject = `${gradYear} Prospect - ${name} - ${pos} - RushLine Score: ${score}`;
  const body =
    `Coach ${coachLastName},\n\n` +
    `My name is ${name} and I am a ${gradYear} ${pos} from ${state}. I am very interested in ${college.name}'s women's flag football program and would love to learn more about your recruiting process.\n\n` +
    `Here are my RushLine Verified metrics:\n` +
    `- RushLine Score: ${score}/10.0\n` +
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
      <div className="bg-white border border-[#B8C4D0] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="bg-[#0A192F] text-white p-6 flex justify-between items-center border-b border-[#132F4C]">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#00E5FF]">
              Outbound Recruiting Engine
            </span>
            <h3 className="text-xl font-extrabold uppercase tracking-tight mt-0.5 font-display">
              Email {college.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#B8C4D0] hover:text-white bg-[#132F4C] p-2 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
          >
            <XCircle size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
            Choose how you want to send your pre-written recruiting pitch to{' '}
            <span className="font-bold text-[#0A192F]">Coach {college.coach || 'Recruiting Staff'}</span> ({to}):
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => launchEmailClient('gmail')}
              className="bg-white hover:bg-[#0A192F] text-[#0A192F] hover:text-white border border-[#B8C4D0] hover:border-[#0A192F] font-bold py-3.5 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <Mail size={16} /> Open in Gmail (Web)
            </button>

            <button
              type="button"
              onClick={() => launchEmailClient('outlook')}
              className="bg-white hover:bg-[#0A192F] text-[#0A192F] hover:text-white border border-[#B8C4D0] hover:border-[#0A192F] font-bold py-3.5 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <Mail size={16} /> Open in Outlook (Web)
            </button>

            <button
              type="button"
              onClick={() => launchEmailClient('yahoo')}
              className="bg-white hover:bg-[#0A192F] text-[#0A192F] hover:text-white border border-[#B8C4D0] hover:border-[#0A192F] font-bold py-3.5 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <Mail size={16} /> Open in Yahoo (Web)
            </button>

            <button
              type="button"
              onClick={() => launchEmailClient('default')}
              className="bg-white hover:bg-[#0A192F] text-[#0A192F] hover:text-white border border-[#B8C4D0] hover:border-[#0A192F] font-bold py-3.5 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <ExternalLink size={16} /> Apple / Phone Mail App
            </button>
          </div>

          <div className="bg-slate-50 border border-[#B8C4D0] rounded-2xl p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Or Copy &amp; Paste Manually
              </span>
              <button
                type="button"
                onClick={handleCopyAll}
                className="text-[10px] font-bold uppercase tracking-wider bg-[#0A192F] hover:bg-[#132F4C] text-[#00E5FF] px-3 py-1 rounded-full transition-colors flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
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