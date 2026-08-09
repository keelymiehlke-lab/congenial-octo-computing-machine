import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Library, Info, BookOpen, Clock, Globe, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TraditionsHistorical = ({ profile }) => {
  const navigate = useNavigate();
  const [libraryData, setLibraryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedBook, setExpandedBook] = useState(null);

  useEffect(() => {
    fetch('/data/extended_library.json')
      .then(r => r.json().catch(() => null))
      .then(d => { setLibraryData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const categories = [
    { id: 'all', label: 'All Texts', count: 0 },
    { id: 'deuterocanon', label: 'Deuterocanon/Apocrypha', count: 0 },
    { id: 'pseudepigrapha', label: 'Pseudepigrapha', count: 0 },
    { id: 'gnostic', label: 'Gnostic Gospels', count: 0 },
    { id: 'fathers', label: 'Apostolic Fathers', count: 0 },
  ];

  const allBooks = useMemo(() => {
    if (!libraryData?.categories) return [];
    const cats = libraryData.categories;
    return [
      ...(cats.deuterocanon_apocrypha?.books || []).map(b => ({ ...b, _cat: 'deuterocanon', _catLabel: 'Deuterocanon / Apocrypha' })),
      ...(cats.old_testament_pseudepigrapha?.books || []).map(b => ({ ...b, _cat: 'pseudepigrapha', _catLabel: 'Old Testament Pseudepigrapha' })),
      ...(cats.gnostic_gospels?.books || []).map(b => ({ ...b, _cat: 'gnostic', _catLabel: 'Gnostic Gospels' })),
      ...(cats.apostolic_fathers?.books || []).map(b => ({ ...b, _cat: 'fathers', _catLabel: 'Apostolic Fathers' })),
    ];
  }, [libraryData]);

  const filteredBooks = useMemo(() => {
    if (activeCategory === 'all') return allBooks;
    return allBooks.filter(b => b._cat === activeCategory);
  }, [allBooks, activeCategory]);

  // Update category counts
  const catsWithCounts = categories.map(c => {
    if (c.id === 'all') return { ...c, count: allBooks.length };
    return { ...c, count: allBooks.filter(b => b._cat === c.id).length };
  });

  if (loading) return (
    <div className="min-h-screen bg-parchment dark:bg-midnight flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-gold border-t-transparent rounded-full animate-spin" />
        <span className="text-xs uppercase tracking-widest opacity-50">Loading Library...</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-parchment dark:bg-midnight text-charcoal dark:text-soft-white">
      <header className="px-6 py-5 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between sticky top-0 bg-parchment/90 dark:bg-midnight/90 backdrop-blur-md z-30">
        <button onClick={() => navigate('/traditions')} className="flex items-center gap-2 text-taupe hover:text-gold transition-colors font-bold uppercase tracking-widest text-xs">
          <ChevronLeft size={18} /> Traditions
        </button>
        <div className="flex flex-col items-center">
          <h1 className="font-serif text-xl font-bold tracking-tight">Historical Library</h1>
          <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-bold">Ancient Writings</span>
        </div>
        <div className="w-20" />
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-10 pb-32 space-y-6">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <div className="w-14 h-14 rounded-full bg-gold/10 border-2 border-gold/30 flex items-center justify-center mx-auto mb-4">
            <Library size={24} className="text-gold" />
          </div>
          <h2 className="font-serif text-2xl font-bold mb-2">Writings from the Biblical World</h2>
          <p className="text-sm opacity-60">
            These texts were written in the same world as Scripture — some were considered for the canon, others illuminate its context. All help us understand the world of the Bible more deeply.
          </p>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-1.5 justify-center">
          {catsWithCounts.map(c => (
            <button key={c.id} onClick={() => setActiveCategory(c.id)}
              className={`px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all ${
                activeCategory === c.id ? 'bg-gold text-white shadow-md' : 'bg-white/60 dark:bg-white/10 text-taupe hover:bg-taupe/20'
              }`}
            >{c.label} ({c.count})</button>
          ))}
        </div>

        {/* Book list */}
        <div className="space-y-2">
          {filteredBooks.map(book => (
            <div key={book.id} className="rounded-2xl border border-taupe/10 bg-white/60 dark:bg-white/5 overflow-hidden">
              <button
                onClick={() => setExpandedBook(expandedBook === book.id ? null : book.id)}
                className="w-full text-left p-4 hover:bg-gold/[0.02] transition-colors flex items-start justify-between gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-serif text-sm font-bold">{book.title}</h3>
                    <span className="text-[7px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-gold/10 text-gold">{book._catLabel}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[9px] opacity-40">
                    {book.chapters && <span>{book.chapters} chapters</span>}
                    {book.date_composed && <><span>·</span><span>{book.date_composed}</span></>}
                    {book.original_language && <><span>·</span><span>{book.original_language}</span></>}
                  </div>
                </div>
                <Info size={14} className={`text-gold/60 transition-transform ${expandedBook === book.id ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {expandedBook === book.id && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 border-t border-taupe/10 pt-3 space-y-3">
                      {/* Book info grid */}
                      <div className="grid grid-cols-2 gap-2">
                        {book.date_composed && (
                          <div className="p-2 rounded-lg bg-white/40 dark:bg-black/10">
                            <span className="text-[7px] uppercase tracking-widest font-bold opacity-40">Date</span>
                            <p className="text-[10px] mt-0.5">{book.date_composed}</p>
                          </div>
                        )}
                        {book.original_language && (
                          <div className="p-2 rounded-lg bg-white/40 dark:bg-black/10">
                            <span className="text-[7px] uppercase tracking-widest font-bold opacity-40">Language</span>
                            <p className="text-[10px] mt-0.5">{book.original_language}</p>
                          </div>
                        )}
                        {book.discovery_history && (
                          <div className="p-2 rounded-lg bg-white/40 dark:bg-black/10 col-span-2">
                            <span className="text-[7px] uppercase tracking-widest font-bold opacity-40">Discovery</span>
                            <p className="text-[10px] mt-0.5 leading-relaxed">{book.discovery_history.substring(0, 200)}...</p>
                          </div>
                        )}
                      </div>

                      {/* Introduction */}
                      {book.introduction && (
                        <div>
                          <p className="text-[10px] leading-relaxed opacity-70">{book.introduction.substring(0, 400)}...</p>
                        </div>
                      )}

                      {/* Key themes */}
                      {book.key_themes && (
                        <div>
                          <span className="text-[8px] uppercase tracking-widest font-bold opacity-40">Key Themes</span>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {book.key_themes.slice(0, 8).map(t => (
                              <span key={t} className="px-2 py-0.5 bg-gold/5 text-[8px] rounded-lg border border-gold/20">{t}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Key figures */}
                      {book.key_figures && (
                        <div>
                          <span className="text-[8px] uppercase tracking-widest font-bold opacity-40">Key Figures</span>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {book.key_figures.map(f => (
                              <span key={f} className="px-2 py-0.5 bg-white/40 dark:bg-black/20 text-[8px] rounded-lg border border-taupe/10">{f}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Why it matters */}
                      <div className="p-3 rounded-xl bg-gold/5 border border-gold/20">
                        <span className="text-[8px] uppercase tracking-widest font-bold text-gold">Why It Matters</span>
                        <p className="text-[10px] leading-relaxed opacity-70 mt-1">
                          {book.key_themes?.slice(0, 3).join(', ') || book.category} — illuminates the historical and theological context of the biblical world.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}

          {filteredBooks.length === 0 && (
            <div className="text-center py-12 opacity-50">
              <Library size={40} className="mx-auto mb-3 text-gold/40" />
              <p className="font-serif italic">No texts in this category yet.</p>
            </div>
          )}
        </div>

        {/* Navigation to full library */}
        <button onClick={() => navigate('/library')}
          className="w-full p-4 rounded-2xl bg-gold/5 border border-gold/20 hover:bg-gold/10 transition-all flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Library size={20} className="text-gold" />
            <div className="text-left">
              <p className="text-xs font-bold">Full Extended Library</p>
              <p className="text-[9px] opacity-50">Browse all texts with detailed academic introductions</p>
            </div>
          </div>
          <ArrowRight size={16} className="text-gold" />
        </button>
      </main>
    </div>
  );
};

export default TraditionsHistorical;