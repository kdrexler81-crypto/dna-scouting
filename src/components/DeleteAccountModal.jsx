// src/components/DeleteAccountModal.jsx
import { useEffect, useRef, useState } from 'react';
import { X, AlertTriangle, Lock, Loader2, LogOut, Trash2 } from 'lucide-react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const formatDeleteError = (err) => {
  const code = err?.code || '';
  if (code === 'auth/requires-recent-login' || err?.requiresRecentLogin === true) {
    return 'Your session is still too old to delete this account. Please sign out, sign back in, and try again.';
  }
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return 'Incorrect password. Please check your current password and try again.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many failed attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while deleting your account. Please check your connection and try again.';
  }
  if (code === 'permission-denied') {
    return 'You do not have permission to complete this deletion. Please sign out, sign back in, and try again.';
  }
  return err?.message || 'Unable to complete deletion right now. Please try again.';
};

const DeleteAccountModalDialog = ({
  onClose,
  onConfirm,
  onReauthenticate = null,
  onSignOutForReauth = null,
  hasPasswordProvider = true,
  title = 'Delete Account',
  subtitle = 'Permanent, irreversible action',
  description = 'Deleting your account is permanent and removes your associated profile data. This action cannot be undone.',
  affectedItems = [],
  accountEmail = '',
  confirmButtonLabel = 'Permanently Delete Account',
  zIndexClass = 'z-50',
}) => {
  const [step, setStep] = useState('confirm'); // 'confirm' | 'reauth-password' | 'reauth-federated'
  const [confirmText, setConfirmText] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const dialogRef = useRef(null);
  const confirmInputRef = useRef(null);
  const passwordInputRef = useRef(null);
  const previousFocusRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Capture trigger element, lock body scroll, and restore focus on close/unmount
  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
      const prevEl = previousFocusRef.current;
      if (prevEl && typeof prevEl.focus === 'function' && document.contains(prevEl)) {
        prevEl.focus();
      }
      previousFocusRef.current = null;
    };
  }, []);

  // Focus the appropriate input on mount or step transition
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (step === 'reauth-password') {
        passwordInputRef.current?.focus();
      } else if (step === 'confirm') {
        confirmInputRef.current?.focus();
      } else {
        const focusables = dialogRef.current?.querySelectorAll(FOCUSABLE_SELECTOR);
        if (focusables && focusables.length > 0) {
          focusables[0].focus();
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [step]);

  // Escape key close + Tab focus trap
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (!submitting) {
          e.preventDefault();
          onClose();
        }
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onClose]);

  const isConfirmed = confirmText.trim().toUpperCase() === 'DELETE';

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !submitting) {
      onClose();
    }
  };

  const transitionToReauth = () => {
    setError('');
    setPassword('');
    if (hasPasswordProvider && typeof onReauthenticate === 'function') {
      setStep('reauth-password');
    } else {
      setStep('reauth-federated');
    }
  };

  const handleConfirmSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !isConfirmed || typeof onConfirm !== 'function') return;

    setError('');
    setSubmitting(true);
    try {
      await onConfirm({ reauthenticated: false });
    } catch (err) {
      if (!mountedRef.current) return;
      if (err?.code === 'auth/requires-recent-login' || err?.requiresRecentLogin === true) {
        transitionToReauth();
      } else {
        setError(formatDeleteError(err));
      }
    } finally {
      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  const handleReauthSubmit = async (e) => {
    e.preventDefault();
    if (submitting || typeof onReauthenticate !== 'function' || typeof onConfirm !== 'function') {
      return;
    }

    if (!password) {
      setError('Please enter your current password to verify your identity.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onReauthenticate(password);
      await onConfirm({ reauthenticated: true });
    } catch (err) {
      if (!mountedRef.current) return;
      setError(formatDeleteError(err));
    } finally {
      if (mountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  const handleFederatedSignOut = async () => {
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      if (typeof onSignOutForReauth === 'function') {
        await onSignOutForReauth();
      } else {
        onClose();
      }
    } catch (err) {
      if (!mountedRef.current) return;
      setError(formatDeleteError(err));
      setSubmitting(false);
    }
  };

  return (
    <div
      data-testid="delete-account-modal-backdrop"
      onClick={handleBackdropClick}
      className={`fixed inset-0 ${zIndexClass} bg-[#0A192F]/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto`}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-modal-title"
        aria-describedby="delete-account-modal-description"
        data-testid="delete-account-modal"
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#B8C4D0] overflow-hidden max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] flex flex-col my-auto"
      >
        {/* Midnight Navy Header */}
        <div className="bg-[#0A192F] px-5 py-4 sm:px-6 flex items-start justify-between gap-4 border-b border-[#132F4C] shrink-0">
          <div className="min-w-0">
            <span className="block text-[10px] font-extrabold uppercase tracking-widest text-[#00E5FF]">
              {step === 'confirm' ? 'Danger Zone Confirmation' : 'Security Verification'}
            </span>
            <h2
              id="delete-account-modal-title"
              className="text-lg sm:text-xl font-extrabold uppercase tracking-tight text-white font-display mt-0.5"
            >
              {step === 'confirm' ? title : 'Verify Your Identity'}
            </h2>
            <p className="text-xs text-[#B8C4D0] mt-0.5">
              {step === 'confirm' ? subtitle : 'Recent sign-in required to finish deletion'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close delete account dialog"
            data-testid="delete-account-modal-close"
            className="p-1.5 rounded-lg text-[#B8C4D0] hover:text-white hover:bg-[#132F4C] transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {error && (
            <div
              role="alert"
              data-testid="delete-account-error"
              className="flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-xs font-semibold text-rose-700 leading-relaxed"
            >
              <AlertTriangle size={16} className="shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
              <span className="min-w-0 break-words">{error}</span>
            </div>
          )}

          {step === 'confirm' && (
            <form onSubmit={handleConfirmSubmit} noValidate className="space-y-4">
              <div className="rounded-xl bg-rose-50/80 border border-rose-200 p-4 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    size={18}
                    className="text-rose-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p
                    id="delete-account-modal-description"
                    className="text-xs sm:text-sm font-semibold text-[#0A192F] leading-relaxed"
                  >
                    {description}
                  </p>
                </div>

                {accountEmail && (
                  <p className="text-xs text-slate-600 pl-7 break-all">
                    Account: <strong className="text-[#0A192F]">{accountEmail}</strong>
                  </p>
                )}

                {Array.isArray(affectedItems) && affectedItems.length > 0 && (
                  <ul className="pl-7 space-y-1 text-xs text-slate-700 list-disc list-inside">
                    {affectedItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="delete-account-confirm-input"
                  className="block text-xs font-bold uppercase tracking-wider text-[#0A192F] mb-1.5"
                >
                  Type <span className="font-mono text-rose-600">DELETE</span> to confirm
                </label>
                <input
                  ref={confirmInputRef}
                  id="delete-account-confirm-input"
                  data-testid="delete-account-confirm-input"
                  type="text"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  disabled={submitting}
                  value={confirmText}
                  onChange={(e) => {
                    setConfirmText(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="DELETE"
                  aria-describedby="delete-account-confirm-hint"
                  className="w-full rounded-xl border border-[#B8C4D0] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0A192F] placeholder:text-slate-400 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 disabled:bg-slate-50"
                />
                <p id="delete-account-confirm-hint" className="text-[11px] text-slate-500 mt-1.5">
                  Enter <span className="font-mono font-bold text-[#0A192F]">DELETE</span> (not case-sensitive) to enable permanent deletion.
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  data-testid="delete-account-cancel-button"
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#B8C4D0] bg-white hover:bg-slate-50 text-[#0A192F] text-xs font-bold uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isConfirmed || submitting}
                  data-testid="delete-account-submit-button"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300 disabled:cursor-not-allowed text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={14} aria-hidden="true" />
                      {confirmButtonLabel}
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {step === 'reauth-password' && (
            <form
              onSubmit={handleReauthSubmit}
              noValidate
              data-testid="delete-account-reauth-form"
              className="space-y-4"
            >
              <div className="rounded-xl bg-slate-50 border border-[#B8C4D0] p-4 space-y-1.5">
                <p
                  id="delete-account-modal-description"
                  className="text-xs sm:text-sm font-semibold text-[#0A192F] leading-relaxed"
                >
                  For your security, enter your current password to confirm your identity and finish deleting your account.
                </p>
                {accountEmail && (
                  <p className="text-xs text-slate-600 break-all">
                    Verifying: <strong className="text-[#0A192F]">{accountEmail}</strong>
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="delete-account-reauth-password"
                  className="block text-xs font-bold uppercase tracking-wider text-[#0A192F] mb-1.5"
                >
                  Current Password
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    ref={passwordInputRef}
                    id="delete-account-reauth-password"
                    data-testid="delete-account-reauth-password"
                    type="password"
                    autoComplete="current-password"
                    disabled={submitting}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your current password"
                    className="w-full rounded-xl border border-[#B8C4D0] bg-white pl-10 pr-3.5 py-2.5 text-sm font-medium text-[#0A192F] placeholder:text-slate-400 focus:outline-none focus:border-[#007A99] focus:ring-2 focus:ring-[#00E5FF]/40 disabled:bg-slate-50"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  data-testid="delete-account-cancel-button"
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#B8C4D0] bg-white hover:bg-slate-50 text-[#0A192F] text-xs font-bold uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!password || submitting}
                  data-testid="delete-account-reauth-submit"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-rose-300 disabled:cursor-not-allowed text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={14} aria-hidden="true" />
                      Verify &amp; Permanently Delete
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {step === 'reauth-federated' && (
            <div data-testid="delete-account-reauth-federated" className="space-y-4">
              <div className="rounded-xl bg-slate-50 border border-[#B8C4D0] p-4 space-y-2">
                <p
                  id="delete-account-modal-description"
                  className="text-xs sm:text-sm font-semibold text-[#0A192F] leading-relaxed"
                >
                  Your sign-in session needs to be refreshed before deleting this account.
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Because this account uses an external sign-in provider, please sign out, sign back in with your provider, and return to Account Settings to complete deletion.
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  data-testid="delete-account-cancel-button"
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#B8C4D0] bg-white hover:bg-slate-50 text-[#0A192F] text-xs font-bold uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleFederatedSignOut}
                  disabled={submitting}
                  data-testid="delete-account-reauth-signout"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#0A192F] hover:bg-[#132F4C] disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                      Signing out...
                    </>
                  ) : (
                    <>
                      <LogOut size={14} aria-hidden="true" />
                      Sign Out &amp; Sign Back In
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const DeleteAccountModal = ({ isOpen, ...props }) => {
  if (!isOpen) return null;
  return <DeleteAccountModalDialog {...props} />;
};
