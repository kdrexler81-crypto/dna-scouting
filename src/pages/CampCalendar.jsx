// src/pages/CampCalendar.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  collection, query, orderBy, onSnapshot, addDoc
} from 'firebase/firestore';
import {
  Calendar, MapPin, Search, ExternalLink, Plus, X,
  Zap, CheckCircle2, GraduationCap, Filter, DollarSign, Users
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { safeHttpUrl } from '../utils/safeUrl';

const DIVISIONS = ['All', 'DNA Clinic', 'NCAA D1', 'NCAA D2', 'NCAA D3', 'NAIA', 'NJCAA', 'Showcase'];

const EMPTY_FORM = {
  title: '',
  host: '',
  date: '',
  city: '',
  state: '',
  division: 'NCAA D1',
  grades: 'Grades 9-12',
  cost: '',
  registrationUrl: '',
  contactEmail: '',
};

export const CampCalendar = () => {
  usePageMeta({
    title: 'Events & Prospect Days | Girls Flag Football Calendar — RushLine Ratings',
    description:
      'Verified upcoming NCAA, NAIA, and NJCAA women’s flag football prospect days, ID camps, showcases, and RushLine verification events.',
  });

  const { db, appId, isFirebaseActive } = useApp();

  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [selectedDivision, setSelectedDivision] = useState('All');

  // Post a Camp Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [formError, setFormError] = useState('');

  // 1. Subscribe to live camps collection
  useEffect(() => {
    if (!isFirebaseActive || !db) {
      setLoading(false);
      return;
    }
    const q = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'camps'),
      orderBy('date', 'asc')
    );
    const unsub = onSnapshot(q, (snap) => {
      const list = [];
      snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
      setCamps(list);
      setLoading(false);
    });
    return () => unsub();
  }, [db, appId, isFirebaseActive]);

  // 2. Auto-hide past events & sort (DNA Featured pinned first, then soonest date)
  const todayStr = new Date().toISOString().split('T')[0];

  const upcomingCamps = useMemo(() => {
    return camps
      .filter((c) => !c.date || c.date >= todayStr)
      .sort((a, b) => {
        if (Boolean(a.isDnaFeatured) !== Boolean(b.isDnaFeatured)) {
          return a.isDnaFeatured ? -1 : 1;
        }
        return (a.date || '').localeCompare(b.date || '');
      });
  }, [camps, todayStr]);

  const availableStates = useMemo(() => {
    const set = new Set(upcomingCamps.map((c) => (c.state || '').toUpperCase()).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [upcomingCamps]);

  const filteredCamps = useMemo(() => {
    return upcomingCamps.filter((c) => {
      if (selectedState !== 'All' && (c.state || '').toUpperCase() !== selectedState) {
        return false;
      }
      if (selectedDivision !== 'All') {
        if (selectedDivision === 'DNA Clinic') {
          if (!c.isDnaFeatured) return false;
        } else if ((c.division || '').toLowerCase() !== selectedDivision.toLowerCase()) {
          return false;
        }
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const hay = `${c.title} ${c.host} ${c.city} ${c.state} ${c.division}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [upcomingCamps, selectedState, selectedDivision, searchTerm]);

  // 3. Submit new camp to pendingCamps queue
  const handlePostCamp = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim() || !form.host.trim() || !form.date || !form.registrationUrl.trim()) {
      setFormError('Please fill in Event Title, School/Host, Date, and Registration URL.');
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'pendingCamps'), {
        title: form.title.trim(),
        host: form.host.trim(),
        date: form.date,
        city: form.city.trim(),
        state: form.state.trim().toUpperCase().slice(0, 2),
        division: form.division,
        grades: form.grades.trim() || 'Grades 9-12',
        cost: form.cost.trim() || 'See Link',
        registrationUrl: form.registrationUrl.trim(),
        contactEmail: form.contactEmail.trim(),
        source: 'coach_submission',
        isDnaFeatured: false,
        createdAt: Date.now(),
      });
      setSubmittedOk(true);
      setForm(EMPTY_FORM);
    } catch (err) {
      console.error('Submit camp error:', err);
      setFormError('Could not submit camp right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBA';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-20 animate-in fade-in">
      {/* HEADER */}
      <div className="bg-slate-50 border-b border-slate-200 py-10 sm:py-14">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1c7ed6]">
              <Calendar size={13} /> National Recruiting Calendar
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-slate-900 font-display mt-1.5">
              College Prospect Days &amp; Flag Camps
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Verified upcoming NCAA, NAIA, and NJCAA ID camps, national showcases, and RushLine Verification Clinics—updated weekly. Past events expire automatically.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setSubmittedOk(false);
              setFormError('');
              setIsModalOpen(true);
            }}
            className="self-start lg:self-auto inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white shadow-md hover:opacity-95 transition-opacity"
            style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
          >
            <Plus size={15} /> College Coach? Post Your Camp Free
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 mt-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search school, camp name, or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium text-slate-900 focus:outline-none focus:border-[#1c7ed6]"
            />
          </div>

          {/* State Filter */}
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-400 shrink-0 hidden sm:block" />
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#1c7ed6]"
            >
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All States' : st}
                </option>
              ))}
            </select>

            {/* Division Filter */}
            <select
              value={selectedDivision}
              onChange={(e) => setSelectedDivision(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#1c7ed6]"
            >
              {DIVISIONS.map((div) => (
                <option key={div} value={div}>
                  {div === 'All' ? 'All Divisions' : div}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* RESULTS COUNT */}
        <p className="text-xs font-semibold text-slate-500 mt-4 mb-5">
          Showing <span className="font-metric font-bold text-slate-900">{filteredCamps.length}</span> upcoming events
        </p>

        {/* CAMP CARDS GRID */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-[#1c7ed6] border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-xs font-medium text-slate-500">Loading upcoming prospect days...</p>
          </div>
        ) : filteredCamps.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-12 text-center">
            <Calendar size={32} className="mx-auto text-slate-300 mb-3" />
            <h3 className="text-base font-bold text-slate-900">No matching upcoming camps</h3>
            <p className="text-xs text-slate-500 mt-1">
              Try clearing your filters, or post your program&apos;s prospect day using the button above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCamps.map((camp) => (
              <div
                key={camp.id}
                className={`rounded-2xl p-6 border flex flex-col justify-between gap-5 transition-all ${
                  camp.isDnaFeatured
                    ? 'bg-slate-950 text-white border-slate-800 shadow-lg ring-1 ring-[#1c7ed6]/40'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-[#1c7ed6]/50 hover:shadow-md shadow-xs'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {camp.isDnaFeatured ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1c7ed6]/20 text-[#38bdf8] border border-[#1c7ed6]/40 text-[10px] font-extrabold uppercase tracking-wider">
                        <Zap size={11} /> RushLine Verified Clinic
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-extrabold uppercase tracking-wider">
                        {camp.division || 'Showcase'}
                      </span>
                    )}

                    <span
                      className={`text-xs font-bold font-metric flex items-center gap-1 ${
                        camp.isDnaFeatured ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      <MapPin size={12} className="text-[#1c7ed6]" />
                      {camp.city ? `${camp.city}, ` : ''}
                      {camp.state || 'US'}
                    </span>
                  </div>

                  {/* Title & Host */}
                  <h3 className="text-lg font-extrabold leading-snug tracking-tight">
                    {camp.title}
                  </h3>
                  <p
                    className={`text-xs font-semibold mt-1 flex items-center gap-1.5 ${
                      camp.isDnaFeatured ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    <GraduationCap size={13} className="text-[#d6336c] shrink-0" />
                    {camp.host}
                  </p>

                  {/* Meta Details */}
                  <div
                    className={`mt-4 pt-4 border-t grid grid-cols-2 gap-2.5 text-xs ${
                      camp.isDnaFeatured ? 'border-white/10 text-slate-200' : 'border-slate-100 text-slate-600'
                    }`}
                  >
                    <div className="col-span-2 flex items-center gap-2 font-bold">
                      <Calendar size={13} className="text-[#1c7ed6] shrink-0" />
                      <span className="font-metric">{formatDate(camp.date)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users size={13} className="text-slate-400 shrink-0" />
                      <span className="truncate">{camp.grades || 'Grades 9-12'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <DollarSign size={13} className="text-slate-400 shrink-0" />
                      <span className="truncate">{camp.cost || 'See Link'}</span>
                    </div>
                  </div>
                </div>

                {/* CTA */}
                {safeHttpUrl(camp.registrationUrl) && (
                  <a
                    href={safeHttpUrl(camp.registrationUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                      camp.isDnaFeatured
                        ? 'text-white hover:opacity-95'
                        : 'bg-slate-900 hover:bg-[#1c7ed6] text-white'
                    }`}
                    style={
                      camp.isDnaFeatured
                        ? { background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }
                        : undefined
                    }
                  >
                    Register / Event Details <ExternalLink size={13} />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* POST A CAMP MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1c7ed6]">
                  Free For College Staffs
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900 font-display uppercase tracking-tight">
                  Post a Prospect Day or Camp
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X size={18} />
              </button>
            </div>

            {submittedOk ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={26} />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">Camp Submitted!</h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  Your event is in our review queue and will appear on the National Calendar once approved.
                </p>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="mt-2 px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handlePostCamp} className="space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Spring Women's Flag Football Prospect Day"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#1c7ed6]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      College / Organization *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Keiser University"
                      value={form.host}
                      onChange={(e) => setForm({ ...form, host: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#1c7ed6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Division *
                    </label>
                    <select
                      value={form.division}
                      onChange={(e) => setForm({ ...form, division: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold focus:outline-none focus:border-[#1c7ed6]"
                    >
                      {DIVISIONS.filter((d) => d !== 'All' && d !== 'DNA Clinic').map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Event Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-medium focus:outline-none focus:border-[#1c7ed6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Tampa"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#1c7ed6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      State (2-Letter)
                    </label>
                    <input
                      type="text"
                      maxLength={2}
                      placeholder="FL"
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value.toUpperCase() })}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-bold uppercase focus:outline-none focus:border-[#1c7ed6]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Eligible Grades / Ages
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Grades 9-12"
                      value={form.grades}
                      onChange={(e) => setForm({ ...form, grades: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#1c7ed6]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Cost
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., $75 or Free"
                      value={form.cost}
                      onChange={(e) => setForm({ ...form, cost: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#1c7ed6]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Registration URL *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://..."
                    value={form.registrationUrl}
                    onChange={(e) => setForm({ ...form, registrationUrl: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#1c7ed6]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Coach .edu Email (Optional, not shown publicly)
                  </label>
                  <input
                    type="email"
                    placeholder="coach@university.edu"
                    value={form.contactEmail}
                    onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-[#1c7ed6]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white shadow-md hover:opacity-95 disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #1c7ed6 0%, #d6336c 100%)' }}
                >
                  {submitting ? 'Submitting...' : 'Submit Camp for Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};