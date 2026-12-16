// src/components/hubs/HubScreenshotFrame.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const HubScreenshotFrame = ({
  testId,
  label,
  badge,
  src,
  alt,
  caption,
  ctaLabel,
  ctaTo,
  onCtaClick,
  width = 1200,
  height = 750,
  fallbackPreview = null,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showFallback = !src || imgFailed;
  const hasCta = Boolean(ctaLabel && (ctaTo || onCtaClick));

  return (
    <figure
      data-testid={testId}
      className="w-full max-w-full min-w-0 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      {/* Minimal light-theme frame header */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2 min-w-0">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-700 truncate">
          {label}
        </span>
        {badge && (
          <span className="font-metric text-[10px] font-bold uppercase tracking-wider text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
            {badge}
          </span>
        )}
      </div>

      {/* Screenshot or coded fallback preview */}
      <div className="bg-white w-full overflow-hidden">
        {showFallback ? (
          fallbackPreview ? (
            <div className="p-4 sm:p-5 bg-white">{fallbackPreview}</div>
          ) : (
            <div className="aspect-[16/10] w-full bg-slate-50 flex items-center justify-center p-6 text-center">
              <p className="text-xs font-semibold text-slate-500">
                Preview image pending ({label})
              </p>
            </div>
          )
        ) : (
          <div className="w-full aspect-[16/10] bg-slate-50 border-b border-slate-100 overflow-hidden">
            <img
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="block w-full h-full object-cover object-top"
            />
          </div>
        )}
      </div>

      {(caption || hasCta) && (
        <figcaption className="px-4 py-3 bg-white border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {caption && (
            <span className="text-xs text-slate-600 leading-relaxed min-w-0">
              {caption}
            </span>
          )}
          {hasCta && (
            ctaTo ? (
              <Link
                to={ctaTo}
                className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#007A99] hover:text-[#0f172a] transition-colors whitespace-nowrap"
              >
                {ctaLabel} <ArrowRight size={13} aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={onCtaClick}
                className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#007A99] hover:text-[#0f172a] transition-colors whitespace-nowrap cursor-pointer"
              >
                {ctaLabel} <ArrowRight size={13} aria-hidden="true" />
              </button>
            )
          )}
        </figcaption>
      )}
    </figure>
  );
};
