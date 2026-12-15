// src/components/admin/AdminCampManager.jsx
import React, { useState, useEffect } from 'react';
import {
  collection, query, orderBy, onSnapshot, addDoc, deleteDoc, doc, updateDoc
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import {
  Calendar, Sparkles, Check, X, Trash2, Pin, ExternalLink,
  Plus, Loader2, MapPin, Zap
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { safeHttpUrl } from '../../utils/safeUrl';

const DIVISIONS = ['DNA Clinic', 'NCAA D1', 'NCAA D2', 'NCAA D3', 'NAIA', 'NJCAA', 'Showcase'];

const EMPTY_CLINIC = {
  title: '',
  host: 'DNA Flag Football',
  date: '',
  city: 'Succasunna',
  state: 'NJ',
  division: 'DNA Clinic',
  grades: 'Grades 3-12',
  cost: '',
  registrationUrl: 'https://www.dnaflagfootball.com',
  isDnaFeatured: true,
};

export const AdminCampManager = () => {
  const { app, db, appId, isFirebaseActive } = useApp();

  const [pendingCamps, setPendingCamps] = useState([]);
  const [liveCamps, setLiveCamps] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [scanMsg, setScanMsg] = useState('');
  const [form, setForm] = useState(EMPTY_CLINIC);
  const [saving, setSaving] = useState(false);

  // 1. Subscribe to pendingCamps & live camps
  useEffect(() => {
    if (!isFirebaseActive || !db) return;

    const pendingQ = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'pendingCamps'),
      orderBy('createdAt', 'desc')
    );
    const liveQ = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'camps'),
      orderBy('date', 'asc')
    );

    const unsubPending = onSnapshot(
      pendingQ,
      (snap) => {
        const items = [];
        snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
        setPendingCamps(items);
      },
      (err) => {
        console.error('pendingCamps read error:', err);
        setScanMsg(`Queue read error: ${err.message}`);
      }
    );

    const unsubLive = onSnapshot(liveQ, (snap) => {
      const items = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
      setLiveCamps(items);
    });

    return () => {
      unsubPending();
      unsubLive();
    };
  }, [db, appId, isFirebaseActive]);

  // 2. Manual AI Camp Radar Scan
  const handleScanNow = async () => {
    if (!app) return;
    setScanning(true);
    setScanMsg('');
    try {
      const scanFn = httpsCallable(getFunctions(app), 'triggerCampScan', { timeout: 180000 });
      const { data } = await scanFn({ appId });
      setScanMsg(
        `Scan complete: ${data?.added ?? 0} new camp(s) added to review queue (${data?.skipped ?? 0} duplicates/past skipped).`
      );
    } catch (err) {
      console.error('Camp scan failed:', err);
      setScanMsg(`Scan failed: ${err?.message || 'Check Firebase Functions logs.'}`);
    } finally {
      setScanning(false);
    }
  };

  // 3. Approve pending camp -> publish ONLY allowlisted public fields (never contactEmail) + remove from pending
  const handleApprove = async (camp) => {
    const safeRegUrl = safeHttpUrl(camp.registrationUrl) || '';
    const publicCampPayload = {
      title: String(camp.title || '').trim(),
      host: String(camp.host || '').trim(),
      date: String(camp.date || '').trim(),
      city: String(camp.city || '').trim(),
      state: String(camp.state || '').trim().toUpperCase().slice(0, 2),
      division: String(camp.division || 'Showcase').trim(),
      grades: String(camp.grades || 'Grades 9-12').trim(),
      cost: String(camp.cost || 'See Link').trim(),
      registrationUrl: safeRegUrl,
      source: String(camp.source || 'coach_submission').trim(),
      isDnaFeatured: false,
      createdAt: camp.createdAt || Date.now(),
      approvedAt: Date.now(),
    };
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'camps'), publicCampPayload);
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'pendingCamps', camp.id));
  };

  // 4. Dismiss pending camp
  const handleDismiss = async (id) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'pendingCamps', id));
  };

  // 5. Quick-Add / Pin DNA Clinic directly to live calendar
  const handleAddClinic = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.date) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'camps'), {
        title: form.title.trim(),
        host: form.host.trim() || 'DNA Flag Football',
        date: form.date,
        city: form.city.trim(),
        state: form.state.trim().toUpperCase().slice(0, 2),
        division: form.division,
        grades: form.grades.trim() || 'Grades 3-12',
        cost: form.cost.trim() || 'See Link',
        registrationUrl: form.registrationUrl.trim(),
        isDnaFeatured: Boolean(form.isDnaFeatured),
        source: 'admin_manual',
        createdAt: Date.now(),
      });
      setForm(EMPTY_CLINIC);
    } finally {
      setSaving(false);
    }
  };

  // 6. Toggle Pin / Delete Live Camp
  const handleTogglePin = async (camp) => {
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'camps', camp.id), {
      isDnaFeatured: !camp.isDnaFeatured,
    });
  };

  const handleDeleteLive = async (id) => {
    if (!window.confirm('Remove this camp from the live calendar?')) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'camps', id));
  };

  return (
    <div className="space-y-8">
      {/* HEADER + AI SCANNER */}
      <div className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#00E5FF]">
            <Sparkles size={12} /> Automated Camp Radar
          </span>
          <h2 className="text-xl font-extrabold uppercase tracking-tight mt-0.5">
            Prospect Days &amp; Camp Calendar Manager
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Auto-scans every Monday at 7 AM ET, or trigger a live search anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={handleScanNow}
          disabled={scanning}
          className="px-5 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50 shrink-0"
          style={{ background: 'linear-gradient(135deg, #0A192F 0%, #132F4C 100%)' }}
        >
          {scanning ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {scanning ? 'Scanning Web...' : 'Scan Now'}
        </button>
      </div>

      {scanMsg && (
        <div className="p-3.5 rounded-xl bg-slate-100 border border-[#B8C4D0] text-xs font-semibold text-slate-800">
          {scanMsg}
        </div>
      )}

      {/* QUICK FORM: PIN A DNA CLINIC */}
      <form
        onSubmit={handleAddClinic}
        className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-2">
            <Zap size={15} className="text-[#007A99]" /> Quick-Add &amp; Pin Verification Clinic
          </h3>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDnaFeatured}
              onChange={(e) => setForm({ ...form, isDnaFeatured: e.target.checked })}
              className="rounded border-slate-300 text-[#007A99]"
            />
            Pin to Top (RushLine Featured)
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Clinic / Event Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#00E5FF]"
          />
          <input
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#00E5FF]"
          />
          <select
            value={form.division}
            onChange={(e) => setForm({ ...form, division: e.target.value })}
            className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold focus:outline-none focus:border-[#00E5FF]"
          >
            {DIVISIONS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Host (e.g., DNA Flag Football)"
            value={form.host}
            onChange={(e) => setForm({ ...form, host: e.target.value })}
            className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#00E5FF]"
          />
          <input
            type="text"
            placeholder="City (e.g., Succasunna)"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#00E5FF]"
          />
          <input
            type="text"
            maxLength={2}
            placeholder="State (NJ)"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase() })}
            className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase focus:outline-none focus:border-[#00E5FF]"
          />
          <input
            type="text"
            placeholder="Cost (e.g., $65)"
            value={form.cost}
            onChange={(e) => setForm({ ...form, cost: e.target.value })}
            className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#00E5FF]"
          />

          <input
            type="text"
            placeholder="Grades (e.g., Grades 3-12)"
            value={form.grades}
            onChange={(e) => setForm({ ...form, grades: e.target.value })}
            className="border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#00E5FF]"
          />
          <input
            type="url"
            placeholder="Registration URL (https://...)"
            value={form.registrationUrl}
            onChange={(e) => setForm({ ...form, registrationUrl: e.target.value })}
            className="sm:col-span-2 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#00E5FF]"
          />
          <button
            type="submit"
            disabled={saving}
            className="bg-slate-900 hover:bg-[#132F4C] text-white rounded-xl px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Plus size={14} /> {saving ? 'Publishing...' : 'Publish Live'}
          </button>
        </div>
      </form>

      {/* PENDING REVIEW QUEUE */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
            Pending Review Queue ({pendingCamps.length})
          </h3>
          <span className="text-[11px] font-semibold text-slate-500">
            AI Radar &amp; Coach Submissions
          </span>
        </div>

        {pendingCamps.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center bg-slate-50 rounded-xl border border-slate-100">
            No pending camps. Click <strong>Scan Now</strong> above to search for new college prospect days.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingCamps.map((camp) => (
              <div
                key={camp.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">
                      {camp.division || 'Showcase'}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-amber-600">
                      {camp.source === 'coach_submission' ? 'Coach Submitted' : 'AI Radar'}
                    </span>
                    <span className="text-xs font-bold font-metric text-slate-500 flex items-center gap-1">
                      <Calendar size={11} /> {camp.date}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-1">{camp.title}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                    <span>{camp.host}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-0.5">
                      <MapPin size={11} /> {camp.city ? `${camp.city}, ` : ''}{camp.state}
                    </span>
                    {safeHttpUrl(camp.registrationUrl) && (
                      <a
                        href={safeHttpUrl(camp.registrationUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#007A99] inline-flex items-center gap-0.5 hover:underline ml-1"
                      >
                        Link <ExternalLink size={10} />
                      </a>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleApprove(camp)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Check size={13} /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDismiss(camp.id)}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-slate-600 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <X size={13} /> Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* LIVE CAMPS LIST */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
          Live Calendar Events ({liveCamps.length})
        </h3>

        {liveCamps.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center bg-slate-50 rounded-xl border border-slate-100">
            No live events published yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {liveCamps.map((camp) => (
              <div
                key={camp.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {camp.isDnaFeatured && (
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-[#007A99] text-[10px] font-extrabold uppercase">
                        Pinned DNA
                      </span>
                    )}
                    <span className="text-xs font-bold font-metric text-slate-500">{camp.date}</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs font-semibold text-slate-600">{camp.state}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{camp.title}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(camp)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 border ${
                      camp.isDnaFeatured
                        ? 'bg-slate-100 text-[#007A99] border-[#B8C4D0]'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <Pin size={12} /> {camp.isDnaFeatured ? 'Unpin' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteLive(camp.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title="Delete event"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};