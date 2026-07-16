import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  PenTool,
  Heart,
  Calendar,
  Save,
  CheckCircle,
  BookMarked,
  Sparkles,
  ArrowLeft,
  Search,
  Book,
  Quote,
  Clock,
  Target,
  Users,
  Shield,
  Home,
  Star,
  TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const LS_PREFIX = 'the_living_scroll_study';

// ── Scripture reference parser ──
const BOOK_NAME_MAP = {
  'genesis': 'gen', 'exodus': 'exo', 'leviticus': 'lev', 'numbers': 'num', 'deuteronomy': 'deu',
  'joshua': 'jos', 'judges': 'jdg', 'ruth': 'rut', '1 samuel': '1sa', '2 samuel': '2sa',
  '1 kings': '1ki', '2 kings': '2ki', '1 chronicles': '1ch', '2 chronicles': '2ch',
  'ezra': 'ezr', 'nehemiah': 'neh', 'esther': 'est', 'job': 'job', 'psalms': 'psa',
  'psalm': 'psa', 'proverbs': 'pro', 'ecclesiastes': 'ecc', 'song of solomon': 'sng',
  'song of songs': 'sng', 'isaiah': 'isa', 'jeremiah': 'jer', 'lamentations': 'lam',
  'ezekiel': 'ezk', 'daniel': 'dan', 'hosea': 'hos', 'joel': 'jol', 'amos': 'amo',
  'obadiah': 'oba', 'jonah': 'jnh', 'micah': 'mic', 'nahum': 'nam', 'habakkuk': 'hab',
  'zephaniah': 'zep', 'haggai': 'hag', 'zechariah': 'zec', 'malachi': 'mal',
  'matthew': 'mat', 'mark': 'mrk', 'luke': 'luk', 'john': 'jhn', 'acts': 'act',
  'romans': 'rom', '1 corinthians': '1co', '2 corinthians': '2co', 'galatians': 'gal',
  'ephesians': 'eph', 'philippians': 'php', 'colossians': 'col', '1 thessalonians': '1th',
  '2 thessalonians': '2th', '1 timothy': '1ti', '2 timothy': '2ti', 'titus': 'tit',
  'philemon': 'phm', 'hebrews': 'heb', 'james': 'jas', '1 peter': '1pe', '2 peter': '2pe',
  '1 john': '1jn', '2 john': '2jn', '3 john': '3jn', 'jude': 'jud', 'revelation': 'rev',
};

function parseScriptureRef(ref) {
  // Handles formats like: "Psalm 139:13-18", "Genesis 1:26-28", "1 John 3:1"
  const trimmed = ref.trim();
  // Match book name and chapter:verse part
  const match = trimmed.match(/^(.+?)\s+(\d+)(?::(\d+))?/);
  if (!match) return null;
  const bookName = match[1].toLowerCase().trim();
  const chapter = parseInt(match[2], 10);
  const bookId = BOOK_NAME_MAP[bookName];
  if (!bookId) return null;
  return { book: bookId, chapter };
}

// ── localStorage helpers ──
const getProgress = () => JSON.parse(localStorage.getItem(`${LS_PREFIX}_progress`) || '{}');
const setProgress = (p) => localStorage.setItem(`${LS_PREFIX}_progress`, JSON.stringify(p));

const getSaved = () => JSON.parse(localStorage.getItem(`${LS_PREFIX}_saved`) || '[]');
const setSaved = (s) => localStorage.setItem(`${LS_PREFIX}_saved`, JSON.stringify(s));

const getCompleted = () => JSON.parse(localStorage.getItem(`${LS_PREFIX}_completed`) || '[]');
const setCompleted = (c) => localStorage.setItem(`${LS_PREFIX}_completed`, JSON.stringify(c));

const getRecent = () => JSON.parse(localStorage.getItem(`${LS_PREFIX}_recent`) || '[]');
const setRecent = (r) => localStorage.setItem(`${LS_PREFIX}_recent`, JSON.stringify(r));

const getJournal = (studyId, day) => localStorage.getItem(`${LS_PREFIX}_journal_${studyId}_${day}`) || '';
const setJournal = (studyId, day, text) => localStorage.setItem(`${LS_PREFIX}_journal_${studyId}_${day}`, text);

// ── Category icons ──
const CATEGORY_ICONS = {
  women: '🌸',
  men: '⚔️',
  couples: '💍',
  health: '🕊️',
  'emotional-wellbeing': '🌿',
  faith: '🔥',
};

const CATEGORY_COLORS = {
  women: 'from-pink-400/20 to-rose-600/10 border-pink-300/30',
  men: 'from-blue-400/20 to-indigo-600/10 border-blue-300/30',
  couples: 'from-amber-400/20 to-orange-600/10 border-amber-300/30',
  health: 'from-emerald-400/20 to-teal-600/10 border-emerald-300/30',
  'emotional-wellbeing': 'from-violet-400/20 to-purple-600/10 border-violet-300/30',
  faith: 'from-gold/20 to-gold/10 border-gold/30',
};

const Studies = ({ profile }) => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // View state
  const [view, setView] = useState('landing'); // landing | browse | topics | study
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [currentDay, setCurrentDay] = useState(1);

  // Journal
  const [journalNote, setJournalNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);

  // Persistence state
  const [progress, setProgressState] = useState(getProgress);
  const [savedStudies, setSavedStudiesState] = useState(getSaved);
  const [completedStudies, setCompletedStudiesState] = useState(getCompleted);
  const [recentStudies, setRecentStudiesState] = useState(getRecent);

  useEffect(() => {
    fetch('/data/topical_studies.json')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Load journal when study/day changes
  useEffect(() => {
    if (selectedTopic) {
      const note = getJournal(selectedTopic.id, currentDay);
      setJournalNote(note);
    }
  }, [selectedTopic, currentDay]);

  // ── Helpers ──
  const categories = data?.categories || [];
  const currentTopic = useMemo(() => {
    if (!selectedCategory || !selectedTopic) return null;
    const cat = categories.find(c => c.id === selectedCategory);
    if (!cat) return null;
    return cat.topics.find(t => t.id === selectedTopic.id) || selectedTopic;
  }, [categories, selectedCategory, selectedTopic]);

  const currentDayData = useMemo(() => {
    if (!currentTopic) return null;
    return currentTopic.days.find(d => d.day === currentDay) || currentTopic.days[0];
  }, [currentTopic, currentDay]);

  const totalDays = currentTopic?.totalDays || 1;
  const studyProgress = progress[selectedTopic?.id] || { currentDay: 1, completedDays: [] };

  // ── Actions ──
  const saveJournal = useCallback(() => {
    if (!selectedTopic) return;
    setIsSaving(true);
    setJournal(selectedTopic.id, currentDay, journalNote);
    setTimeout(() => { setIsSaving(false); setShowSavedToast(true); setTimeout(() => setShowSavedToast(false), 3000); }, 500);
  }, [selectedTopic, currentDay, journalNote]);

  const updateProgress = useCallback((studyId, day) => {
    const p = getProgress();
    const prev = p[studyId] || { currentDay: 1, completedDays: [] };
    const updated = {
      currentDay: day,
      completedDays: prev.completedDays.includes(day) ? prev.completedDays : [...prev.completedDays, day],
    };
    p[studyId] = updated;
    setProgress(p);
    setProgressState(p);
  }, []);

  const markDayComplete = useCallback(() => {
    if (!selectedTopic) return;
    updateProgress(selectedTopic.id, currentDay);
    // Check if all days complete
    const p = getProgress();
    const prog = p[selectedTopic.id] || { completedDays: [] };
    const allDone = currentTopic.days.every(d => prog.completedDays.includes(d.day));
    if (allDone && !completedStudies.includes(selectedTopic.id)) {
      const c = getCompleted();
      const updated = [...c, selectedTopic.id];
      setCompleted(updated);
      setCompletedStudiesState(updated);
    }
  }, [selectedTopic, currentDay, currentTopic, completedStudies, updateProgress]);

  const toggleSave = useCallback((studyId) => {
    const s = getSaved();
    if (s.includes(studyId)) {
      const updated = s.filter(id => id !== studyId);
      setSaved(updated);
      setSavedStudiesState(updated);
    } else {
      const updated = [...s, studyId];
      setSaved(updated);
      setSavedStudiesState(updated);
    }
  }, []);

  const trackRecent = useCallback((catId, topic) => {
    const r = getRecent();
    const filtered = r.filter(e => e.topicId !== topic.id);
    const updated = [{ categoryId: catId, topicId: topic.id, topicName: topic.name, timestamp: Date.now() }, ...filtered].slice(0, 10);
    setRecent(updated);
    setRecentStudiesState(updated);
  }, []);

  const startStudy = useCallback((catId, topic) => {
    setSelectedCategory(catId);
    setSelectedTopic(topic);
    const p = getProgress();
    const day = p[topic.id]?.currentDay || 1;
    setCurrentDay(day);
    trackRecent(catId, topic);
    setView('study');
  }, [trackRecent]);

  const selectCategory = useCallback((catId) => {
    setSelectedCategory(catId);
    setView('topics');
  }, []);

  // Find the most recent study to continue
  const continueStudy = useMemo(() => {
    if (recentStudies.length === 0) return null;
    const mostRecent = recentStudies[0];
    const cat = categories.find(c => c.id === mostRecent.categoryId);
    if (!cat) return null;
    const topic = cat.topics.find(t => t.id === mostRecent.topicId);
    if (!topic) return null;
    const prog = progress[mostRecent.topicId];
    return { categoryId: cat.id, topic, progress: prog || { currentDay: 1, completedDays: [] } };
  }, [recentStudies, categories, progress]);

  // Completed studies with details
  const completedStudyDetails = useMemo(() => {
    return completedStudies.map(id => {
      for (const cat of categories) {
        const topic = cat.topics.find(t => t.id === id);
        if (topic) return { categoryId: cat.id, ...topic };
      }
      return null;
    }).filter(Boolean);
  }, [completedStudies, categories]);

  // Saved studies with details
  const savedStudyDetails = useMemo(() => {
    return savedStudies.map(id => {
      for (const cat of categories) {
        const topic = cat.topics.find(t => t.id === id);
        if (topic) return { categoryId: cat.id, ...topic };
      }
      return null;
    }).filter(Boolean);
  }, [savedStudies, categories]);

  if (loading) return (
    <div className="min-h-screen bg-parchment dark:bg-deep-navy flex items-center justify-center">
      <div className="text-gold animate-pulse font-serif text-2xl italic">Preparing your studies...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-parchment dark:bg-deep-navy text-charcoal dark:text-soft-white font-sans transition-colors duration-300">
      {/* ── Header ── */}
      <header className="px-6 py-6 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between sticky top-0 bg-parchment/90 dark:bg-deep-navy/90 backdrop-blur-md z-30">
        <button
          onClick={() => {
            if (view === 'study') { setView('topics'); }
            else if (view === 'topics') { setView('browse'); }
            else if (view === 'browse') { setView('landing'); }
            else { window.history.back(); }
          }}
          className="flex items-center gap-2 text-taupe hover:text-gold transition-colors font-bold uppercase tracking-widest text-xs"
        >
          <ChevronLeft size={18} />
          {view === 'study' ? 'Browse Topics' : view === 'topics' ? 'Categories' : 'Back'}
        </button>
        <div className="flex flex-col items-center">
          <h1 className="font-serif text-xl md:text-2xl font-bold tracking-tight">
            {view === 'study' ? currentTopic?.name : 'Topical Studies'}
          </h1>
          <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-bold">
            {view === 'study' ? `Day ${currentDay} of ${totalDays}` : 'Dig Deeper into God\'s Word'}
          </span>
        </div>
        <div className="w-20" />
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-12 space-y-8 pb-32">
        {/* ════════════════════════════════════════════ */}
        {/* LANDING VIEW */}
        {/* ════════════════════════════════════════════ */}
        {view === 'landing' && (
          <div className="space-y-8">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {continueStudy && (
                <button onClick={() => startStudy(continueStudy.categoryId, continueStudy.topic)}
                  className="md:col-span-2 flex items-center gap-4 p-5 rounded-2xl bg-gold/10 border-2 border-gold/30 hover:bg-gold/20 transition-all text-left group shadow-lg shadow-gold/5"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gold flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                    <TrendingUp size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[9px] uppercase tracking-widest font-bold text-gold">Continue Your Study</p>
                    <h3 className="font-serif text-lg font-bold truncate">{continueStudy.topic.name}</h3>
                    <p className="text-xs opacity-60">
                      Day {continueStudy.progress.currentDay} of {continueStudy.topic.totalDays}
                      {continueStudy.progress.completedDays.length > 0 && ` · ${continueStudy.progress.completedDays.length} days complete`}
                    </p>
                  </div>
                  <ChevronRight size={20} className="opacity-40 group-hover:opacity-80 transition-opacity" />
                </button>
              )}

              <ActionCard icon={BookOpen} label="Browse by Topic" desc="Explore all study categories" onClick={() => setView('browse')} />

              {savedStudies.length > 0 && (
                <ActionCard icon={BookMarked} label={`Saved Studies (${savedStudies.length})`} desc="Your bookmarked studies" onClick={() => {
                  setSelectedCategory(null);
                  setView('browse');
                }} />
              )}
            </div>

            {/* Statistics Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard icon={Book} label="Categories" value={categories.length} />
              <StatCard icon={Target} label="Topics" value={categories.reduce((s, c) => s + c.topics.length, 0)} />
              <StatCard icon={Star} label="Completed" value={completedStudies.length} />
              <StatCard icon={TrendingUp} label="In Progress" value={Object.keys(progress).length - completedStudies.length} />
            </div>

            {/* Category Quick Grid */}
            <div>
              <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1 mb-3">Jump to a Topic</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {categories.map(cat => (
                  <button key={cat.id} onClick={() => { setSelectedCategory(cat.id); setView('topics'); }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-black/20 border border-taupe/10 hover:border-gold/30 hover:bg-gold/[0.02] transition-all text-left"
                  >
                    <span className="text-xl">{CATEGORY_ICONS[cat.id] || '📖'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-bold truncate">{cat.name}</p>
                      <p className="text-[8px] opacity-40">{cat.topics.length} topics</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Recently Viewed */}
            {recentStudies.length > 0 && (
              <div>
                <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1 mb-3">Recently Viewed</p>
                <div className="space-y-2">
                  {recentStudies.slice(0, 5).map((r, i) => {
                    const cat = categories.find(c => c.id === r.categoryId);
                    if (!cat) return null;
                    const topic = cat.topics.find(t => t.id === r.topicId);
                    if (!topic) return null;
                    return (
                      <button key={`${r.topicId}-${i}`} onClick={() => startStudy(r.categoryId, topic)}
                        className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/40 dark:bg-black/10 border border-taupe/10 hover:border-gold/30 transition-all text-left"
                      >
                        <span className="text-lg">{CATEGORY_ICONS[r.categoryId] || '📖'}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-bold truncate">{topic.name}</p>
                          <p className="text-[8px] opacity-40">{cat.name}</p>
                        </div>
                        <ChevronRight size={14} className="opacity-30" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Completed Studies */}
            {completedStudyDetails.length > 0 && (
              <div>
                <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1 mb-3">Completed Studies</p>
                <div className="flex flex-wrap gap-2">
                  {completedStudyDetails.map(t => (
                    <button key={t.id} onClick={() => {
                      const cat = categories.find(c => c.id === t.categoryId);
                      if (cat) startStudy(t.categoryId, cat.topics.find(tp => tp.id === t.id) || t);
                    }}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200/30 text-emerald-700 dark:text-emerald-400 text-[9px] font-bold"
                    >
                      <CheckCircle size={12} /> {t.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════ */}
        {/* BROWSE VIEW — Category Cards */}
        {/* ════════════════════════════════════════════ */}
        {view === 'browse' && (
          <div className="space-y-6">
            <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1">Choose a Category</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map(cat => {
                const catProgress = cat.topics.filter(t => progress[t.id]?.currentDay > 0).length;
                const catComplete = cat.topics.filter(t => completedStudies.includes(t.id)).length;
                return (
                  <button key={cat.id} onClick={() => selectCategory(cat.id)}
                    className="flex items-start gap-4 p-5 rounded-2xl bg-gradient-to-br bg-white/60 dark:bg-black/20 border border-taupe/10 hover:border-gold/30 hover:bg-gold/[0.02] transition-all text-left group shadow-sm"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                      {CATEGORY_ICONS[cat.id] || '📖'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif text-lg font-bold">{cat.name}</h3>
                      <p className="text-[10px] opacity-60 mt-0.5 leading-relaxed">{cat.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-[9px] opacity-40">
                        <span>{cat.topics.length} topics</span>
                        {catComplete > 0 && <span className="text-emerald-500">· {catComplete} completed</span>}
                        {catProgress > 0 && <span className="text-gold">· {catProgress} in progress</span>}
                      </div>
                    </div>
                    <ChevronRight size={18} className="opacity-30 group-hover:opacity-60 transition-opacity mt-2" />
                  </button>
                );
              })}
            </div>

            {/* Saved Studies Section */}
            {savedStudyDetails.length > 0 && (
              <div className="pt-4">
                <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1 mb-3 flex items-center gap-2">
                  <BookMarked size={12} /> Saved Studies ({savedStudyDetails.length})
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {savedStudyDetails.map(t => (
                    <button key={t.id} onClick={() => {
                      const cat = categories.find(c => c.id === t.categoryId);
                      if (cat) startStudy(t.categoryId, cat.topics.find(tp => tp.id === t.id) || t);
                    }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/40 dark:bg-black/10 border border-taupe/10 hover:border-gold/30 transition-all text-left"
                    >
                      <span className="text-lg">{CATEGORY_ICONS[t.categoryId] || '📖'}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold truncate">{t.name}</p>
                        <p className="text-[8px] opacity-40">{categories.find(c => c.id === t.categoryId)?.name}</p>
                      </div>
                      <ChevronRight size={14} className="opacity-30" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════════ */}
        {/* TOPICS VIEW — Topic list within a category */}
        {/* ════════════════════════════════════════════ */}
        {view === 'topics' && selectedCategory && (
          <div className="space-y-6">
            {(() => {
              const cat = categories.find(c => c.id === selectedCategory);
              if (!cat) return null;
              return (
                <>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{CATEGORY_ICONS[cat.id] || '📖'}</span>
                    <div>
                      <h2 className="font-serif text-2xl font-bold">{cat.name}</h2>
                      <p className="text-[10px] opacity-60">{cat.description}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {cat.topics.map(topic => {
                      const prog = progress[topic.id];
                      const isCompleted = completedStudies.includes(topic.id);
                      const isSaved = savedStudies.includes(topic.id);
                      const topicProgress = prog ? `${prog.completedDays.length}/${topic.totalDays}` : `${topic.type === 'multi-day' ? `0/${topic.totalDays} days` : 'Not started'}`;
                      return (
                        <button key={topic.id} onClick={() => startStudy(cat.id, topic)}
                          className="w-full flex items-center gap-4 p-4 rounded-2xl bg-white/60 dark:bg-black/20 border border-taupe/10 hover:border-gold/30 hover:bg-gold/[0.02] transition-all text-left group"
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            isCompleted ? 'bg-emerald-100 dark:bg-emerald-900/20' : 'bg-gold/10'
                          }`}>
                            {isCompleted ? <CheckCircle size={20} className="text-emerald-500" /> : <BookOpen size={20} className="text-gold" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="font-serif text-base font-bold">{topic.name}</h3>
                              {isSaved && <BookMarked size={12} className="text-gold flex-shrink-0" />}
                            </div>
                            <p className="text-[9px] opacity-50 mt-0.5">{topic.description}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className={`text-[8px] font-bold uppercase tracking-wider ${
                                isCompleted ? 'text-emerald-500' : prog ? 'text-gold' : 'opacity-30'
                              }`}>
                                {isCompleted ? 'Complete' : prog ? `${topicProgress} complete` : topicProgress}
                              </span>
                              {topic.type === 'multi-day' && (
                                <span className="text-[8px] opacity-30 font-mono">{topic.totalDays}-Day Series</span>
                              )}
                            </div>
                          </div>
                          <ChevronRight size={16} className="opacity-30 group-hover:opacity-60 transition-opacity" />
                        </button>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* ════════════════════════════════════════════ */}
        {/* STUDY VIEW */}
        {/* ════════════════════════════════════════════ */}
        {view === 'study' && currentTopic && currentDayData && (
          <div className="space-y-8">
            {/* Day Navigation Dots */}
            {totalDays > 1 && (
              <div className="flex justify-center items-center gap-3">
                <button onClick={() => { setCurrentDay(d => Math.max(1, d - 1)); markDayComplete(); }}
                  disabled={currentDay === 1}
                  className="p-2 rounded-full bg-white/60 dark:bg-black/30 border border-taupe/20 disabled:opacity-30 hover:text-gold transition-colors"
                ><ChevronLeft size={18} /></button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalDays }, (_, i) => {
                    const dayNum = i + 1;
                    const isComplete = studyProgress.completedDays.includes(dayNum);
                    return (
                      <button key={dayNum} onClick={() => { markDayComplete(); setCurrentDay(dayNum); }}
                        className={`w-9 h-9 rounded-full text-xs font-bold transition-all ${
                          currentDay === dayNum
                            ? 'bg-gold text-white shadow-lg shadow-gold/30 scale-110'
                            : isComplete
                            ? 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-300/30'
                            : 'bg-white/60 dark:bg-black/30 border border-taupe/20 hover:border-gold/50'
                        }`}
                      >
                        {isComplete && currentDay !== dayNum ? <CheckCircle size={14} className="mx-auto" /> : dayNum}
                      </button>
                    );
                  })}
                </div>
                <button onClick={() => { setCurrentDay(d => Math.min(totalDays, d + 1)); markDayComplete(); }}
                  disabled={currentDay === totalDays}
                  className="p-2 rounded-full bg-white/60 dark:bg-black/30 border border-taupe/20 disabled:opacity-30 hover:text-gold transition-colors"
                ><ChevronRight size={18} /></button>
              </div>
            )}

            {/* Title and Save */}
            <div className="text-center space-y-2">
              <h2 className="font-serif text-3xl md:text-4xl font-bold leading-tight">
                {currentDayData.title}
              </h2>
              {totalDays > 1 && (
                <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-gold">Day {currentDay} of {totalDays}</p>
              )}
              <button onClick={() => toggleSave(currentTopic.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all ${
                  savedStudies.includes(currentTopic.id)
                    ? 'bg-gold/20 text-gold border border-gold/30'
                    : 'bg-taupe/10 text-taupe border border-taupe/10 hover:border-gold/30'
                }`}
              >
                <BookMarked size={12} />
                {savedStudies.includes(currentTopic.id) ? 'Saved' : 'Save Study'}
              </button>
            </div>

            {/* Day Progress Bar */}
            {totalDays > 1 && (
              <div className="w-full h-1.5 rounded-full bg-taupe/10 overflow-hidden">
                <div className="h-full rounded-full bg-gold transition-all duration-500"
                  style={{ width: `${(studyProgress.completedDays.length / totalDays) * 100}%` }} />
              </div>
            )}

            {/* Key Verse Card */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-gold/50 to-gold/20 rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-1000" />
              <div className="relative bg-white dark:bg-midnight p-8 md:p-12 rounded-[2rem] border-2 border-gold/30 shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl -mr-16 -mt-16" />
                <div className="relative z-10 flex flex-col items-center text-center space-y-6">
                  <Quote className="text-gold" size={28} />
                  <span className="text-[10px] uppercase tracking-[0.3em] text-gold font-bold">Key Scripture</span>
                  <blockquote className="font-scripture text-xl md:text-2xl leading-relaxed text-midnight dark:text-parchment italic">
                    <button onClick={() => {
                      const parsed = parseScriptureRef(currentDayData.keyScripture.primaryRef);
                      if (parsed) navigate(`/reader?book=${parsed.book}&chapter=${parsed.chapter}&v1=kjv`);
                    }} className="hover:opacity-80 transition-opacity cursor-pointer text-left w-full">
                      "{currentDayData.keyScripture.primaryText}"
                    </button>
                  </blockquote>
                  <cite className="font-serif text-gold font-bold tracking-widest uppercase text-sm not-italic">
                    <button onClick={() => {
                      const parsed = parseScriptureRef(currentDayData.keyScripture.primaryRef);
                      if (parsed) navigate(`/reader?book=${parsed.book}&chapter=${parsed.chapter}`);
                    }} className="hover:underline hover:text-gold-bright transition-all cursor-pointer inline">
                      — {currentDayData.keyScripture.primaryRef}
                    </button>
                  </cite>
                  <div className="flex flex-wrap gap-2 justify-center pt-2 border-t border-gold/10">
                    {currentDayData.keyScripture.passages.map((ref, i) => {
                      const parsed = parseScriptureRef(ref);
                      return (
                        <button key={i} onClick={() => {
                          if (parsed) navigate(`/reader?book=${parsed.book}&chapter=${parsed.chapter}`);
                        }}
                          className="px-2 py-1 bg-gold/10 text-gold text-[8px] font-bold rounded-lg border border-gold/20 hover:bg-gold/20 hover:border-gold/40 transition-all cursor-pointer"
                          title={`Read ${ref}`}
                        >{ref}</button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Study Content Sections ── */}

            {/* Introduction */}
            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-gold">
                <BookOpen size={20} /> Introduction
              </h3>
              <p className="text-base md:text-lg leading-relaxed opacity-80 font-scripture">
                {currentDayData.introduction}
              </p>
            </section>

            {/* Biblical Context */}
            <section className="p-6 md:p-8 rounded-2xl bg-white/50 dark:bg-black/20 border border-taupe/10 space-y-4">
              <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-amber-600 dark:text-amber-400">
                <Book size={18} /> Biblical Context
              </h3>
              <p className="text-sm leading-relaxed opacity-80">
                {currentDayData.biblicalContext}
              </p>
            </section>

            {/* Guided Teaching */}
            <section className="space-y-4">
              <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-gold">
                <Sparkles size={20} /> Guided Teaching
              </h3>
              {currentDayData.guidedTeaching.split('\n\n').map((para, idx) => (
                <p key={idx} className={`text-base leading-relaxed ${para.startsWith('**') ? 'font-bold opacity-90 mt-4' : 'opacity-80'}`}>
                  {para.replace(/\*\*/g, '')}
                </p>
              ))}
            </section>

            {/* Reflection Questions */}
            <section className="p-6 md:p-8 rounded-2xl bg-gold/5 dark:bg-gold/[0.03] border border-gold/20 space-y-4">
              <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-gold">
                <Heart size={18} /> Reflection Questions
              </h3>
              <ul className="space-y-4">
                {currentDayData.reflectionQuestions.map((q, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span className="mt-1 w-5 h-5 rounded-full bg-gold/20 flex items-center justify-center text-[10px] font-bold text-gold flex-shrink-0">{idx + 1}</span>
                    <p className="text-sm leading-relaxed opacity-80 italic">{q}</p>
                  </li>
                ))}
              </ul>
            </section>

            {/* Practical Application */}
            <section className="p-6 md:p-8 rounded-2xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200/30 space-y-4">
              <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-emerald-600 dark:text-emerald-400">
                <Target size={18} /> Practical Application
              </h3>
              <p className="text-sm leading-relaxed opacity-80">
                {currentDayData.practicalApplication}
              </p>
            </section>

            {/* Prayer */}
            <section className="p-6 md:p-8 rounded-2xl bg-white/60 dark:bg-black/20 border-2 border-gold/10 space-y-4 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 opacity-5"><Heart size={120} /></div>
              <h3 className="relative z-10 flex items-center gap-2 font-serif text-lg font-bold text-gold">
                <PenTool size={16} /> Prayer
              </h3>
              <div className="relative z-10 italic font-scripture text-lg leading-relaxed opacity-80 border-l-2 border-gold/40 pl-6">
                "{currentDayData.prayer}"
              </div>
            </section>

            {/* Closing Scripture */}
            {currentDayData.closingScripture && (() => {
              const parts = currentDayData.closingScripture.split(' — ');
              const verseText = parts[0];
              const verseRef = parts.slice(1).join(' — ');
              const parsed = verseRef ? parseScriptureRef(verseRef) : null;
              return (
                <div className="text-center py-4">
                  <p className="text-sm italic opacity-60">
                    {verseText}
                    {verseRef && (
                      <> — <button onClick={() => {
                        if (parsed) navigate(`/reader?book=${parsed.book}&chapter=${parsed.chapter}`);
                      }} className="hover:text-gold hover:underline transition-all font-bold cursor-pointer inline">{verseRef}</button></>
                    )}
                  </p>
                </div>
              );
            })()}

            {/* Mark Day Complete Button */}
            <div className="flex justify-center">
              <button
                onClick={markDayComplete}
                disabled={studyProgress.completedDays.includes(currentDay)}
                className={`flex items-center gap-2 px-8 py-3 rounded-full font-bold uppercase tracking-widest text-xs transition-all ${
                  studyProgress.completedDays.includes(currentDay)
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-20'
                    : 'bg-gold text-white hover:bg-gold-bright hover:scale-105 active:scale-95 shadow-lg shadow-gold/20'
                }`}
              >
                <CheckCircle size={16} />
                {studyProgress.completedDays.includes(currentDay) ? 'Day Completed' : 'Mark Day as Complete'}
              </button>
            </div>

            {/* ══════════════════════════════════ */}
            {/* Reflection Journal */}
            {/* ══════════════════════════════════ */}
            <section className="space-y-4 pt-4 border-t-2 border-gold/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-taupe">
                  <PenTool size={22} />
                  <h3 className="font-serif text-xl font-bold uppercase tracking-widest">Reflection Journal</h3>
                </div>
                <button
                  onClick={saveJournal}
                  disabled={isSaving}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full font-bold uppercase tracking-widest text-xs transition-all ${
                    isSaving
                      ? 'bg-taupe/20 text-taupe cursor-not-allowed'
                      : 'bg-gold text-white hover:bg-gold-bright hover:scale-105 active:scale-95 shadow-lg shadow-gold/20'
                  }`}
                >
                  {isSaving ? 'Saving...' : <><Save size={14} /> Save</>}
                </button>
              </div>

              <div className="relative">
                <textarea
                  value={journalNote}
                  onChange={(e) => setJournalNote(e.target.value)}
                  placeholder="What is God speaking to you through this study? Write your reflections here..."
                  className="w-full min-h-[250px] p-8 rounded-3xl bg-white dark:bg-midnight border border-taupe/30 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all font-scripture text-base resize-none shadow-inner dark:text-parchment"
                  style={{ backgroundImage: 'linear-gradient(rgba(212, 175, 55, 0.05) 1px, transparent 1px)', backgroundSize: '100% 2rem' }}
                />
                {showSavedToast && (
                  <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
                    <CheckCircle size={14} /> Reflections Saved
                  </div>
                )}
              </div>
            </section>

            {/* Navigation Footer */}
            <div className="flex justify-between items-center pt-4">
              <button
                onClick={() => { setCurrentDay(d => Math.max(1, d - 1)); markDayComplete(); }}
                disabled={currentDay === 1}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 dark:bg-black/30 border border-taupe/20 disabled:opacity-30 hover:text-gold transition-colors text-sm font-bold"
              >
                <ChevronLeft size={18} /> Previous Day
              </button>
              <span className="text-[10px] uppercase tracking-widest opacity-40 font-bold">
                Day {currentDay} of {totalDays}
              </span>
              <button
                onClick={() => { setCurrentDay(d => Math.min(totalDays, d + 1)); markDayComplete(); }}
                disabled={currentDay === totalDays}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 dark:bg-black/30 border border-taupe/20 disabled:opacity-30 hover:text-gold transition-colors text-sm font-bold"
              >
                Next Day <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

// ── Sub-components ──

const ActionCard = ({ icon: Icon, label, desc, onClick }) => (
  <button onClick={onClick}
    className="flex items-center gap-4 p-5 rounded-2xl bg-white/60 dark:bg-black/20 border border-taupe/10 hover:border-gold/30 hover:bg-gold/[0.02] transition-all text-left group"
  >
    <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center group-hover:scale-110 transition-transform">
      <Icon size={24} className="text-gold" />
    </div>
    <div className="flex-1 min-w-0">
      <h3 className="font-serif text-base font-bold">{label}</h3>
      <p className="text-[10px] opacity-50">{desc}</p>
    </div>
    <ChevronRight size={18} className="opacity-30 group-hover:opacity-60 transition-opacity" />
  </button>
);

const StatCard = ({ icon: Icon, label, value }) => (
  <div className="p-4 rounded-xl bg-white/50 dark:bg-black/20 border border-taupe/10 text-center">
    <Icon size={18} className="mx-auto text-gold mb-1" />
    <p className="font-serif text-2xl font-bold">{value}</p>
    <p className="text-[8px] uppercase tracking-wider opacity-40 font-bold">{label}</p>
  </div>
);

export default Studies;