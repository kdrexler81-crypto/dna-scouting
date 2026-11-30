// src/components/SeasonStatsSection.jsx
import React, { useState, useMemo } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { BarChart3, Download, Save, Loader2, ExternalLink } from 'lucide-react';

const EMPTY_SEASON = {
  team: '',
  gp: 0,
  passComp: 0, passAtt: 0, passYds: 0, passTd: 0, passInt: 0,
  rushAtt: 0, rushYds: 0, rushTd: 0, rushLong: 0,
  rec: 0, recYds: 0, recTd: 0,
  tries: 0, pts: 0,
  flagPulls: 0, sacks: 0, defInt: 0, pbu: 0, defTd: 0, safeties: 0,
};

const NUMERIC_KEYS = Object.keys(EMPTY_SEASON).filter((k) => k !== 'team');

export const SeasonStatsSection = ({ player, db, app, appId, canEdit = false, embeddedInModal = false }) => {
  const seasonStats = player?.seasonStats || {};
  const availableYears = useMemo(
    () => Object.keys(seasonStats).sort((a, b) => Number(b) - Number(a)),
    [seasonStats]
  );

  // Viewer tab: 'career' or a specific year like '2026'
  const [selectedView, setSelectedView] = useState('career');

  // Editor state
  const [editYear, setEditYear] = useState(String(new Date().getFullYear()));
  const [importUrl, setImportUrl] = useState('');
  const [importing, setImporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(() => ({
    ...EMPTY_SEASON,
    ...(seasonStats[String(new Date().getFullYear())] || {}),
  }));

  // Auto-compile Career Stats across all saved years
  const careerTotals = useMemo(() => {
    const totals = { ...EMPTY_SEASON };
    availableYears.forEach((yr) => {
      const s = seasonStats[yr] || {};
      NUMERIC_KEYS.forEach((key) => {
        const val = Number(s[key]) || 0;
        totals[key] = key === 'rushLong' ? Math.max(totals[key], val) : totals[key] + val;
      });
    });
    return totals;
  }, [seasonStats, availableYears]);

  const activeStats =
    selectedView === 'career' ? careerTotals : { ...EMPTY_SEASON, ...(seasonStats[selectedView] || {}) };

  const loadYearIntoEditor = (yr) => {
    setEditYear(yr);
    setDraft({ ...EMPTY_SEASON, ...(seasonStats[yr] || {}) });
  };

  const handleDirectImport = async () => {
    if (!importUrl.trim()) return;
    setImporting(true);
    try {
      const fn = httpsCallable(getFunctions(app), 'importSeasonStats', { timeout: 60000 });
      const { data } = await fn({
        url: importUrl.trim(),
        seasonYear: editYear,
        athleteName: player?.name || '',
      });

      const merged = {
        ...EMPTY_SEASON,
        ...data.stats,
        source: data.source,
        sourceUrl: data.sourceUrl,
      };
      setDraft(merged);

      // Immediately save to Firestore under this specific year key
      await updateDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'players', player.id),
        { [`seasonStats.${editYear}`]: merged }
      );
      setSelectedView(editYear);
      setImportUrl('');
      alert(`Imported ${editYear} stats from ${data.source}!`);
    } catch (err) {
      alert('Import failed: ' + err.message);
    } finally {
      setImporting(false);
    }
  };

  const handleSaveManual = async () => {
    e.preventDefault();
    if (!db || !player?.id || !editYear.trim()) return;
    setSaving(true);
    try {
      const cleanPayload = { ...draft };
      NUMERIC_KEYS.forEach((k) => {
        cleanPayload[k] = Number(draft[k]) || 0;
      });
      await updateDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'players', player.id),
        { [`seasonStats.${editYear.trim()}`]: cleanPayload }
      );
      setSelectedView(editYear.trim());
    } catch (err) {
      alert('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const compPct =
    activeStats.passAtt > 0 ? ((activeStats.passComp / activeStats.passAtt) * 100).toFixed(1) + '%' : '—';
  const ydsPerCarry =
    activeStats.rushAtt > 0 ? (activeStats.rushYds / activeStats.rushAtt).toFixed(1) : '—';
  const ydsPerCatch =
    activeStats.rec > 0 ? (activeStats.recYds / activeStats.rec).toFixed(1) : '—';

  if (!canEdit && availableYears.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6">
      {/* HEADER + CAREER / YEAR SORT TABS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl bg-blue-50 text-[#1c7ed6]">
            <BarChart3 size={20} />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#1c7ed6] block">
              Verified Production
            </span>
            <h3 className="text-lg font-extrabold uppercase tracking-tight text-slate-900">
              In-Season & Career Stats
            </h3>
          </div>
        </div>

        {/* VIEWER FILTER PILLS */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setSelectedView('career')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition-all ${
              selectedView === 'career'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Career ({availableYears.length} {availableYears.length === 1 ? 'Yr' : 'Yrs'})
          </button>
          {availableYears.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setSelectedView(yr)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold uppercase tracking-wider transition-all ${
                selectedView === yr
                  ? 'bg-[#1c7ed6] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      {/* STAT DISPLAY CARDS */}
      {availableYears.length === 0 ? (
        <p className="text-xs text-slate-400 font-semibold italic">
          No season stats logged yet.
        </p>
      ) : (
        <div className="space-y-4">
          {selectedView !== 'career' && activeStats.sourceUrl && (
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 bg-slate-50 px-4 py-2 rounded-xl">
              <span>
                Season: <strong className="text-slate-900">{selectedView}</strong>
                {activeStats.team ? ` • ${activeStats.team}` : ''}
              </span>
              <a
                href={activeStats.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#1c7ed6] hover:underline flex items-center gap-1"
              >
                Source: {activeStats.source || 'Link'} <ExternalLink size={11} />
              </a>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {[
              { label: 'Games', val: activeStats.gp },
              { label: 'Pass Yds', val: activeStats.passYds },
              { label: 'Pass TD / INT', val: `${activeStats.passTd} / ${activeStats.passInt}` },
              { label: 'Comp %', val: compPct },
              { label: 'Rush Yds', val: activeStats.rushYds },
              { label: 'Yds / Carry', val: ydsPerCarry },
              { label: 'Rec / Yds', val: `${activeStats.rec} / ${activeStats.recYds}` },
              { label: 'Yds / Catch', val: ydsPerCatch },
              { label: 'Rec + Rush TD', val: (activeStats.recTd || 0) + (activeStats.rushTd || 0) },
              { label: 'Flag Pulls', val: activeStats.flagPulls },
              { label: 'Sacks', val: activeStats.sacks },
              { label: 'Def INT / PBU', val: `${activeStats.defInt} / ${activeStats.pbu}` },
            ].map((item) => (
              <div key={item.label} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-center">
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">
                  {item.label}
                </span>
                <span className="text-lg font-black text-slate-900 mt-0.5 block">
                  {item.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EDIT / DIRECT IMPORT PANEL (ATHLETE & ADMIN ONLY) */}
      {canEdit && (
        <div className="pt-5 border-t border-slate-200 space-y-4">
          <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                Direct Import from MaxPreps, Hudl, or NJ.com
              </span>
              <div className="flex items-center gap-2">
                <label className="text-[10px] font-bold uppercase text-slate-400">Season Year:</label>
                <select
                  value={editYear}
                  onChange={(e) => loadYearIntoEditor(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-white text-xs font-bold rounded-lg px-2.5 py-1"
                >
                  {['2027', '2026', '2025', '2024', '2023'].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                placeholder="Paste MaxPreps, Hudl, or highschoolsports.nj.com player URL..."
                value={importUrl}
                onChange={(e) => setImportUrl(e.target.value)}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#1c7ed6]"
              />
              <button
                type="button"
                onClick={handleDirectImport}
                disabled={importing || !importUrl.trim()}
                className="bg-[#1c7ed6] hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 shrink-0"
              >
                {importing ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                {importing ? 'Importing...' : `Import ${editYear} Stats`}
              </button>
            </div>
          </div>

          {/* MANUAL EDIT FORM FOR SELECTED YEAR */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {NUMERIC_KEYS.map((key) => (
                <div key={key}>
                  <label className="text-[9px] font-bold uppercase text-slate-500 block mb-1">
                    {key}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={draft[key] ?? 0}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button" onClick={handleSaveManual}
                disabled={saving}
                className="bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Save {editYear} Season
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};