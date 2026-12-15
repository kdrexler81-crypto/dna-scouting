// src/components/SiteAssistant.jsx
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Loader2, HelpCircle } from 'lucide-react';
import { BRAND_NAME, SUPPORT_EMAIL } from '../config/site';

const displayFont = { fontFamily: "'Outfit', sans-serif" };
const MAX_SESSION_MESSAGES = 20;
const MAX_CHAR_LENGTH = 500;

const ROLE_THEMES = {
  scout: {
    label: 'Scout Assistant',
    accent: '#1c7ed6',
    accentHover: 'hover:bg-blue-700',
    badgeClass: 'bg-[#1c7ed6]/20 text-blue-300 border-blue-400/30',
    chipHoverClass: 'hover:border-[#1c7ed6] hover:text-[#1c7ed6]',
    userBubbleStyle: { backgroundColor: '#1c7ed6' },
    buttonStyle: { backgroundColor: '#1c7ed6' },
    starters: [
      'How do I message an athlete?',
      'How does the Kanban board work?',
      'How do I claim my school?',
    ],
  },
  parent: {
    label: 'Family Assistant',
    accent: '#059669',
    accentHover: 'hover:bg-emerald-700',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    chipHoverClass: 'hover:border-emerald-600 hover:text-emerald-700',
    userBubbleStyle: { backgroundColor: '#059669' },
    buttonStyle: { backgroundColor: '#059669' },
    starters: [
      'How do I claim my profile?',
      'Where is the Recruiting Roadmap?',
      'How do I share my profile?',
    ],
  },
  athlete: {
    label: 'Locker Room Assistant',
    accent: '#8b5cf6',
    accentHover: 'hover:bg-violet-700',
    badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-400/30',
    chipHoverClass: 'hover:border-violet-600 hover:text-violet-700',
    userBubbleStyle: { backgroundColor: '#8b5cf6' },
    buttonStyle: { backgroundColor: '#8b5cf6' },
    starters: [
      'How do I claim my profile?',
      'Where is the Recruiting Roadmap?',
      'How do I share my profile?',
    ],
  },
  public: {
    label: 'RushLine Guide',
    accent: '#0E7490',
    accentHover: 'hover:opacity-95',
    badgeClass: 'bg-[#00E5FF]/15 text-[#22D3EE] border-[#00E5FF]/30',
    chipHoverClass: 'hover:border-[#0E7490] hover:text-[#0E7490]',
    userBubbleStyle: { backgroundColor: '#0B162C' },
    buttonStyle: { background: 'linear-gradient(135deg, #0B162C 0%, #0E7490 100%)' },
    starters: [
      'What is a RushLine Score?',
      'How do I sign up for an evaluation?',
      'How do college scouts use this site?',
    ],
  },
};

const getThemeKey = (userRole) => {
  const role = String(userRole || '').toLowerCase();
  if (role === 'recruiter' || role === 'scout') return 'scout';
  if (role === 'parent') return 'parent';
  if (role === 'athlete') return 'athlete';
  return 'public';
};

export const SiteAssistant = ({ userRole }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionSentCount, setSessionSentCount] = useState(0);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const themeKey = getThemeKey(userRole);
  const theme = ROLE_THEMES[themeKey];
  const isAtLimit = sessionSentCount >= MAX_SESSION_MESSAGES;

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (isOpen && !isAtLimit) {
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isAtLimit]);

  const sendMessage = async (rawText) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed || loading || isAtLimit) return;

    const clipped = trimmed.slice(0, MAX_CHAR_LENGTH);
    const nextUserMsg = { role: 'user', content: clipped };
    const updatedMessages = [...messages, nextUserMsg];

    setMessages(updatedMessages);
    setInput('');
    setSessionSentCount((prev) => prev + 1);
    setLoading(true);

    try {
      let payloadMessages = updatedMessages
        .filter((m) => !m.isError)
        .slice(-8)
        .map((m) => ({
          role: m.role,
          content: String(m.content || '').slice(0, m.role === 'assistant' ? 800 : 1000),
        }));
      while (payloadMessages.length > 0 && payloadMessages[0].role !== 'user') {
        payloadMessages = payloadMessages.slice(1);
      }

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          userRole: themeKey,
        }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data?.reply) {
        const errorText =
          data?.error ||
          `Sorry, I had trouble answering that right now. Please try again or email ${SUPPORT_EMAIL} for help.`;
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: errorText, isError: true },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            `Sorry, I could not connect to the RushLine AI Assistant right now. Please try again in a moment, or contact ${SUPPORT_EMAIL} if you need immediate help.`,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 print:hidden flex flex-col items-end">
      {/* Chat Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label={`${BRAND_NAME} AI Assistant`}
          className="mb-3 w-[calc(100vw-2rem)] sm:w-96 max-h-[70vh] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4"
        >
          {/* Header */}
          <div className="bg-[#0B162C] text-white px-4 py-3.5 border-b border-[#112240] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white shadow-xs"
                style={theme.buttonStyle}
              >
                <Sparkles size={16} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3
                    className="text-sm font-extrabold uppercase tracking-tight text-white truncate"
                    style={displayFont}
                  >
                    RushLine AI Assistant
                  </h3>
                  <span
                    className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border shrink-0 ${theme.badgeClass}`}
                  >
                    {theme.label}
                  </span>
                </div>
                <p className="text-[10px] font-medium text-slate-400 truncate">
                  Ask how to navigate {BRAND_NAME}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Assistant"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <X size={17} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/60 min-h-[240px]">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
                  <div className="flex items-center gap-2 mb-1.5">
                    <HelpCircle size={15} style={{ color: theme.accent }} />
                    <p
                      className="text-xs font-extrabold uppercase tracking-wider text-slate-900"
                      style={displayFont}
                    >
                      How can I help today?
                    </p>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Ask me where to find any feature, how to claim or share a profile, or how recruiting tools work on {BRAND_NAME}.
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 px-1">
                    Quick Questions
                  </span>
                  <div className="flex flex-col gap-2">
                    {theme.starters.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        disabled={loading || isAtLimit}
                        onClick={() => sendMessage(prompt)}
                        className={`text-left text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-2xs transition-colors ${theme.chipHoverClass}`}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={idx}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'text-white rounded-br-sm font-medium shadow-xs'
                          : msg.isError
                          ? 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm shadow-2xs'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-2xs'
                      }`}
                      style={isUser ? theme.userBubbleStyle : undefined}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 shadow-2xs inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Loader2 size={14} className="animate-spin" style={{ color: theme.accent }} />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input / Limit Notice */}
          <div className="p-3 bg-white border-t border-slate-200 shrink-0">
            {isAtLimit ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center space-y-1">
                <p className="text-xs font-bold text-slate-800">
                  You&apos;ve reached the 20-message limit for this session.
                </p>
                <p className="text-[11px] text-slate-500">
                  Need more help? Email{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-bold text-[#0E7490] hover:underline"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                  .
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  maxLength={MAX_CHAR_LENGTH}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  placeholder="Ask a question..."
                  className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#1c7ed6] transition-colors"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 disabled:opacity-40 transition-opacity shadow-xs"
                  style={theme.buttonStyle}
                >
                  {loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                </button>
              </form>
            )}

            {!isAtLimit && sessionSentCount >= 15 && (
              <p className="text-[10px] font-semibold text-slate-400 text-right mt-1.5 pr-1">
                {MAX_SESSION_MESSAGES - sessionSentCount} messages remaining this session
              </p>
            )}
          </div>
        </div>
      )}

      {/* Compact Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close RushLine AI Assistant' : 'Open RushLine AI Assistant'}
        className="px-4 py-3 rounded-full text-white shadow-2xl border border-white/15 flex items-center gap-2 hover:opacity-95 transition-all hover:-translate-y-0.5"
        style={theme.buttonStyle}
      >
        {isOpen ? (
          <>
            <X size={16} />
            <span className="text-xs font-extrabold uppercase tracking-wider" style={displayFont}>
              Close
            </span>
          </>
        ) : (
          <>
            <MessageCircle size={16} />
            <span className="text-xs font-extrabold uppercase tracking-wider" style={displayFont}>
              Ask RushLine AI
            </span>
          </>
        )}
      </button>
    </div>
  );
};
