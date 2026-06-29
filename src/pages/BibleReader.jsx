import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight, 
  Menu, 
  Settings, 
  BookOpen, 
  Highlighter, 
  StickyNote, 
  Search,
  Lock,
  Columns,
  Maximize2,
  X,
  Palette,
  Save,
  Trash2,
  Moon,
  Sun,
  Book as BookIcon,
  Info,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Paywall from '../components/Paywall';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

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

const BibleReader = ({ profile, toggleTheme, isDarkMode }) => {
  const [canon, setCanon] = useState(null);
  const [bibleData, setBibleData] = useState(null);
  const [versions, setVersions] = useState([]);
  const [currentBook, setCurrentBook] = useState('gen');
  const [currentChapter, setCurrentChapter] = useState(1);
  const [leftVersion, setLeftVersion] = useState('kjv');
  const [rightVersion, setRightVersion] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedVerses, setSelectedVerses] = useState([]); // Array of verse numbers
  const [annotations, setAnnotations] = useState({}); // { 'gen-1-1': { color: 'yellow', note: '...' } }
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [editingNote, setEditingNote] = useState({ verseNumbers: [], content: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [fetchedChapters, setFetchedChapters] = useState({}); // { 'kjv-gen-1': true }
  const [isFetching, setIsFetching] = useState(false);

  const location = useLocation();
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const book = params.get('book');
    const chapter = params.get('chapter');
    
    if (book) {
      setCurrentBook(book.toLowerCase());
    }
    if (chapter) {
      setCurrentChapter(parseInt(chapter, 10));
    }
  }, [location.search]);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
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
        setLoading(false);
      } catch (err) {
        console.error("Failed to load Bible data", err);
      }
    };
    fetchData();

    const saved = localStorage.getItem('canon_context_annotations');
    if (saved) {
      setAnnotations(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (!canon || !versions.length) return;

    const fetchChapterIfNeeded = async (versionId) => {
      if (!versionId) return;

      const cacheKey = `${versionId}-${currentBook}-${currentChapter}`;
      if (fetchedChapters[cacheKey]) return;

      // Map premium to public domain for API (Evaluation Simulation)
      let apiTranslationId = versionId;
      const version = versions.find(v => v.id === versionId);
      
      if (version?.tier === 'premium') {
        const mapping = {
          'esv': 'kjv',
          'niv': 'web',
          'nlt': 'web',
          'nasb': 'asv',
          'nrsv': 'web'
        };
        apiTranslationId = mapping[versionId] || 'web';
      }

      try {
        setIsFetching(true);
        const response = await fetch(`https://bible-api.com/${currentBook}+${currentChapter}?translation=${apiTranslationId}`);
        const data = await response.json();

        if (data.verses) {
          const formattedVerses = data.verses.map(v => ({
            verse: v.verse,
            text: v.text.trim().replace(/\n/g, ' ')
          }));

          setBibleData(prev => ({
            ...prev,
            [versionId]: {
              ...(prev?.[versionId] || {}),
              [currentBook]: {
                ...(prev?.[versionId]?.[currentBook] || {}),
                [`${currentChapter}`]: formattedVerses
              }
            }
          }));

          setFetchedChapters(prev => ({ ...prev, [cacheKey]: true }));
        }
      } catch (err) {
        console.error(`Failed to fetch chapter ${cacheKey}`, err);
      } finally {
        setIsFetching(false);
      }
    };

    fetchChapterIfNeeded(leftVersion);
    if (rightVersion && rightVersion !== leftVersion) fetchChapterIfNeeded(rightVersion);

  }, [currentBook, currentChapter, leftVersion, rightVersion, canon, versions, fetchedChapters]);

  const saveAnnotations = (newAnnotations) => {
    setAnnotations(newAnnotations);
    localStorage.setItem('canon_context_annotations', JSON.stringify(newAnnotations));
  };

  const handleVerseClick = (verseNumber) => {
    setSelectedVerses(prev => 
      prev.includes(verseNumber) 
        ? prev.filter(n => n !== verseNumber) 
        : [...prev, verseNumber]
    );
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
    setEditingNote({
      verseNumbers: [...selectedVerses],
      content: annotations[firstId]?.note || ''
    });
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
    if (version?.tier === 'premium' && !profile.isPremium) {
      setShowPaywall(true);
      return;
    }
    if (side === 'left') setLeftVersion(val);
    else setRightVersion(val);
  };

  const goToNextChapter = () => {
    const currentBookIndex = allBooks.findIndex(b => b.id === currentBook);
    const book = allBooks[currentBookIndex];
    
    if (currentChapter < book.chapters) {
      setCurrentChapter(prev => prev + 1);
    } else if (currentBookIndex < allBooks.length - 1) {
      const nextBook = allBooks[currentBookIndex + 1];
      setCurrentBook(nextBook.id);
      setCurrentChapter(1);
    }
    
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  const goToPrevChapter = () => {
    const currentBookIndex = allBooks.findIndex(b => b.id === currentBook);
    
    if (currentChapter > 1) {
      setCurrentChapter(prev => prev - 1);
    } else if (currentBookIndex > 0) {
      const prevBook = allBooks[currentBookIndex - 1];
      setCurrentBook(prevBook.id);
      setCurrentChapter(prevBook.chapters);
    }
    
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  const isPremiumVersion = (versionId) => {
    return versions.find(v => v.id === versionId)?.tier === 'premium';
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-parchment dark:bg-midnight bible-texture">
        <div className="flex flex-col items-center gap-4">
          <BookIcon className="w-12 h-12 text-gold animate-pulse" />
          <p className="font-serif italic opacity-50 text-gold">Opening the Scrolls...</p>
        </div>
      </div>
    );
  }

  const allBooks = [
    ...canon.testament.old_testament.books,
    ...canon.testament.new_testament.books
  ];

  const filteredBooks = allBooks.filter(b => 
    b.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentBookData = allBooks.find(b => b.id === currentBook);
  
  const getChapterVerses = (versionId) => {
    return bibleData?.[versionId]?.[currentBook]?.[currentChapter] || [];
  };

  const leftVerses = getChapterVerses(leftVersion);
  const rightVerses = rightVersion ? getChapterVerses(rightVersion) : [];

  // Determine the max verse count between the two versions for current chapter
  const maxVerseCount = Math.max(leftVerses.length, rightVerses.length);
  const verseIndices = Array.from({ length: maxVerseCount }, (_, i) => i + 1);

  return (
    <div className="flex h-screen overflow-hidden bg-parchment dark:bg-midnight bible-texture">
      {/* Sidebar Navigation */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            className="w-72 border-r border-taupe/20 dark:border-soft-white/10 flex flex-col z-20 bg-parchment dark:bg-midnight bible-texture shadow-2xl"
          >
            <div className="p-4 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between bg-gold/5">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2">
                <BookIcon size={20} className="text-gold" />
                Library
              </h2>
              <button onClick={() => setIsSidebarOpen(false)} className="p-1 hover:bg-gold/10 rounded-full transition-colors">
                <ChevronLeft size={20} />
              </button>
            </div>
            
            <div className="p-4 bg-parchment/50 dark:bg-midnight/50">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal/40 dark:text-soft-white/40" size={16} />
                <input 
                  type="text" 
                  placeholder="Search books..."
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white dark:bg-black/20 border border-taupe/20 focus:outline-none focus:border-gold text-sm transition-all shadow-inner"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {filteredBooks.map(book => (
                <div key={book.id}>
                  <button 
                    onClick={() => {
                      setCurrentBook(book.id);
                      if (currentBook !== book.id) setCurrentChapter(1);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-2.5 rounded-lg transition-all flex items-center justify-between group",
                      currentBook === book.id 
                        ? "bg-gold text-white font-bold shadow-md" 
                        : "hover:bg-gold/10 hover:translate-x-1"
                    )}
                  >
                    <span className="font-serif">{book.title}</span>
                    <span className={cn(
                      "text-[10px] uppercase tracking-tighter opacity-60 font-sans",
                      currentBook === book.id && "opacity-100"
                    )}>{book.division}</span>
                  </button>
                  {currentBook === book.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="grid grid-cols-5 gap-1.5 p-3 bg-gold/5 dark:bg-soft-white/5 rounded-b-lg border-x border-b border-gold/20"
                    >
                      {Array.from({ length: book.chapters }, (_, i) => (
                        <button 
                          key={i+1}
                          onClick={() => setCurrentChapter(i+1)}
                          className={cn(
                            "aspect-square flex items-center justify-center text-xs rounded-md transition-all font-bold",
                            currentChapter === i+1 
                              ? "bg-gold text-white shadow-sm scale-110" 
                              : "hover:bg-gold/20 bg-white/50 dark:bg-black/20"
                          )}
                        >
                          {i+1}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>
              ))}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Reader Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between px-4 bg-parchment/80 dark:bg-midnight/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 hover:bg-taupe/10 rounded-full transition-colors">
                <Menu size={20} />
              </button>
            )}
            <div>
              <h1 className="font-serif text-lg md:text-xl font-bold flex items-center gap-2">
                {currentBookData?.title} {currentChapter}
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-40 font-bold hidden md:block">
                {currentBookData?.division}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex bg-taupe/10 dark:bg-soft-white/10 rounded-full p-1 border border-taupe/10">
              <button 
                onClick={() => setRightVersion(null)}
                className={cn(
                  "px-4 py-1 rounded-full text-xs font-bold transition-all uppercase tracking-widest", 
                  !rightVersion ? "bg-white dark:bg-deep-navy shadow-md text-gold" : "opacity-40"
                )}
              >
                Single
              </button>
              <button 
                onClick={() => setRightVersion(rightVersion || 'web')}
                className={cn(
                  "px-4 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-2 uppercase tracking-widest", 
                  rightVersion ? "bg-white dark:bg-deep-navy shadow-md text-gold" : "opacity-40"
                )}
              >
                <Columns size={12} /> Parallel
              </button>
            </div>
            
            <div className="w-px h-6 bg-taupe/20 mx-2" />
            
            <button onClick={toggleTheme} className="p-2 hover:bg-taupe/10 rounded-full transition-colors">
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="p-2 hover:bg-taupe/10 rounded-full transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </header>

        {/* Translation Selector Bar */}
        <div className="px-6 py-3 border-b border-taupe/10 dark:border-soft-white/5 flex items-center gap-6 overflow-x-auto no-scrollbar bg-white/30 dark:bg-black/10">
          <div className="flex items-center gap-3 whitespace-nowrap">
            <span className="text-[10px] uppercase tracking-widest opacity-40 font-black">Scroll:</span>
            <div className="flex items-center gap-1 group relative">
              <select 
                value={leftVersion} 
                onChange={(e) => handleVersionChange(e.target.value, 'left')}
                className="bg-transparent border-none text-sm font-bold focus:ring-0 cursor-pointer text-gold pr-6"
              >
                {versions.map(t => (
                  <option key={t.id} value={t.id} className="dark:bg-midnight">
                    {t.abbreviation} {t.tier === 'premium' && !profile.isPremium ? '🔒' : ''}
                  </option>
                ))}
              </select>
              <Info size={12} className="opacity-30 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {rightVersion && (
            <>
              <div className="w-px h-6 bg-taupe/20 dark:bg-soft-white/10" />
              <div className="flex items-center gap-3 whitespace-nowrap">
                <span className="text-[10px] uppercase tracking-widest opacity-40 font-black">Sync:</span>
                <div className="flex items-center gap-1 group">
                  <select 
                    value={rightVersion} 
                    onChange={(e) => handleVersionChange(e.target.value, 'right')}
                    className="bg-transparent border-none text-sm font-bold focus:ring-0 cursor-pointer text-gold pr-6"
                  >
                    <option value="" className="dark:bg-midnight">— None —</option>
                    {versions.map(t => (
                      <option key={t.id} value={t.id} className="dark:bg-midnight">
                        {t.abbreviation} {t.tier === 'premium' && !profile.isPremium ? '🔒' : ''}
                      </option>
                    ))}
                  </select>
                  {rightVersion && (
                    <button onClick={() => setRightVersion(null)}>
                      <X size={14} className="opacity-30 hover:opacity-100 transition-opacity text-red-500" />
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Scripture Content */}
        <div 
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-6 md:p-12 scripture-container bg-parchment dark:bg-midnight bible-texture relative"
        >
          <div className="max-w-6xl mx-auto space-y-2">
            {/* Loading indicator for dynamic fetch */}
            {isFetching && (
              <div className="absolute top-4 right-4 z-40">
                 <motion.div 
                   initial={{ opacity: 0, y: -10 }}
                   animate={{ opacity: 1, y: 0 }}
                   className="flex items-center gap-2 px-3 py-1.5 bg-gold text-white rounded-full text-[10px] font-bold shadow-lg"
                 >
                   <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                   Unrolling scrolls...
                 </motion.div>
              </div>
            )}

            {/* Premium Simulation Disclaimer */}
            {(isPremiumVersion(leftVersion) || (rightVersion && isPremiumVersion(rightVersion))) && (
              <div className="mb-8 p-4 bg-gold/5 border border-gold/20 rounded-2xl flex items-start gap-4 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center shrink-0">
                  <Sparkles size={20} className="text-gold" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-gold mb-1">Premium Simulation</h4>
                  <p className="text-xs opacity-70 leading-relaxed italic">
                    You are evaluating a premium translation. This is a high-fidelity simulation using public domain texts for study purposes. 
                    Upgrade to access the full licensed text.
                  </p>
                </div>
              </div>
            )}

            {verseIndices.map(idx => {
              const leftVerse = leftVerses.find(v => v.verse === idx);
              const rightVerse = rightVerses.find(v => v.verse === idx);
              const isSelected = selectedVerses.includes(idx);
              const verseId = `${currentBook}-${currentChapter}-${idx}`;
              const annotation = annotations[verseId];

              // Handle cases where a chapter might not have text in mock data
              if (!leftVerse && !rightVerse && idx > 0) return null;

              return (
                <div 
                  key={idx}
                  className={cn(
                    "grid gap-4 md:gap-8 group transition-all rounded-xl p-2 md:p-4",
                    rightVersion ? "grid-cols-2" : "grid-cols-1",
                    isSelected ? "bg-gold/5 ring-1 ring-gold/20" : "hover:bg-gold/[0.02]"
                  )}
                  onClick={() => handleVerseClick(idx)}
                >
                  {/* Left Translation Verse */}
                  <VerseDisplay 
                    idx={idx}
                    text={leftVerse?.text || (idx <= maxVerseCount ? "..." : "")}
                    isSelected={isSelected}
                    annotation={annotation}
                    isRight={false}
                    isParallel={!!rightVersion}
                  />

                  {/* Right Translation Verse (Parallel) */}
                  {rightVersion && (
                    <VerseDisplay 
                      idx={idx}
                      text={rightVerse?.text || (idx <= maxVerseCount ? "..." : "")}
                      isSelected={isSelected}
                      annotation={annotation}
                      isRight={true}
                      isParallel={true}
                    />
                  )}
                </div>
              );
            })}
            
            {/* Empty or Loading state */}
            {maxVerseCount === 0 && (
              <div className="py-20 flex flex-col items-center justify-center opacity-30 text-center space-y-4">
                {isFetching ? (
                   <>
                     <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin" />
                     <div className="space-y-1">
                       <h3 className="font-serif text-xl font-bold italic">Unrolling the Scrolls</h3>
                       <p className="text-sm max-w-xs mx-auto">Fetching the complete chapter from the archives...</p>
                     </div>
                   </>
                ) : (
                   <>
                     <div className="w-16 h-16 border-4 border-gold/20 border-t-gold rounded-full animate-spin" />
                     <div className="space-y-1">
                       <h3 className="font-serif text-xl font-bold italic">Scroll Not Yet Unrolled</h3>
                       <p className="text-sm max-w-xs mx-auto">This chapter is not included in the mock dataset. Try Genesis 1-3, John 1-3, or Psalm 23.</p>
                     </div>
                   </>
                )}
              </div>
            )}

            {/* Chapter Navigation Footer */}
            <div className="pt-20 pb-32 flex flex-col items-center gap-8">
              <div className="h-px w-24 bg-gold/30" />
              
              <div className="flex items-center gap-4">
                <button 
                  onClick={goToPrevChapter}
                  className="group flex flex-col items-end gap-1 p-4 rounded-2xl hover:bg-gold/5 transition-all text-right"
                >
                  <span className="text-[10px] uppercase tracking-widest opacity-40 font-bold group-hover:text-gold transition-colors">Previous</span>
                  <div className="flex items-center gap-2 text-lg font-serif font-bold">
                    <ChevronLeft size={20} className="text-gold" />
                    {currentChapter > 1 ? `Chapter ${currentChapter - 1}` : 'Previous Book'}
                  </div>
                </button>

                <div className="w-px h-12 bg-taupe/10" />

                <button 
                  onClick={goToNextChapter}
                  className="group flex flex-col items-start gap-1 p-4 rounded-2xl hover:bg-gold/5 transition-all text-left"
                >
                  <span className="text-[10px] uppercase tracking-widest opacity-40 font-bold group-hover:text-gold transition-colors">Next</span>
                  <div className="flex items-center gap-2 text-lg font-serif font-bold">
                    {currentChapter < (currentBookData?.chapters || 0) ? `Chapter ${currentChapter + 1}` : 'Next Book'}
                    <ChevronRight size={20} className="text-gold" />
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Annotation Toolbar */}
        <AnimatePresence>
          {selectedVerses.length > 0 && (
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white dark:bg-deep-navy border border-taupe/20 dark:border-soft-white/10 shadow-2xl rounded-2xl p-3 flex items-center gap-4 z-30"
            >
              <div className="flex items-center gap-2 border-r border-taupe/10 pr-4">
                {COLORS.map(color => (
                  <button 
                    key={color.name}
                    onClick={(e) => {
                      e.stopPropagation();
                      applyHighlight(color.class);
                    }}
                    className={cn(
                      "w-7 h-7 rounded-full border-2 transition-transform hover:scale-125 hover:rotate-12",
                      color.bg,
                      color.border
                    )}
                    title={color.name}
                  />
                ))}
              </div>
              
              <div className="flex items-center gap-1">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    openNoteModal();
                  }}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-gold/10 rounded-xl text-sm font-bold transition-colors group"
                >
                  <StickyNote size={18} className="text-gold group-hover:scale-110 transition-transform" />
                  <span className="hidden sm:inline">Add Note</span>
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    removeAnnotations();
                  }}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl text-sm font-bold text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                  <span className="hidden sm:inline">Clear</span>
                </button>
                <button 
                  onClick={() => setSelectedVerses([])}
                  className="p-2 hover:bg-taupe/10 rounded-xl transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Note Modal */}
      <AnimatePresence>
        {isNoteModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="bg-parchment dark:bg-midnight bible-texture border border-taupe/20 dark:border-soft-white/10 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-taupe/10 flex items-center justify-between bg-gold/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gold/20 flex items-center justify-center">
                    <StickyNote className="text-gold" size={20} />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-xl">Spiritual Reflections</h3>
                    <p className="text-[10px] uppercase tracking-widest opacity-50 font-bold">
                      Annotation for {editingNote.verseNumbers.length} verse{editingNote.verseNumbers.length > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <button onClick={() => setIsNoteModalOpen(false)} className="p-2 hover:bg-taupe/10 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex gap-1 flex-wrap">
                  {editingNote.verseNumbers.map(n => (
                    <span key={n} className="px-2 py-1 bg-gold/10 text-gold rounded text-[10px] font-bold">Verse {n}</span>
                  ))}
                </div>
                <textarea 
                  autoFocus
                  className="w-full h-48 bg-white/80 dark:bg-black/40 border-2 border-taupe/10 rounded-2xl p-6 focus:outline-none focus:border-gold/50 resize-none font-serif leading-relaxed text-lg shadow-inner"
                  placeholder="Record your thoughts, prayers, or cross-references here..."
                  value={editingNote.content}
                  onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value })}
                />
              </div>
              <div className="p-6 bg-gold/[0.02] flex justify-end gap-3 border-t border-taupe/10">
                <button 
                  onClick={() => setIsNoteModalOpen(false)}
                  className="px-6 py-2.5 text-sm font-bold opacity-50 hover:opacity-100 transition-opacity"
                >
                  Discard Changes
                </button>
                <button 
                  onClick={saveNote}
                  className="px-8 py-2.5 bg-gold text-white rounded-full text-sm font-bold shadow-lg hover:shadow-gold/20 hover:bg-gold/90 transition-all active:scale-95"
                >
                  Save to Library
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {/* Paywall Overlay */}
      {showPaywall && (
        <Paywall 
          onUnlock={() => {
            const updatedProfile = { ...profile, isPremium: true };
            localStorage.setItem('canon_context_profile', JSON.stringify(updatedProfile));
            window.location.reload(); // Reload to refresh profile across app
          }} 
          onClose={() => setShowPaywall(false)} 
        />
      )}
    </div>
  );
};

const VerseDisplay = ({ idx, text, isSelected, annotation, isRight, isParallel }) => {
  const highlightClass = annotation?.color ? {
    yellow: 'bg-yellow-200/60 dark:bg-yellow-900/40 border-l-4 border-yellow-400',
    green: 'bg-green-200/60 dark:bg-green-900/40 border-l-4 border-green-400',
    blue: 'bg-blue-200/60 dark:bg-blue-900/40 border-l-4 border-blue-400',
    pink: 'bg-pink-200/60 dark:bg-pink-900/40 border-l-4 border-pink-400',
    purple: 'bg-purple-200/60 dark:bg-purple-900/40 border-l-4 border-purple-400',
    orange: 'bg-orange-200/60 dark:bg-orange-900/40 border-l-4 border-orange-400',
    red: 'bg-red-200/60 dark:bg-red-900/40 border-l-4 border-red-400',
    cyan: 'bg-cyan-200/60 dark:bg-cyan-900/40 border-l-4 border-cyan-400',
  }[annotation.color] : '';

  return (
    <div className={cn(
      "relative cursor-pointer transition-all",
      highlightClass,
      isSelected && "opacity-100"
    )}>
      <div className="flex gap-4">
        {/* Only show verse number on the left side or if not parallel */}
        {(!isParallel || !isRight) && (
          <span className={cn(
            "text-[10px] font-black mt-2 opacity-20 select-none w-4 text-right",
            isSelected && "opacity-100 text-gold"
          )}>
            {idx}
          </span>
        )}
        <div className="flex-1">
          <p className={cn(
            "font-scripture leading-[1.8] text-lg md:text-xl text-charcoal dark:text-soft-white transition-opacity",
            !isSelected && "group-hover:opacity-100",
            text === "..." && "opacity-20 italic text-sm"
          )}>
            {text}
          </p>
          
          {annotation?.note && !isRight && (
            <motion.div 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-gold/5 dark:bg-soft-white/5 rounded-2xl border-l-4 border-gold shadow-sm"
            >
              <div className="flex items-center gap-2 mb-2">
                <StickyNote size={12} className="text-gold" />
                <span className="text-[10px] font-black uppercase tracking-widest text-gold">Scholar's Note</span>
              </div>
              <p className="text-sm font-serif italic leading-relaxed opacity-80">
                "{annotation.note}"
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BibleReader;
