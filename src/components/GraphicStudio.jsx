// src/components/GraphicStudio.jsx
import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Download, Upload, Sparkles, Palette, User, Building,
  Shield, RefreshCw, Image as ImageIcon
} from 'lucide-react';

const TEMPLATES = [
  { id: 'committed', label: 'Committed', kicker: '100% COMMITTED TO', headline: 'COMMITTED' },
  { id: 'offer', label: 'Offer', kicker: 'BLESSED TO RECEIVE AN OFFER FROM', headline: 'OFFERED' },
  { id: 'top_schools', label: 'Top Schools', kicker: 'OFFICIAL RECRUITING UPDATE', headline: 'TOP SCHOOLS' },
  { id: 'profile_pic', label: 'Profile Pic', kicker: 'VERIFIED DNA ATHLETE', headline: 'OFFICIAL PROFILE' },
];

const COLOR_PRESETS = [
  { name: 'DNA Blue', hex: '#1c7ed6' },
  { name: 'DNA Pink', hex: '#d6336c' },
  { name: 'Crimson', hex: '#b91c1c' },
  { name: 'Navy', hex: '#1e3a8a' },
  { name: 'Forest', hex: '#15803d' },
  { name: 'Gold', hex: '#ca8a04' },
  { name: 'Purple', hex: '#6d28d9' },
  { name: 'Orange', hex: '#ea580c' },
  { name: 'Black', hex: '#0f172a' },
];

export const GraphicStudio = ({ player = {}, colleges = [] }) => {
  const canvasRef = useRef(null);

  const [templateId, setTemplateId] = useState('committed');
  const [aspect, setAspect] = useState('portrait'); // 'portrait' (1080x1350) | 'square' (1080x1080)
  const [schoolName, setSchoolName] = useState('');
  const [customSubtext, setCustomSubtext] = useState('');
  const [accentColor, setAccentColor] = useState('#1c7ed6');
  const [showDnaScore, setShowDnaScore] = useState(true);

  // Photo source: 'profile' (player.avatar) or 'upload' (local action photo)
  const [photoMode, setPhotoMode] = useState(player?.avatar ? 'profile' : 'upload');
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState(null);
  const [loadedImg, setLoadedImg] = useState(null);
  const [photoCorsWarning, setPhotoCorsWarning] = useState(false);

  const activeTemplate = useMemo(
    () => TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0],
    [templateId]
  );

  const schoolOptions = useMemo(() => {
    return [...colleges]
      .map((c) => c.name || c.school || '')
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [colleges]);

  // Load selected image into an HTMLImageElement for Canvas drawing
  useEffect(() => {
    setPhotoCorsWarning(false);
    const src = photoMode === 'upload' ? uploadedPhotoUrl : player?.avatar;
    if (!src) {
      setLoadedImg(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLoadedImg(img);
    img.onerror = () => {
      // If remote profile pic blocks CORS canvas export, notify user to upload locally
      setLoadedImg(null);
      if (photoMode === 'profile') setPhotoCorsWarning(true);
    };
    img.src = src;
  }, [photoMode, uploadedPhotoUrl, player?.avatar]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedPhotoUrl(reader.result);
      setPhotoMode('upload');
    };
    reader.readAsDataURL(file);
  };

  // Draw the high-res graphic onto the HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const W = 1080;
    const H = aspect === 'portrait' ? 1350 : 1080;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // 1. Background Base
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#020617');
    bgGrad.addColorStop(0.55, '#0f172a');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Subtle Diagonal Accent Glow
    const glow = ctx.createRadialGradient(W * 0.8, H * 0.2, 40, W * 0.8, H * 0.2, W * 0.85);
    glow.addColorStop(0, `${accentColor}55`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 3. Athlete Photo (Cover-fit, anchored toward top so faces aren't cropped)
    if (loadedImg) {
      const imgRatio = loadedImg.width / loadedImg.height;
      const canvasRatio = W / H;
      let drawW, drawH, offsetX, offsetY;

      if (imgRatio > canvasRatio) {
        drawH = H;
        drawW = H * imgRatio;
        offsetX = (W - drawW) / 2;
        offsetY = 0;
      } else {
        drawW = W;
        drawH = W / imgRatio;
        offsetX = 0;
        offsetY = Math.min(0, (H - drawH) * 0.22);
      }

      ctx.save();
      ctx.drawImage(loadedImg, offsetX, offsetY, drawW, drawH);
      ctx.restore();
    }

    // 4. Cinematic Layered Gradient Overlays for Text Readability
    const topFade = ctx.createLinearGradient(0, 0, 0, H * 0.28);
    topFade.addColorStop(0, 'rgba(2, 6, 23, 0.82)');
    topFade.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, W, H * 0.28);

    const bottomFade = ctx.createLinearGradient(0, H * 0.42, 0, H);
    bottomFade.addColorStop(0, 'rgba(2, 6, 23, 0)');
    bottomFade.addColorStop(0.5, 'rgba(2, 6, 23, 0.82)');
    bottomFade.addColorStop(1, 'rgba(2, 6, 23, 0.98)');
    ctx.fillStyle = bottomFade;
    ctx.fillRect(0, H * 0.42, W, H * 0.58);

    // 5. Top Accent Bar
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, W, 16);

    // 6. Top-Left: Verified DNA Flag Ratings Stamp
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(56, 56, 355, 64, 32);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(92, 88, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('DNA FLAG RATINGS • VERIFIED', 114, 89);
    ctx.restore();

    // 7. Top-Right: Optional DNA Score Badge
    if (showDnaScore && Number(player?.dnaScore) > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.beginPath();
      ctx.roundRect(W - 226, 48, 170, 118, 22);
      ctx.fill();

      ctx.fillStyle = '#64748b';
      ctx.font = '800 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DNA SCORE', W - 141, 80);

      ctx.fillStyle = '#d6336c';
      ctx.font = '800 54px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(String(player.dnaScore), W - 141, 134);
      ctx.restore();
    }

    // 8. Bottom Typography Block
    const padX = 64;
    let cursorY = H - 90;

    // Bottom-most: Athlete Identity Line (Pos • Class • State)
    const posStr = [player?.primaryPos, player?.secondaryPos].filter(Boolean).join(' / ') || 'ATH';
    const classStr = player?.gradYear ? `CLASS OF ${player.gradYear}` : 'VERIFIED PROSPECT';
    const stateStr = (player?.state || 'NJ').toUpperCase();
    const metaLine = `${posStr}  •  ${classStr}  •  ${stateStr}`;

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(metaLine, padX, cursorY);

    // Athlete Name
    cursorY -= 54;
    const athleteName = (player?.name || 'ATHLETE NAME').toUpperCase();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 84px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(athleteName, padX, cursorY, W - padX * 2);

    // Accent Divider Bar
    cursorY -= 104;
    ctx.fillStyle = accentColor;
    ctx.fillRect(padX, cursorY, 140, 10);

    // School Name or Custom Subtext (for Committed / Offer / Top Schools)
    const displaySchool =
      templateId === 'profile_pic'
        ? (customSubtext || player?.dnaTeam || 'DNA FLAG FOOTBALL').toUpperCase()
        : (schoolName || (templateId === 'top_schools' ? 'MY TOP SCHOOLS' : 'UNIVERSITY NAME')).toUpperCase();

    if (displaySchool) {
      cursorY -= 32;
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 62px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(displaySchool, padX, cursorY, W - padX * 2);
    }

    // Main Big Announcement Headline (COMMITTED / OFFERED / TOP SCHOOLS / OFFICIAL PROFILE)
    cursorY -= 76;
    ctx.fillStyle = accentColor;
    ctx.font = '800 118px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(activeTemplate.headline, padX, cursorY, W - padX * 2);

    // Kicker Line above Headline
    cursorY -= 108;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(activeTemplate.kicker, padX, cursorY);

    // Watermark URL in bottom-right
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('dnaflagratings.com', W - padX, H - 40);
    ctx.restore();
  }, [
    aspect,
    accentColor,
    loadedImg,
    player,
    schoolName,
    customSubtext,
    showDnaScore,
    templateId,
    activeTemplate,
  ]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const link = document.createElement('a');
      const safeName = (player?.name || 'athlete').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      link.download = `dna-${templateId}-${safeName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      setPhotoCorsWarning(true);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#1c7ed6]">
            <Sparkles size={13} /> Graphic Studio
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-slate-900 font-display mt-0.5">
            Commitment, Offer &amp; Profile Graphics
          </h2>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="px-5 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-2 hover:opacity-95 transition-opacity shadow-sm"
          style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
        >
          <Download size={15} /> Download PNG
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: CONTROLS */}
        <div className="lg:col-span-5 space-y-5">
          {/* 1. Template Type */}
          <div>
            <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 block mb-2">
              1. Graphic Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTemplateId(t.id)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-extrabold uppercase tracking-wider border transition-all ${
                    templateId === t.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Photo Source (Profile Pic vs Upload) */}
          <div>
            <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 block mb-2">
              2. Athlete Photo
            </label>
            <div className="grid grid-cols-2 gap-2 mb-2.5">
              <button
                type="button"
                onClick={() => setPhotoMode('profile')}
                disabled={!player?.avatar}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 ${
                  photoMode === 'profile'
                    ? 'bg-blue-50 text-[#1c7ed6] border-[#1c7ed6]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <User size={14} /> Use Profile Pic
              </button>

              <label className="cursor-pointer py-2.5 px-3 rounded-xl text-xs font-bold border bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 flex items-center justify-center gap-1.5 transition-all">
                <Upload size={14} className="text-[#d6336c]" /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {photoCorsWarning && (
              <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5 leading-snug">
                Browser security blocked exporting the remote profile photo—click <strong>Upload Photo</strong> above to select the image from your phone/computer for 1-click download.
              </p>
            )}
          </div>

          {/* 3. School Name (or Custom Tagline for Profile Pic mode) */}
          {templateId !== 'profile_pic' ? (
            <div>
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1.5 mb-2">
                <Building size={12} /> 3. College / University
              </label>
              <input
                type="text"
                list="dna-college-options"
                placeholder="Search 320+ schools or type any school..."
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1c7ed6]"
              />
              <datalist id="dna-college-options">
                {schoolOptions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>
          ) : (
            <div>
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 block mb-2">
                3. Team / Club Subtitle (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. DNA 18U ELITE or ROXBURY HS"
                value={customSubtext}
                onChange={(e) => setCustomSubtext(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1c7ed6]"
              />
            </div>
          )}

          {/* 4. Accent Color */}
          <div>
            <label className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 flex items-center gap-1.5 mb-2">
              <Palette size={12} /> 4. School / Brand Color
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setAccentColor(c.hex)}
                  title={c.name}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${
                    accentColor === c.hex ? 'border-slate-900 scale-110' : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                title="Custom Color"
                className="w-8 h-8 rounded-full cursor-pointer border border-slate-200 bg-white p-0.5"
              />
            </div>
          </div>

          {/* 5. Size & DNA Score Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="inline-flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setAspect('portrait')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
                  aspect === 'portrait' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                IG Portrait (4:5)
              </button>
              <button
                type="button"
                onClick={() => setAspect('square')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
                  aspect === 'square' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                Square (1:1)
              </button>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={showDnaScore}
                onChange={(e) => setShowDnaScore(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#1c7ed6]"
              />
              Show DNA Score
            </label>
          </div>
        </div>

        {/* RIGHT: LIVE CANVAS PREVIEW */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[440px] bg-slate-950 rounded-2xl overflow-hidden shadow-xl border border-slate-200">
            <canvas
              ref={canvasRef}
              className="w-full h-auto block"
            />
          </div>
          <p className="text-[11px] font-semibold text-slate-400 mt-3 flex items-center gap-1.5">
            <ImageIcon size={13} /> Exports at full {aspect === 'portrait' ? '1080×1350' : '1080×1080'} HD resolution for Instagram &amp; X.
          </p>
        </div>
      </div>
    </div>
  );
};