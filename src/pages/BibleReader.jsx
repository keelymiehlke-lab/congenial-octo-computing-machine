import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  Settings, 
  BookOpen, 
  StickyNote, 
  Search,
  X,
  Moon,
  Sun,
  Book as BookIcon,
  Info,
  Sparkles,
  Compass,
  MessageCircle,
  PenTool,
  Trash2,
  Calendar,
  GraduationCap,
  Film
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Paywall from '../components/Paywall';

import { cn } from '../utils';
import CompanionDock from '../components/CompanionDock';
import CompanionPanel from '../components/CompanionPanel';
import { getCompanionComponent } from '../components/companionRegistry';

const CommunityCompanion = () => (
  <div className="p-8 text-center space-y-4 opacity-50">
    <MessageCircle size={40} className="mx-auto text-gold" />
    <h3 className="font-serif text-xl font-bold italic text-gold">Ancient Voices</h3>
    <p className="text-sm italic leading-relaxed">"What the saints of old have whispered through the ages..."</p>
    <div className="pt-8 space-y-4">
      {[1,2].map(i => (
        <div key={i} className="p-4 bg-white/30 dark:bg-black/10 rounded-xl border border-taupe/10 text-left">
          <p className="text-xs italic mb-2">"For God so loved the world..."</p>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gold">— St. Augustine</p>
        </div>
      ))}
    </div>
  </div>
);

const COLORS = [
  { name: 'Yellow', bg: 'bg-yellow-200/60 dark:bg-yellow-900/40', border: 'border-yellow-400', class: 'yellow' },
  { name: 'Green', bg: 'bg-green-200/60 dark:bg-green-900/40', border: 'border-green-400', class: 'green' },
  { name: 'Blue', bg: 'bg-blue-200/60 dark:bg-blue-900/40', border: 'border-blue-400', class: 'blue' },
  { name: 'Pink', bg: 'bg-pink-200/60 dark:bg-pink-900/40', border: 'border-pink-400', class: 'pink' },
  { name: 'Purple', bg: 'bg-purple-200/60 dark:bg-purple-900/40', border: 'border-purple-400', class: 'purple' },
  { name: 'Orange', bg: 'bg-orange-200/60 dark:bg-orange-900/40', border: 'border-orange-400', class: 'orange' },
  { name: 'Red', bg: 'bg-red-200/60 dark:bg-red-900/40', border: 'border-red-400', class: 'red' },
  { name: 'Cyan', bg: 'bg-cyan-200/60 dark:bg-cyan-900/40', border: 'border-cyan-400', class: 'cyan' },
];

const VersionSelector = ({ versions, currentVersion, onChange, side, profile }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 });
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  const philosophies = ['Formal', 'Dynamic', 'Paraphrase'];
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPos({ top: rect.bottom + 8, left: rect.left });
    }
    setIsOpen(!isOpen);
  };

  const currentV = currentVersion ? (versions.find(v => v.id === currentVersion) || versions[0]) : null;

  return (
    <div className="relative" ref={containerRef}>
      <button 
        ref={buttonRef}
        onClick={toggleDropdown}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gold/10 transition-colors text-sm font-bold text-gold group"
      >
        <BookOpen size={16} className="opacity-60 group-hover:opacity-100" />
        <span>{currentV ? currentV.abbreviation : (side === 'left' ? 'Select Version' : 'Add Parallel')}</span>
        <ChevronRight size={14} className={cn("transition-transform", isOpen ? "rotate-90" : "")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="w-64 bg-white dark:bg-midnight border border-taupe/20 dark:border-soft-white/10 rounded-2xl shadow-2xl overflow-hidden"
            style={{ position: 'fixed', top: dropdownPos.top, left: dropdownPos.left, zIndex: 9999 }}
          >
            <div className="p-2 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {philosophies.map(phi => {
                const filtered = versions.filter(v => v.philosophy === phi);
                if (filtered.length === 0) return null;
                return (
                  <div key={phi}>
                    <div className="px-3 py-1 text-[9px] uppercase tracking-widest font-black opacity-30 border-b border-taupe/5 mb-1">{phi}</div>
                    <div className="space-y-1">
                      {filtered.map(v => (
                        <button
                          key={v.id}
                          onClick={() => { onChange(v.id, side); setIsOpen(false); }}
                          className={cn(
                            "w-full text-left px-3 py-2 rounded-xl text-xs transition-all flex items-center justify-between group",
                            currentVersion === v.id ? "bg-gold text-white font-bold" : "hover:bg-gold/5"
                          )}
                        >
                          <div className="flex flex-col">
                            <span>{v.name}</span>
                            <span className={cn("text-[9px] font-normal opacity-60", currentVersion === v.id ? "text-white/80" : "")}>{v.abbreviation}</span>
                          </div>
                          {v.tier === 'premium' && !profile?.isPremium && <Sparkles size={12} className={cn(currentVersion === v.id ? "text-white" : "text-gold")} />}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
              {side === 'right' && (
                <button
                  onClick={() => { onChange(null, side); setIsOpen(false); }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 font-bold transition-all"
                >
                  Remove Parallel View
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const BibleReader = ({ profile, toggleTheme, isDarkMode }) => {
  const [canon, setCanon] = useState(null);
  const [bibleData, setBibleData] = useState(null);
  const [versions, setVersions] = useState([]);
  const [currentBook, setCurrentBook] = useState('jhn'); 
  const [currentChapter, setCurrentChapter] = useState(1);
  const [leftVersion, setLeftVersion] = useState('kjv');
  const [rightVersion, setRightVersion] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); 
  const [selectedVerses, setSelectedVerses] = useState([]); 
  const [annotations, setAnnotations] = useState({}); 
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [editingNote, setEditingNote] = useState({ verseNumbers: [], content: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [fetchedChapters, setFetchedChapters] = useState({}); 
  const [isFetching, setIsFetching] = useState(false);
  const [activeCompanion, setActiveCompanion] = useState(null);

  const deuterocanonBooks = useMemo(() => {
    if (!canon) return [];
    return canon.testament?.deuterocanon?.books || [];
  }, [canon]);

  const historicalBooks = useMemo(() => {
    if (!canon) return [];
    return canon.testament?.historical_texts?.books || [];
  }, [canon]);

  const navigationBooks = useMemo(() => {
    if (!canon) return [];
    return [
      ...canon.testament.old_testament.books,
      ...deuterocanonBooks,
      ...canon.testament.new_testament.books,
      ...historicalBooks
    ];
  }, [canon, deuterocanonBooks, historicalBooks]);

  const allBooks = navigationBooks;

  const isDeuterocanon = useMemo(() => {
    return deuterocanonBooks.some(b => b.id === currentBook);
  }, [deuterocanonBooks, currentBook]);

  const hasRealText = useMemo(() => {
    if (!isDeuterocanon) return true; // non-deuterocanon books always have real text
    const verses = bibleData?.[leftVersion]?.[currentBook]?.[currentChapter] || [];
    if (verses.length > 1) return true;
    if (verses.length === 1) {
      const bookInfo = deuterocanonBooks.find(b => b.id === currentBook);
      // If the single verse is just the book summary, it's a placeholder — not real text
      if (bookInfo?.summary && verses[0].text === bookInfo.summary) return false;
      // If it's not the summary, it could be a very short chapter (e.g. Psalm 151), treat as real
      return true;
    }
    return false; // no verses loaded yet
  }, [isDeuterocanon, bibleData, leftVersion, currentBook, currentChapter, deuterocanonBooks]);

  const getReadinessLevel = (bookId) => {
    if (deuterocanonBooks.some(b => b.id === bookId)) return 2;
    return 4;
  };

      const ReadinessBadge = ({ level }) => {
        const color = level === 4 ? 'text-emerald-500 bg-emerald-500/10' : level === 2 ? 'text-amber-500 bg-amber-500/10' : 'text-slate-400 bg-slate-400/10';
        const label = level === 4 ? 'Text' : level === 2 ? 'Summary' : 'Soon';
        const tooltip = level === 4 ? 'Full text available' : level === 2 ? 'Scholarly summary' : 'Coming soon';
        
        return (
          <div className="group/readiness relative flex items-center">
            <span className={cn("text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded", color)}>
              {label}
            </span>
            <div className="absolute left-full ml-2 px-2 py-1 bg-charcoal dark:bg-soft-white dark:text-charcoal text-white text-[9px] font-bold rounded opacity-0 group-hover/readiness:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none shadow-xl border border-white/10">
              {tooltip}
            </div>
          </div>
        );
      };

  const SectionHeader = ({ label, sublabel }) => (
    <div className="pt-6 pb-2 px-2">
      <div className="flex items-center gap-2">
        <span className="h-px flex-1 bg-taupe/20 dark:bg-soft-white/10" />
        <span className="text-[9px] uppercase tracking-[0.2em] font-black text-gold/60">{label}</span>
        <span className="h-px flex-1 bg-taupe/20 dark:bg-soft-white/10" />
      </div>
      {sublabel && <p className="text-[8px] text-center text-charcoal/30 dark:text-soft-white/30 mt-1 italic">{sublabel}</p>}
    </div>
  );

  const location = useLocation();
  const navigate = useNavigate();
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const book = params.get('book');
    const chapter = params.get('chapter');
    const v1 = params.get('v1');
    const v2 = params.get('v2');
    
    if (book) setCurrentBook(book.toLowerCase());
    if (chapter) setCurrentChapter(parseInt(chapter, 10));
    if (v1) setLeftVersion(v1.toLowerCase());
    if (v2) setRightVersion(v2.toLowerCase() === 'none' ? null : v2.toLowerCase());
  }, [location.search]);

  useEffect(() => {
    if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
  }, [currentBook, currentChapter]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [canonRes, versionsRes, mockDataRes] = await Promise.all([
          fetch('/data/bible_canon.json').then(r => r.json()),
          fetch('/data/bible_versions.json').then(r => r.json()),
          fetch('/data/mock_bible_text.json').then(r => r.json())
        ]);
        setCanon(canonRes);
        setVersions(versionsRes.versions);
        setBibleData(mockDataRes);
        
        // Initial state from URL
        const params = new URLSearchParams(window.location.hash.split('?')[1]);
        const v1 = params.get('v1');
        const v2 = params.get('v2');
        const bookParam = params.get('book');
        const chapterParam = params.get('chapter');
        if (v1) setLeftVersion(v1);
        if (v2) setRightVersion(v2 === 'none' ? null : v2);
        if (bookParam) setCurrentBook(bookParam);
        if (chapterParam) setCurrentChapter(parseInt(chapterParam, 10));

        setLoading(false);
      } catch (err) {
        console.error("Failed to load Bible data", err);
      }
    };
    fetchData();
    const saved = localStorage.getItem('canon_context_annotations');
    if (saved) setAnnotations(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (!canon || !versions.length) return;
    const fetchChapterIfNeeded = async (versionId) => {
      if (!versionId) return;
      const cacheKey = `${versionId}-${currentBook}-${currentChapter}`;
      if (fetchedChapters[cacheKey]) return;
      let apiTranslationId = versionId;
      const version = versions.find(v => v.id === versionId);
      if (version?.tier === 'premium' && !profile?.isPremium) {
        const mapping = { 'esv': 'kjv', 'niv': 'web', 'nlt': 'web', 'nasb': 'asv', 'nrsv': 'web', 'msg': 'web', 'tlb': 'web' };
        apiTranslationId = mapping[versionId] || 'web';
      }
      try {
        setIsFetching(true);
        // Use apiBookId for books that need a different name in the API
        const isDeuterocanon = deuterocanonBooks.some(b => b.id === currentBook);
        const isHistorical = historicalBooks.some(b => b.id === currentBook);
        const bookInfo = isDeuterocanon ? deuterocanonBooks.find(b => b.id === currentBook)
                       : isHistorical ? historicalBooks.find(b => b.id === currentBook)
                       : null;
        const apiBookId = bookInfo?.apiBookId || currentBook;
        // Some books only work with specific translations (e.g. 3 Maccabees → WEB)
        const effectiveTranslation = bookInfo?.apiTranslation || apiTranslationId;

        // Books with no API support — try static data first
        if (bookInfo?.apiBookId === null) {
          try {
            const staticRes = await fetch(`/data/apocrypha/${currentBook}.json`);
            if (staticRes.ok) {
              const staticData = await staticRes.json();
              const chapterVerses = staticData.chapters[`${currentChapter}`];
              if (chapterVerses) {
                const formattedVerses = chapterVerses.map((v, i) => ({ verse: i + 1, text: v }));
                setBibleData(prev => ({ ...prev, [versionId]: { ...(prev?.[versionId] || {}), [currentBook]: { ...(prev?.[versionId]?.[currentBook] || {}), [`${currentChapter}`]: formattedVerses } } }));
                setFetchedChapters(prev => ({ ...prev, [cacheKey]: true }));
                setIsFetching(false);
                return;
              }
            }
          } catch (e) { /* fall through to API */ }
        }

        const response = await fetch(`https://bible-api.com/${apiBookId}+${currentChapter}?translation=${effectiveTranslation}`);
        const data = await response.json();
        if (data.verses) {
          const formattedVerses = data.verses.map(v => ({ verse: v.verse, text: v.text.trim().replace(/\n/g, ' ') }));
          setBibleData(prev => ({ ...prev, [versionId]: { ...(prev?.[versionId] || {}), [currentBook]: { ...(prev?.[versionId]?.[currentBook] || {}), [`${currentChapter}`]: formattedVerses } } }));
          setFetchedChapters(prev => ({ ...prev, [cacheKey]: true }));
        } else {
          // API returned no verses — show placeholder for Deuterocanon and Historical books
          const isDeuterocanon = deuterocanonBooks.some(b => b.id === currentBook);
          const isHistorical = historicalBooks.some(b => b.id === currentBook);
          if (isDeuterocanon || isHistorical) {
            const allExtraBooks = [...deuterocanonBooks, ...historicalBooks];
            const bookInfo = allExtraBooks.find(b => b.id === currentBook);
            const placeholderVerses = [{ verse: 1, text: bookInfo?.summary || 'The text of this book is being prepared for the Living Scroll.' }];
            setBibleData(prev => ({ ...prev, [versionId]: { ...(prev?.[versionId] || {}), [currentBook]: { ...(prev?.[versionId]?.[currentBook] || {}), [`${currentChapter}`]: placeholderVerses } } }));
          }
          setFetchedChapters(prev => ({ ...prev, [cacheKey]: true }));
        }
      } catch (err) {
        console.error(`Failed to fetch chapter ${cacheKey}`, err);
        // Show summary for Historical books even on API failure
        const isHistorical = historicalBooks.some(b => b.id === currentBook);
        if (isHistorical) {
          const bookInfo = historicalBooks.find(b => b.id === currentBook);
          const placeholderVerses = [{ verse: 1, text: bookInfo?.summary || 'The text of this book is being prepared for the Living Scroll.' }];
          setBibleData(prev => ({ ...prev, [versionId]: { ...(prev?.[versionId] || {}), [currentBook]: { ...(prev?.[versionId]?.[currentBook] || {}), [`${currentChapter}`]: placeholderVerses } } }));
          setFetchedChapters(prev => ({ ...prev, [cacheKey]: true }));
        }
      } finally {
        setIsFetching(false);
      }
    };
    fetchChapterIfNeeded(leftVersion);
    if (rightVersion && rightVersion !== leftVersion) fetchChapterIfNeeded(rightVersion);
  }, [currentBook, currentChapter, leftVersion, rightVersion, canon, versions, fetchedChapters, profile]);

  const saveAnnotations = (newAnnotations) => {
    setAnnotations(newAnnotations);
    localStorage.setItem('canon_context_annotations', JSON.stringify(newAnnotations));
  };

  const handleVerseClick = (verseNumber) => {
    setSelectedVerses(prev => prev.includes(verseNumber) ? prev.filter(n => n !== verseNumber) : [...prev, verseNumber]);
  };

  const applyHighlight = (color) => {
    const newAnnotations = { ...annotations };
    selectedVerses.forEach(num => {
      const id = `${currentBook}-${currentChapter}-${num}`;
      newAnnotations[id] = { ...newAnnotations[id], color };
    });
    saveAnnotations(newAnnotations);
    setSelectedVerses([]);
  };

  const openNoteModal = () => {
    if (selectedVerses.length === 0) return;
    const firstId = `${currentBook}-${currentChapter}-${selectedVerses[0]}`;
    setEditingNote({ verseNumbers: [...selectedVerses], content: annotations[firstId]?.note || '' });
    setIsNoteModalOpen(true);
  };

  const saveNote = () => {
    const newAnnotations = { ...annotations };
    editingNote.verseNumbers.forEach(num => {
      const id = `${currentBook}-${currentChapter}-${num}`;
      newAnnotations[id] = { ...newAnnotations[id], note: editingNote.content };
    });
    saveAnnotations(newAnnotations);
    setIsNoteModalOpen(false);
    setSelectedVerses([]);
  };

  const removeAnnotations = () => {
    const newAnnotations = { ...annotations };
    selectedVerses.forEach(num => {
      const id = `${currentBook}-${currentChapter}-${num}`;
      delete newAnnotations[id];
    });
    saveAnnotations(newAnnotations);
    setSelectedVerses([]);
  };

  const handleVersionChange = (val, side) => {
    const version = versions.find(v => v.id === val);
    if (version?.tier === 'premium' && !profile?.isPremium) {
      setShowPaywall(true);
      return;
    }
    
    // In-place swap — update state directly, no page navigation
    if (side === 'left') {
      setLeftVersion(val);
    } else {
      setRightVersion(val || null);
    }
    
    // Sync URL quietly without triggering React Router navigation
    const params = new URLSearchParams(location.search);
    if (side === 'left') {
      params.set('v1', val);
      if (rightVersion) params.set('v2', rightVersion);
    } else {
      params.set('v1', leftVersion);
      params.set('v2', val || 'none');
    }
    window.history.replaceState(null, '', `#/reader?${params.toString()}`);
  };

  const goToNextChapter = () => {
    const currentBookIndex = navigationBooks.findIndex(b => b.id === currentBook);
    const book = navigationBooks[currentBookIndex];
    const params = new URLSearchParams(location.search);
    params.set('v1', leftVersion);
    if (rightVersion) params.set('v2', rightVersion);

    if (currentChapter < book.chapters) {
      params.set('book', currentBook);
      params.set('chapter', currentChapter + 1);
    } else if (currentBookIndex < navigationBooks.length - 1) {
      const nextBook = navigationBooks[currentBookIndex + 1];
      params.set('book', nextBook.id);
      params.set('chapter', 1);
    } else {
      return;
    }
    navigate(`/reader?${params.toString()}`);
  };

  const goToPrevChapter = () => {
    const currentBookIndex = navigationBooks.findIndex(b => b.id === currentBook);
    const params = new URLSearchParams(location.search);
    params.set('v1', leftVersion);
    if (rightVersion) params.set('v2', rightVersion);

    if (currentChapter > 1) {
      params.set('book', currentBook);
      params.set('chapter', currentChapter - 1);
    } else if (currentBookIndex > 0) {
      const prevBook = navigationBooks[currentBookIndex - 1];
      params.set('book', prevBook.id);
      params.set('chapter', prevBook.chapters);
    } else {
      return;
    }
    navigate(`/reader?${params.toString()}`);
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-parchment dark:bg-midnight bible-texture">
      <div className="flex flex-col items-center gap-4">
        <BookIcon className="w-12 h-12 text-gold animate-pulse" />
        <p className="font-serif italic opacity-50 text-gold">Opening the Scrolls...</p>
      </div>
    </div>
  );

  const filteredNavBooks = allBooks.filter(b => b.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const currentBookData = allBooks.find(b => b.id === currentBook);

  const getChapterVerses = (versionId) => bibleData?.[versionId]?.[currentBook]?.[currentChapter] || [];
  const leftVerses = getChapterVerses(leftVersion);
  const rightVerses = rightVersion ? getChapterVerses(rightVersion) : [];
  const maxVerseCount = Math.max(leftVerses.length, rightVerses.length);
  const verseIndices = Array.from({ length: maxVerseCount }, (_, i) => i + 1);

  const renderActiveCompanion = () => {
    const Component = getCompanionComponent(activeCompanion);
    if (!Component) return null;
    return (
      <React.Suspense fallback={<div className="p-8 text-center"><div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" /></div>}>
        <Component profile={profile} currentBook={currentBook} currentChapter={currentChapter} />
      </React.Suspense>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden bg-parchment dark:bg-midnight bible-texture">
      {/* Sidebar Navigation */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} className="w-72 border-r border-taupe/20 dark:border-soft-white/10 flex flex-col z-40 bg-parchment dark:bg-midnight bible-texture shadow-2xl">
            <div className="p-4 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between bg-gold/5">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2"><BookIcon size={20} className="text-gold" /> Library</h2>
              <button onClick={() => setIsSidebarOpen(false)} className="p-1 hover:bg-gold/10 rounded-full transition-colors"><ChevronLeft size={20} /></button>
            </div>
            <div className="p-4 bg-parchment/50 dark:bg-midnight/50">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-soft-white/40" size={16} />
                <input type="text" placeholder="Search books..." className="w-full pl-10 pr-4 py-2 rounded-full bg-white dark:bg-black/20 border border-taupe/20 focus:outline-none focus:border-gold text-sm transition-all shadow-inner" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
            </div>
            <nav className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {filteredNavBooks.map((book) => {
                const originalIndex = allBooks.findIndex(b => b.id === book.id);
                const isFirstOT = originalIndex === 0;
                const isFirstDeuterocanon = originalIndex === (canon?.testament?.old_testament?.books?.length || 0);
                const isFirstNT = originalIndex === ((canon?.testament?.old_testament?.books?.length || 0) + (canon?.testament?.deuterocanon?.books?.length || 0));
                const isFirstHistorical = originalIndex === ((canon?.testament?.old_testament?.books?.length || 0) + (canon?.testament?.deuterocanon?.books?.length || 0) + (canon?.testament?.new_testament?.books?.length || 0));
                const readinessLevel = getReadinessLevel(book.id);

                return (
                  <div key={book.id}>
                    {isFirstOT && searchQuery === '' && <SectionHeader label="Old Testament" sublabel="Law, History, Poetry & Prophets" />}
                    {isFirstDeuterocanon && searchQuery === '' && <SectionHeader label="Deuterocanon" sublabel="Catholic & Orthodox traditions" />}
                    {isFirstNT && searchQuery === '' && <SectionHeader label="New Testament" sublabel="The Gospels & Epistles" />}
                    {isFirstHistorical && searchQuery === '' && <SectionHeader label="Historical" sublabel="Pseudepigrapha, Early Church & Qumran" />}
                    
                    <button onClick={() => { setCurrentBook(book.id); if (currentBook !== book.id) setCurrentChapter(1); }} className={cn("w-full text-left px-4 py-2.5 rounded-lg transition-all flex items-center justify-between group", currentBook === book.id ? "bg-gold text-white font-bold shadow-md" : "hover:bg-gold/10 hover:translate-x-1")}>
                      <div className="flex items-center gap-2">
                        <span className="font-serif">{book.title}</span>
                        <ReadinessBadge level={readinessLevel} />
                        </div>
                      <span className={cn("text-[9px] uppercase tracking-tighter opacity-60 font-sans flex items-center gap-1", currentBook === book.id && "opacity-100")}>
                        {book.tradition ? (
                          <>
                            {book.tradition?.includes('catholic') && 'Catholic'}
                            {book.tradition?.includes('orthodox') && book.tradition?.includes('catholic') && ' + '}
                            {book.tradition?.includes('orthodox') && !book.tradition?.includes('catholic') && 'Orthodox'}
                          </>
                        ) : book.division}
                      </span>
                    </button>
                    {currentBook === book.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="grid grid-cols-5 gap-1.5 p-3 bg-gold/5 dark:bg-soft-white/5 rounded-b-lg border-x border-b border-gold/20">
                        {Array.from({ length: book.chapters }, (_, i) => (
                          <button key={i+1} onClick={() => setCurrentChapter(i+1)} className={cn("aspect-square flex items-center justify-center text-xs rounded-md transition-all font-bold", currentChapter === i+1 ? "bg-gold text-white shadow-sm scale-110" : "hover:bg-gold/20 bg-white/50 dark:bg-black/20")}>{i+1}</button>
                        ))}
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="flex-1 flex overflow-hidden relative">
        <main className="flex-1 flex flex-col relative overflow-hidden">
          <header className="h-16 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between px-4 bg-parchment/80 dark:bg-midnight/80 backdrop-blur-md z-10">
            <div className="flex items-center gap-4">
              {!isSidebarOpen && <button onClick={() => setIsSidebarOpen(true)} className="p-2 hover:bg-taupe/10 rounded-full transition-colors"><Menu size={20} /></button>}
              <div className="flex items-center gap-3">
                <span className="hidden md:block text-[9px] uppercase tracking-[0.25em] font-black text-gold/60">The Living Scroll</span>
                <span className="hidden md:block w-px h-4 bg-taupe/20" />
                <h1 className="font-serif text-lg md:text-xl font-bold">{currentBookData?.title} {currentChapter}</h1>
                {currentBookData?.tradition && (
                  <span className="text-[8px] uppercase tracking-[0.15em] px-2 py-0.5 rounded-full border border-gold/20 text-gold/60 font-medium">
                    {currentBookData.tradition?.includes('catholic') && currentBookData.tradition?.includes('orthodox') ? 'Catholic + Orthodox' : 
                     currentBookData.tradition?.includes('catholic') ? 'Catholic' : 'Orthodox'}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/cinema')} className="p-2 hover:bg-taupe/10 rounded-full transition-colors" title="Living Scroll Cinema"><Film size={20} /></button>
              <button onClick={() => navigate('/studies')} className="p-2 hover:bg-taupe/10 rounded-full transition-colors" title="Topical Studies"><GraduationCap size={20} /></button>
              <button onClick={() => navigate('/devotional')} className="p-2 hover:bg-taupe/10 rounded-full transition-colors" title="Daily Devotional"><Calendar size={20} /></button>
              <button onClick={toggleTheme} className="p-2 hover:bg-taupe/10 rounded-full transition-colors">{isDarkMode ? <Sun size={20} /> : <Moon size={20} />}</button>
              <button className="p-2 hover:bg-taupe/10 rounded-full transition-colors"><Settings size={20} /></button>
            </div>
          </header>

          <div className="px-6 py-3 border-b border-taupe/10 dark:border-soft-white/5 flex items-center gap-6 overflow-x-auto no-scrollbar bg-white/30 dark:bg-black/10">
            <div className="flex items-center gap-3 whitespace-nowrap">
              <span className="text-[10px] uppercase tracking-widest opacity-40 font-black">Scroll:</span>
              <VersionSelector versions={versions} currentVersion={leftVersion} onChange={handleVersionChange} side="left" profile={profile} />
            </div>
            
            <div className="flex items-center gap-3 whitespace-nowrap border-l border-taupe/20 pl-6">
              <span className="text-[10px] uppercase tracking-widest opacity-40 font-black">Parallel:</span>
              <VersionSelector versions={versions} currentVersion={rightVersion} onChange={handleVersionChange} side="right" profile={profile} />
            </div>
          </div>

          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-6 md:p-12 scripture-container bg-parchment dark:bg-midnight bible-texture relative">
            <div className="max-w-4xl mx-auto space-y-2">
              {isFetching && (
                <div className="absolute top-4 right-4 z-40">
                   <div className="flex items-center gap-2 px-3 py-1.5 bg-gold text-white rounded-full text-[10px] font-bold shadow-lg">
                     <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Unrolling scrolls...
                   </div>
                </div>
              )}
              {/* Deuterocanon book introduction & Placeholder Banner */}
              {isDeuterocanon && !hasRealText && (
                <div className="mb-8 space-y-4">
                  <div className="bg-gold/10 border border-gold/20 rounded-2xl p-4 flex items-start gap-4 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center shrink-0">
                      <Sparkles className="text-gold animate-pulse" size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gold uppercase tracking-widest mb-1">Scholarly Introduction — Full text coming soon</h4>
                      <p className="text-xs opacity-70 leading-relaxed">
                        This book is currently listed with a scholarly introduction while the full text is being prepared for The Living Scroll. 
                        Explore the historical context below while we work on the scrolls.
                      </p>
                    </div>
                  </div>

                  <div className="p-6 md:p-8 bg-gold/[0.03] border border-gold/10 rounded-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                      <BookOpen size={120} className="-rotate-12" />
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[8px] uppercase tracking-[0.2em] font-black text-gold/60 px-2 py-0.5 rounded-full border border-gold/20">
                        {currentBookData?.tradition?.includes('catholic') && currentBookData?.tradition?.includes('orthodox') ? 'Catholic + Orthodox' : 
                         currentBookData?.tradition?.includes('catholic') ? 'Catholic' : 'Orthodox'}
                      </span>
                      <span className="text-[8px] uppercase tracking-[0.2em] text-charcoal/30 dark:text-soft-white/30">{currentBookData?.division}</span>
                    </div>
                    <h2 className="font-serif text-2xl font-bold mb-2">{currentBookData?.title}</h2>
                    <p className="text-sm opacity-70 leading-relaxed font-serif italic">{currentBookData?.summary}</p>
                    <div className="mt-4 pt-4 border-t border-gold/10 flex items-center gap-4 text-[10px] text-charcoal/50 dark:text-soft-white/50">
                      <span>Author: {currentBookData?.traditional_author}</span>
                      <span>Date: {currentBookData?.approximate_date}</span>
                    </div>
                  </div>
                </div>
              )}
              {verseIndices.map(idx => {
                const leftVerse = leftVerses.find(v => v.verse === idx);
                const rightVerse = rightVerses.find(v => v.verse === idx);
                const isSelected = selectedVerses.includes(idx);
                const annotation = annotations[`${currentBook}-${currentChapter}-${idx}`];
                if (!leftVerse && !rightVerse && idx > 0) return null;
                return (
                  <div key={idx} className={cn("grid gap-4 md:gap-8 group transition-all rounded-xl p-2 md:p-4", rightVersion ? "grid-cols-2" : "grid-cols-1", isSelected ? "bg-gold/5 ring-1 ring-gold/20" : "hover:bg-gold/[0.02]")} onClick={() => handleVerseClick(idx)}>
                    <VerseDisplay idx={idx} text={leftVerse?.text || "..."} isSelected={isSelected} annotation={annotation} isRight={false} isParallel={!!rightVersion} />
                    {rightVersion && <VerseDisplay idx={idx} text={rightVerse?.text || "..."} isSelected={isSelected} annotation={annotation} isRight={true} isParallel={true} />}
                  </div>
                );
              })}
              <div className="pt-20 pb-32 flex flex-col items-center gap-8">
                <div className="h-px w-24 bg-gold/30" />
                <div className="flex items-center gap-4">
                  <button onClick={goToPrevChapter} className="group flex flex-col items-end gap-1 p-4 rounded-2xl hover:bg-gold/5 transition-all text-right">
                    <span className="text-[10px] uppercase tracking-widest opacity-40 font-bold group-hover:text-gold transition-colors">Previous</span>
                    <div className="flex items-center gap-2 text-lg font-serif font-bold"><ChevronLeft size={20} className="text-gold" /> {currentChapter > 1 ? `Chapter ${currentChapter - 1}` : 'Previous Book'}</div>
                  </button>
                  <div className="w-px h-12 bg-taupe/10" />
                  <button onClick={goToNextChapter} className="group flex flex-col items-start gap-1 p-4 rounded-2xl hover:bg-gold/5 transition-all text-left">
                    <span className="text-[10px] uppercase tracking-widest opacity-40 font-bold group-hover:text-gold transition-colors">Next</span>
                    <div className="flex items-center gap-2 text-lg font-serif font-bold">{currentChapter < (currentBookData?.chapters || 0) ? `Chapter ${currentChapter + 1}` : 'Next Book'} <ChevronRight size={20} className="text-gold" /></div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {selectedVerses.length > 0 && (
              <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white dark:bg-deep-navy border border-taupe/20 dark:border-soft-white/10 shadow-2xl rounded-2xl p-3 flex items-center gap-4 z-30">
                <div className="flex items-center gap-2 border-r border-taupe/10 pr-4">
                  {COLORS.map(color => (
                    <button key={color.name} onClick={(e) => { e.stopPropagation(); applyHighlight(color.class); }} className={cn("w-7 h-7 rounded-full border-2 transition-transform hover:scale-125 hover:rotate-12", color.bg, color.border)} title={color.name} />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={(e) => { e.stopPropagation(); openNoteModal(); }} className="flex items-center gap-2 px-3 py-2 hover:bg-gold/10 rounded-xl text-sm font-bold transition-colors group">
                    <StickyNote size={18} className="text-gold group-hover:scale-110 transition-transform" /> <span className="hidden sm:inline">Note</span>
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); removeAnnotations(); }} className="flex items-center gap-2 px-3 py-2 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl text-sm font-bold text-red-500 transition-colors">
                    <Trash2 size={18} /> <span className="hidden sm:inline">Clear</span>
                  </button>
                  <button onClick={() => setSelectedVerses([])} className="p-2 hover:bg-taupe/10 rounded-xl transition-colors"><X size={18} /></button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <CompanionDock activeCompanion={activeCompanion} onSelect={setActiveCompanion} />

        <AnimatePresence>
          {activeCompanion && (
            <CompanionPanel activeCompanion={activeCompanion} onClose={() => setActiveCompanion(null)}>
              {renderActiveCompanion()}
            </CompanionPanel>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {isNoteModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9, y: 20, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, y: 20, opacity: 0 }} className="bg-parchment dark:bg-midnight bible-texture border border-taupe/20 dark:border-soft-white/10 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden">
              <div className="p-6 border-b border-taupe/10 flex items-center justify-between bg-gold/5">
                <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-2xl bg-gold/20 flex items-center justify-center"><StickyNote className="text-gold" size={20} /></div><h3 className="font-serif font-bold text-xl">Reflections</h3></div>
                <button onClick={() => setIsNoteModalOpen(false)} className="p-2 hover:bg-taupe/10 rounded-full"><X size={20} /></button>
              </div>
              <div className="p-6 space-y-4">
                <textarea autoFocus className="w-full h-48 bg-white/80 dark:bg-black/40 border-2 border-taupe/10 rounded-2xl p-6 focus:outline-none focus:border-gold/50 resize-none font-serif text-lg shadow-inner" placeholder="Your thoughts..." value={editingNote.content} onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value })} />
              </div>
              <div className="p-6 bg-gold/[0.02] flex justify-end gap-3 border-t border-taupe/10">
                <button onClick={() => setIsNoteModalOpen(false)} className="px-6 py-2.5 text-sm font-bold opacity-50 hover:opacity-100 transition-opacity">Discard</button>
                <button onClick={saveNote} className="px-8 py-2.5 bg-gold text-white rounded-full text-sm font-bold shadow-lg hover:shadow-gold/20 hover:bg-gold/90 transition-all active:scale-95">Save</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {showPaywall && <Paywall onUnlock={() => { const updatedProfile = { ...profile, isPremium: true }; localStorage.setItem('canon_context_profile', JSON.stringify(updatedProfile)); window.location.reload(); }} onClose={() => setShowPaywall(false)} />}
    </div>
  );
};

const VerseDisplay = ({ idx, text, isSelected, annotation, isRight, isParallel }) => {
  const highlightClass = annotation?.color ? { yellow: 'bg-yellow-200/60 dark:bg-yellow-900/40 border-l-4 border-yellow-400', green: 'bg-green-200/60 dark:bg-green-900/40 border-l-4 border-green-400', blue: 'bg-blue-200/60 dark:bg-blue-900/40 border-l-4 border-blue-400', pink: 'bg-pink-200/60 dark:bg-pink-900/40 border-l-4 border-pink-400', purple: 'bg-purple-200/60 dark:bg-purple-900/40 border-l-4 border-purple-400', orange: 'bg-orange-200/60 dark:bg-orange-900/40 border-l-4 border-orange-400', red: 'bg-red-200/60 dark:bg-red-900/40 border-l-4 border-red-400', cyan: 'bg-cyan-200/60 dark:bg-cyan-900/40 border-l-4 border-cyan-400', }[annotation.color] : '';
  return (
    <div className={cn("relative cursor-pointer transition-all", highlightClass, isSelected && "opacity-100")}>
      <div className="flex gap-4">
        {(!isParallel || !isRight) && <span className={cn("text-[10px] font-black mt-2 opacity-20 select-none w-4 text-right", isSelected && "opacity-100 text-gold")}>{idx}</span>}
        <div className="flex-1">
          <p className={cn("font-scripture leading-[1.8] text-lg md:text-xl text-charcoal dark:text-soft-white transition-opacity", !isSelected && "group-hover:opacity-100", text === "..." && "opacity-20 italic text-sm")}>{text}</p>
          {annotation?.note && !isRight && (
            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 bg-gold/5 dark:bg-soft-white/5 rounded-2xl border-l-4 border-gold shadow-sm">
              <div className="flex items-center gap-2 mb-2"><StickyNote size={12} className="text-gold" /><span className="text-[10px] font-black uppercase tracking-widest text-gold">Scholar's Note</span></div>
              <p className="text-sm font-serif italic leading-relaxed opacity-80">"{annotation.note}"</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BibleReader;
