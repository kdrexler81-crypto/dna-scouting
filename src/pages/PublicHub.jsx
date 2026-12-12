// src/pages/PublicHub.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import {
  Trophy, Activity, Megaphone, ExternalLink, Globe,
  Calendar, ChevronRight, Zap, Search, Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useColleges } from '../hooks/useColleges';
import { HeroSlideshow } from '../components/HeroSlideshow';
import { FeaturedAthleteBanner } from '../components/FeaturedAthleteBanner';
import { LandingInfoSections } from '../components/LandingInfoSections';
import { HomepageShowcase } from '../components/HomepageShowcase';
import { AdvisoryCouncilSection } from '../components/AdvisoryCouncilSection';
import { usePageMeta } from '../hooks/usePageMeta';
import { isMiddleSchool, getGradeFromGradYear } from '../utils/dnaScore';
import { safeHttpUrl } from '../utils/safeUrl';

// HELPER FUNCTIONS
const getCategoryBadge = (category) => {
  switch (category) {
    case 'ANNOUNCEMENT': return 'bg-blue-50 text-[#1c7ed6] border-blue-200';
    case 'COMBINE': return 'bg-rose-50 text-[#d6336c] border-rose-200';
    case 'RECRUITING': return 'bg-violet-50 text-violet-700 border-violet-200';
    case 'GLOBAL': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'COLLEGE': return 'bg-amber-50 text-amber-700 border-amber-200';
    default: return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const getRankColorClass = (index) => {
  if (index === 0) return 'text-amber-500';
  if (index === 1) return 'text-slate-500';
  if (index === 2) return 'text-amber-700';
  return 'text-slate-400';
};

const getNewsIcon = (news) => {
  if (news.source === 'web') return <Globe size={17} className="text-[#1c7ed6]" />;
  if (news.category === 'COMBINE') return <Zap size={17} className="text-[#d6336c]" />;
  return <Megaphone size={17} className="text-slate-700" />;
};

export const PublicHub = ({ onSelect }) => {
  usePageMeta({
    title: 'DNA Flag Ratings | National Girls Flag Football Rankings',
    description:
      'Verified laser-timed girls flag football combine metrics, national high school and middle school leaderboards, 320+ college programs, and parent-moderated recruiting.',
  });

  const { db, appId, players, isFirebaseActive, authRole } = useApp();
  const { colleges } = useColleges(db, appId, isFirebaseActive);
  const leaderboardRef = useRef(null);

  const [newsFeed, setNewsFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [divisionTab, setDivisionTab] = useState('HS'); // 'HS' | 'MS'

  // 1. FETCH INTERNAL & AUTOMATED NEWS FROM FIREBASE
  useEffect(() => {
    if (!isFirebaseActive || !db) return;
    const q = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'news'),
      orderBy('timestamp', 'desc'),
      limit(15)
    );
    const unsub = onSnapshot(q, (snap) => {
      const newsItems = [];
      snap.forEach((doc) => newsItems.push({ id: doc.id, source: 'internal', ...doc.data() }));
      setNewsFeed(newsItems);
      setLoading(false);
    });
    return () => unsub();
  }, [db, appId, isFirebaseActive]);

  // 2. MIX IN EXTERNAL WEB NEWS
  const webNews = [
    { id: 'web1', title: "Flag Football Officially Added to the 2028 LA Olympic Games", category: "GLOBAL", timestamp: Date.now() - 86400000, source: 'web', link: "https://olympics.com" },
    { id: 'web2', title: "NAIA Announces Continued Expansion of Women's Flag Football Programs", category: "COLLEGE", timestamp: Date.now() - 172800000, source: 'web', link: "https://naia.org" },
    { id: 'web3', title: "NFL Pledges Additional Funding for High School Girls Flag Programs Nationwide", category: "INDUSTRY", timestamp: Date.now() - 432000000, source: 'web', link: "https://nfl.com/play60" }
  ];

  const combinedFeed = [...newsFeed, ...webNews].sort((a, b) => b.timestamp - a.timestamp);

  // 3. GENERATE SEPARATE HIGH SCHOOL & MIDDLE SCHOOL LEADERBOARDS (EXCLUDE HIDDEN PROFILES)
  const visiblePlayers = useMemo(
    () => (players || []).filter((p) => p.isHidden !== true),
    [players]
  );

  const divisionRoster = useMemo(() => {
    return visiblePlayers
      .filter((p) => (divisionTab === 'MS' ? isMiddleSchool(p) : !isMiddleSchool(p)))
      .sort((a, b) => (Number(b.dnaScore) || 0) - (Number(a.dnaScore) || 0));
  }, [visiblePlayers, divisionTab]);

  const filteredLeaderboard = useMemo(() => {
    if (!searchTerm.trim()) return divisionRoster;
    const lower = searchTerm.toLowerCase();
    return divisionRoster.filter((p) =>
      p.name?.toLowerCase().includes(lower) ||
      p.primaryPos?.toLowerCase().includes(lower) ||
      p.state?.toLowerCase().includes(lower) ||
      String(p.gradYear || '').includes(lower)
    );
  }, [divisionRoster, searchTerm]);

  const scrollToLeaderboard = () => {
    leaderboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-white text-slate-900 pb-24 sm:pb-12 animate-in fade-in">
      {/* 1. FULL-WIDTH ACTION SLIDESHOW HERO */}
      <HeroSlideshow onScrollToLeaderboard={scrollToLeaderboard} />

      {/* 2. FEATURED ATHLETE SPOTLIGHT */}
      <FeaturedAthleteBanner players={visiblePlayers} onSelect={onSelect} />

      {/* 3. MAIN CONTENT: LEADERBOARD (LEFT) & LIVE NEWS WIRE (RIGHT) */}
      <div ref={leaderboardRef} className="max-w-[1600px] mx-auto px-3.5 sm:px-6 py-8 sm:py-16 scroll-mt-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">

          {/* LEFT COLUMN: FULL NATIONAL LEADERBOARD */}
          <div className="lg:col-span-7 min-w-0">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-200 bg-slate-50/70">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-slate-900 flex items-center gap-2 sm:gap-2.5">
                      <Trophy className="text-[#1c7ed6] shrink-0" size={24} />
                      <span>{divisionTab === 'MS' ? 'Middle School Leaderboard' : 'National Leaderboard'}</span>
                    </h2>
                    <p className="text-xs font-medium text-slate-500 mt-1">
                      <span className="font-metric font-bold text-slate-800">{divisionRoster.length}</span>{' '}
                      {divisionTab === 'MS' ? 'grade-adjusted youth prospects (Grades 6–8)' : 'high school prospects ranked by DNA Score'}
                    </p>
                  </div>

                  {/* Quick Search */}
                  <div className="relative w-full sm:w-60">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input
                      type="text"
                      placeholder="Filter name, pos, state..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-white border border-slate-200 text-slate-900 placeholder-slate-400 rounded-xl pl-9 pr-4 py-2 text-xs font-medium focus:outline-none focus:border-[#1c7ed6]"
                    />
                  </div>
                </div>

                {/* HIGH SCHOOL vs. MIDDLE SCHOOL TABS */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex sm:inline-flex w-full sm:w-auto bg-slate-200/70 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setDivisionTab('HS')}
                      className={`flex-1 sm:flex-none min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all whitespace-nowrap ${
                        divisionTab === 'HS'
                          ? 'bg-slate-900 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      High School (9–12)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDivisionTab('MS')}
                      className={`flex-1 sm:flex-none min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all whitespace-nowrap ${
                        divisionTab === 'MS'
                          ? 'bg-[#1c7ed6] text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Middle School (6–8)
                    </button>
                  </div>
                </div>

                {!authRole && (
                  <div className="mt-4 bg-blue-50/70 border border-blue-200/80 rounded-xl px-3.5 py-2">
                    <span className="text-[11px] font-semibold text-slate-700 flex items-center gap-2">
                      <Lock size={12} className="text-[#1c7ed6] shrink-0" /> Click any athlete to preview profile • Log in to unlock full clinic metrics
                    </span>
                  </div>
                )}
              </div>

              {/* Scrollable Full List */}
              <div className="divide-y divide-slate-100 max-h-[720px] overflow-y-auto">
                {filteredLeaderboard.length === 0 ? (
                  <p className="text-center text-xs font-medium text-slate-500 p-12">
                    No matching prospects found.
                  </p>
                ) : (
                  filteredLeaderboard.map((player) => {
                    const trueRank = divisionRoster.findIndex((p) => p.id === player.id);
                    const gradeNum = player.grade ? Number(player.grade) : getGradeFromGradYear(player.gradYear);
                    return (
                      <div
                        key={player.id}
                        onClick={() => onSelect(player)}
                        className="p-3.5 sm:px-6 sm:py-4 flex items-center gap-3 sm:gap-4 hover:bg-slate-50 cursor-pointer transition-colors group"
                      >
                        {/* RANK NUMBER */}
                        <div className="shrink-0 w-9 text-center">
                          <span className={`text-base font-bold font-metric ${getRankColorClass(trueRank)}`}>
                            #{trueRank + 1}
                          </span>
                        </div>

                        {/* AVATAR */}
                        <img
                          src={player.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.name}`}
                          className="w-11 h-11 rounded-full border border-slate-200 object-cover bg-slate-100 shrink-0"
                          alt={player.name}
                        />

                        {/* DETAILS */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm sm:text-base font-bold text-slate-900 truncate group-hover:text-[#1c7ed6] transition-colors">
                            {player.name}
                          </p>
                          <p className="text-xs font-medium text-slate-500 truncate mt-0.5">
                            {player.primaryPos} <span className="text-slate-300 mx-1">•</span>
                            <span className="font-metric">&apos;{String(player.gradYear || '').slice(-2) || 'N/A'}</span>
                            <span className="text-slate-300 mx-1">•</span> {player.state}
                          </p>
                        </div>

                        {/* SCORE */}
                        <div className="text-right shrink-0 flex items-center gap-3">
                          <div>
                            <div className="flex items-center justify-end gap-1">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                                {divisionTab === 'MS' ? 'MS Score' : 'DNA Score'}
                              </span>
                              {divisionTab === 'MS' && (
                                <span className="text-[9px] font-extrabold bg-blue-50 text-[#1c7ed6] border border-blue-200 px-1.5 py-0.2 rounded">
                                  Gr {gradeNum}
                                </span>
                              )}
                            </div>
                            <span className="text-lg sm:text-xl font-bold text-[#d6336c] font-metric">
                              {player.dnaScore || '0.0'}
                            </span>
                          </div>
                          <ChevronRight size={16} className="text-slate-400 group-hover:text-[#1c7ed6] transition-colors" />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: LIVE NEWS WIRE */}
          <div className="lg:col-span-5 min-w-0">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-200 bg-slate-50/70">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-slate-900 flex items-center gap-2 sm:gap-2.5">
                  <Megaphone className="text-[#1c7ed6] shrink-0" size={24} /> Live News Wire
                </h2>
                <p className="text-xs font-medium text-slate-500 mt-1">
                  Latest DNA &amp; National Flag Football Headlines
                </p>
              </div>

              <div className="p-4 space-y-3 max-h-[720px] overflow-y-auto">
                {loading ? (
                  <div className="bg-slate-50 p-12 rounded-xl border border-slate-200 text-center">
                    <div className="animate-spin w-7 h-7 border-2 border-[#1c7ed6] border-t-transparent rounded-full mx-auto mb-3" />
                    <p className="text-xs font-medium text-slate-500">Loading latest updates...</p>
                  </div>
                ) : combinedFeed.length === 0 ? (
                  <div className="bg-slate-50 p-12 rounded-xl border border-slate-200 text-center">
                    <Activity size={28} className="mx-auto text-slate-400 mb-3" />
                    <p className="text-xs font-medium text-slate-500">No news available.</p>
                  </div>
                ) : (
                  combinedFeed.map((news) => (
                    <div
                      key={news.id}
                      className="bg-slate-50/70 p-3.5 sm:p-4 rounded-xl border border-slate-200/80 hover:bg-white hover:border-slate-300 hover:shadow-xs transition-all flex gap-3 sm:gap-3.5"
                    >
                      {/* FEED ICON */}
                      <div className="shrink-0">
                        <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shadow-2xs">
                          {getNewsIcon(news)}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${getCategoryBadge(news.category)}`}>
                            {news.category}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 font-metric flex items-center gap-1">
                            <Calendar size={11} /> {new Date(news.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 leading-snug break-words">
                          {news.title}
                        </h3>

                        {safeHttpUrl(news.link) && (
                          <a
                            href={safeHttpUrl(news.link)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1c7ed6] mt-2.5 hover:underline"
                          >
                            Read Full Article <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
        <HomepageShowcase collegeCount={colleges.length} />

        <div className="mt-12">
          <AdvisoryCouncilSection variant="homepage" />
        </div>
      </div>

      {/* 4. NEWEST COLLEGE PROGRAMS, VERIFIED DATA, ROADMAP & INSTAGRAM */}
      <LandingInfoSections colleges={colleges} />
    </div>
  );
};