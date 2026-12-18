// src/components/EmailVerificationBanner.jsx
import React, { useState } from 'react';
import { sendEmailVerification } from 'firebase/auth';
import { Mail, CheckCircle2, X, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const EmailVerificationBanner = () => {
  const { authUser } = useApp();
  const [dismissed, setDismissed] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!authUser || authUser.emailVerified || dismissed) {
    return null;
  }

  const handleResend = async () => {
    if (sending) return;
    setSending(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await sendEmailVerification(authUser);
      setStatusMsg('Verification email sent. Check your inbox and spam folder.');
    } catch (err) {
      if (err?.code === 'auth/too-many-requests') {
        setErrorMsg('Verification email was sent recently. Please wait a minute before trying again.');
      } else {
        setErrorMsg('Unable to resend right now. Please try again in a moment.');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      data-testid="email-verification-banner"
      role="status"
      className="mb-5 rounded-2xl border border-[#007A99]/30 bg-white px-4 py-3.5 sm:px-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="p-2 rounded-xl bg-slate-50 border border-[#007A99]/25 text-[#007A99] shrink-0 mt-0.5">
          <Mail size={16} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-bold text-[#0A192F] leading-snug">
            Verify your email ({authUser.email})
          </p>
          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
            You have full portal access now. Confirming your email keeps account recovery and recruiting alerts active.
          </p>
          {statusMsg && (
            <p
              data-testid="email-verification-sent"
              className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700"
            >
              <CheckCircle2 size={14} aria-hidden="true" /> {statusMsg}
            </p>
          )}
          {errorMsg && (
            <p className="mt-1.5 text-xs font-semibold text-rose-700">{errorMsg}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        <button
          type="button"
          data-testid="resend-verification-btn"
          onClick={handleResend}
          disabled={sending}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0A192F] hover:bg-[#132F4C] text-white text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
        >
          {sending ? <Loader2 size={14} className="animate-spin" /> : null}
          {sending ? 'Sending...' : 'Resend email'}
        </button>
        <button
          type="button"
          data-testid="email-verification-dismiss"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss email verification reminder"
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};
