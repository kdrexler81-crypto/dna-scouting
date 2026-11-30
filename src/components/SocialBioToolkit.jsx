// src/components/SocialBioToolkit.jsx
import React, { useState, useMemo } from 'react';
import {
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Link as LinkIcon,
  Instagram,
} from 'lucide-react';

const displayFont = { fontFamily: "'Outfit', sans-serif" };

export const SocialBioToolkit = ({ player, profileUrl }) => {
  const [copiedBio, setCopiedBio] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!player) return null;

  // Fallback to your live domain; pass a custom profileUrl prop if you use /athlete/:id
  const directProfileUrl =
    profileUrl || `https://dnaflagratings.com/?athlete=${player.id}`;

  const schoolName = player.highSchool || player.school || '';
  const hasCoreInfo = Boolean(
    player.gradYear && player.primaryPos && player.gpa && (schoolName || player.state)
  );
  const hasFilm = Boolean(player.hudlLink && player.hudlLink.trim());
  const hasGuardianEmail = Boolean(player.guardianEmail && player.guardianEmail.trim());
  const hasSocials = Boolean(
    player.twitter || player.instagram || player.tiktok || player.youtube
  );

  const checklist = [
    {
      label: 'Class, Position, GPA & School filled out',
      done: hasCoreInfo,
      hint: 'Missing one of: Grad Year, Position, GPA, or High School.',
    },
    {
      label: 'Highlight Film (Hudl / YouTube) added',
      done: hasFilm,
      hint: 'Add your highlight link, then pin that same video to the top of your IG & X.',
      doneHint: 'Pro tip: Pin this same highlight video to the top of your IG & X profiles.',
    },
    {
      label: 'Parent/Guardian Email verified for coach messages',
      done: hasGuardianEmail,
      hint: 'Coaches cannot message you until a Parent/Guardian email is linked.',
    },
    {
      label: 'Social handles linked (IG / X / YouTube)',
      done: hasSocials,
      hint: 'Add your Instagram or X handle so coaches can follow your film.',
    },
  ];

  const completedCount = checklist.filter((item) => item.done).length;

  const formattedBio = useMemo(() => {
    const positions = [player.primaryPos, player.secondaryPos]
      .filter(Boolean)
      .join(' / ');
    const line1 = [
      player.gradYear ? `Class of ${player.gradYear}` : null,
      positions || null,
    ]
      .filter(Boolean)
      .join(' | ');

    const schoolLoc = schoolName
      ? `${schoolName}${player.state ? ` (${player.state})` : ''}`
      : player.city && player.state
      ? `${player.city}, ${player.state}`
      : player.state || '';

    const line2 = [
      player.gpa ? `${player.gpa} GPA` : null,
      schoolLoc || null,
    ]
      .filter(Boolean)
      .join(' | ');

    const hasScore = player.dnaScore && Number(player.dnaScore) > 0;

    return [
      line1 ? `🏈 ${line1}` : null,
      line2 ? `📚 ${line2}` : null,
      hasScore ? `⚡ Verified DNA Score: ${player.dnaScore}` : null,
      '🎥 Film, Metrics & Coach Contact 👇',
      directProfileUrl.replace(/^https?:\/\//, ''),
    ]
      .filter(Boolean)
      .join('\n');
  }, [player, schoolName, directProfileUrl]);

  const copyText = async (text, setFlag) => {
    try {
      await navigator.clipboard.writeText(text);
      setFlag(true);
      setTimeout(() => setFlag(false), 2200);
    } catch {
      alert('Could not copy automatically—please highlight and copy the text manually.');
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-white/10 rounded-2xl">
            <Sparkles size={22} className="text-[#1c7ed6]" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block">
              10-Second Coach Eye Test
            </span>
            <h3
              className="text-lg font-extrabold uppercase tracking-tight"
              style={displayFont}
            >
              Recruiting Bio & Social Readiness
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-xs font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full ${
              completedCount === checklist.length
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}
          >
            {completedCount} / {checklist.length} Ready
          </span>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT: 10-SECOND READINESS CHECKLIST */}
        <div className="space-y-3">
          <h4
            className="text-xs font-extrabold uppercase tracking-widest text-slate-500 mb-3"
            style={displayFont}
          >
            10-Second Readiness Checklist
          </h4>
          {checklist.map((item, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border flex items-start gap-3 ${
                item.done
                  ? 'bg-emerald-50/60 border-emerald-200/80'
                  : 'bg-rose-50/60 border-rose-200/80'
              }`}
            >
              {item.done ? (
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={18} className="text-rose-500 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <p
                  className={`text-xs font-extrabold ${
                    item.done ? 'text-emerald-950' : 'text-rose-950'
                  }`}
                >
                  {item.label}
                </p>
                {!item.done && item.hint && (
                  <p className="text-[11px] font-semibold text-rose-700 mt-0.5 leading-snug">
                    {item.hint}
                  </p>
                )}
                {item.done && item.doneHint && (
                  <p className="text-[11px] font-semibold text-emerald-700 mt-0.5 leading-snug">
                    {item.doneHint}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* RIGHT: 1-CLICK BIO GENERATOR & DIRECT PROFILE LINK */}
        <div className="flex flex-col justify-between gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                <Instagram size={13} className="text-[#d6336c]" /> Copy-Paste IG / X Bio
              </span>
              <button
                type="button"
                onClick={() => copyText(formattedBio, setCopiedBio)}
                className="bg-[#1c7ed6] hover:bg-blue-600 text-white text-[10px] font-extrabold uppercase tracking-wider px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
              >
                {copiedBio ? (
                  <>
                    <Check size={13} /> Copied Bio!
                  </>
                ) : (
                  <>
                    <Copy size={13} /> Copy Bio
                  </>
                )}
              </button>
            </div>

            <pre className="bg-white border border-slate-200 rounded-xl p-4 text-xs font-semibold text-slate-800 whitespace-pre-wrap leading-relaxed font-sans select-all">
              {formattedBio}
            </pre>
          </div>

          {/* DIRECT PROFILE LINK */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 block">
                Your Direct Recruiting Link (Paste in Bio Website Field)
              </span>
              <p className="text-xs font-bold text-blue-300 truncate mt-0.5">
                {directProfileUrl}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(directProfileUrl, setCopiedLink)}
              className="bg-white text-slate-900 hover:bg-blue-50 text-[10px] font-extrabold uppercase tracking-wider px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors shrink-0"
            >
              {copiedLink ? (
                <>
                  <Check size={13} className="text-emerald-600" /> Link Copied!
                </>
              ) : (
                <>
                  <LinkIcon size={13} /> Copy Profile Link
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};