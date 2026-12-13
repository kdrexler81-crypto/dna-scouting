// src/components/hubs/HubScreenshotFrame.jsx
import React, { useState } from 'react';

export const HubScreenshotFrame = ({
  testId,
  label,
  badge,
  src,
  alt,
  caption,
  width = 1200,
  height = 750,
  fallbackPreview = null,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showFallback = !src || imgFailed;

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
          <div className="w-full bg-slate-50 border-b border-slate-100">
            <img
              src={src}
              alt={alt}
              width={width}
              height={height}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="block w-full h-auto object-cover"
            />
          </div>
        )}
      </div>

      {caption && (
        <figcaption className="px-4 py-3 bg-white border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
