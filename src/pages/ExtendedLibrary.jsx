import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  Search, 
  Filter, 
  BookOpen, 
  Info, 
  History,
  Lock,
  ArrowRight,
  X,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Paywall from '../components/Paywall';

const ExtendedLibrary = ({ profile }) => {
  const navigate = useNavigate();
  const [libraryData, setLibraryData] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [showPaywall, setShowPaywall] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/extended_library.json')
      .then(res => res.json())
      .then(data => {
        setLibraryData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading extended library:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-parchment dark:bg-midnight">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-gold border-t-transparent rounded-full animate-spin" />
        <span className="font-sans text-xs uppercase tracking-widest opacity-50">Curating the Archives...</span>
      </div>
    </div>
  );

  const allBooks = libraryData ? [
    ...libraryData.categories.deuterocanon_apocrypha.books,
    ...libraryData.categories.old_testament_pseudepigrapha.books,
    ...libraryData.categories.gnostic_gospels.books,
    ...libraryData.categories.apostolic_fathers.books
  ] : [];

  const categories = [
    { id: 'all', name: 'All Texts' },
    { id: 'deuterocanon_apocrypha', name: 'Deuterocanon' },
    { id: 'old_testament_pseudepigrapha', name: 'Pseudepigrapha' },
    { id: 'gnostic_gospels', name: 'Gnostic Gospels' },
    { id: 'apostolic_fathers', name: 'Apostolic Fathers' }
  ];

  const filteredBooks = allBooks.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          book.introduction.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || 
                            (activeCategory === 'deuterocanon_apocrypha' && book.category.includes('Deuterocanon')) ||
                            (activeCategory === 'old_testament_pseudepigrapha' && book.category.includes('Pseudepigrapha')) ||
                            (activeCategory === 'gnostic_gospels' && book.category.includes('Gnostic')) ||
                            (activeCategory === 'apostolic_fathers' && book.category.includes('Apostolic'));
    return matchesSearch && matchesCategory;
  });

  const handleBookClick = (book) => {
    if (!profile.isPremium && (book.category.includes('Pseudepigrapha') || book.category.includes('Gnostic'))) {
      setShowPaywall(true);
      return;
    }
    setSelectedBook(book);
  };

  return (
    <div className="min-h-screen bg-parchment dark:bg-midnight flex flex-col">
      {/* Header */}
      <header className="px-6 h-20 flex items-center justify-between border-b border-taupe/20 dark:border-soft-white/10 sticky top-0 bg-parchment/80 dark:bg-midnight/80 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/home')} className="p-2 hover:bg-taupe/10 rounded-full transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-serif text-2xl font-bold">Extended Library</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe" size={16} />
            <input 
              type="text" 
              placeholder="Search texts..."
              className="pl-10 pr-4 py-2 bg-taupe/10 rounded-full border-none focus:ring-1 focus:ring-gold text-sm w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row">
        {/* Category Sidebar */}
        <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-taupe/20 p-6 space-y-6 bg-parchment/50 dark:bg-midnight/50">
          <div className="space-y-1">
            <h3 className="text-[10px] font-bold uppercase tracking-widest opacity-40 px-2 mb-2">Categories</h3>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${activeCategory === cat.id ? 'bg-gold text-white shadow-lg shadow-gold/20' : 'hover:bg-gold/10'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-gold/5 border border-gold/10 space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-gold">Scholarly Note</h4>
            <p className="text-[11px] leading-relaxed opacity-70 italic">
              "These texts provide essential context for the world of the New Testament, though they remain outside the traditional canon."
            </p>
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-1 p-6 md:p-12 overflow-y-auto">
          <div className="mb-12">
            <h2 className="font-serif text-4xl font-bold mb-4">
              {categories.find(c => c.id === activeCategory)?.name}
            </h2>
            <p className="text-lg opacity-60 font-serif max-w-3xl leading-relaxed">
              {activeCategory === 'all' 
                ? "A comprehensive collection of deuterocanonical, pseudepigraphal, and Gnostic texts."
                : libraryData.categories[activeCategory]?.description}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-20">
            {filteredBooks.map((book, idx) => {
              const isPremium = book.category.includes('Pseudepigrapha') || book.category.includes('Gnostic');
              const isLocked = !profile.isPremium && isPremium;
              
              return (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => handleBookClick(book)}
                  className={`p-8 rounded-3xl border-2 transition-all cursor-pointer relative overflow-hidden group ${isLocked ? 'border-taupe/10 opacity-70 bg-taupe/5' : 'border-taupe/20 hover:border-gold hover:shadow-2xl hover:shadow-gold/5 bg-white dark:bg-midnight/40'}`}
                >
                  <div className="relative z-10 space-y-6">
                    <div className="flex justify-between items-start">
                      <div className="px-2 py-0.5 bg-gold/10 text-gold text-[9px] font-bold uppercase tracking-widest rounded border border-gold/20">
                        {book.category}
                      </div>
                      {isLocked && <Lock size={16} className="text-gold" />}
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-serif text-2xl font-bold group-hover:text-gold transition-colors">{book.title}</h3>
                      <p className="text-sm opacity-50 line-clamp-3 leading-relaxed">{book.introduction}</p>
                    </div>

                    <div className="flex items-center justify-between pt-4">
                      <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest opacity-40">
                        <span className="flex items-center gap-1"><FileText size={12} /> {book.chapters} Chapters</span>
                        <span className="flex items-center gap-1"><History size={12} /> {book.date_composed}</span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold opacity-0 group-hover:opacity-100 transition-all">
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </div>
                  
                  {/* Background Decoration */}
                  <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-gold/5 rounded-full blur-2xl group-hover:bg-gold/10 transition-colors" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Detail Overlay */}
      <AnimatePresence>
        {selectedBook && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setSelectedBook(null)}
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-4xl max-h-[90vh] bg-parchment dark:bg-midnight rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-taupe/20 manuscript-border"
            >
              {/* Overlay Header */}
              <div className="p-6 border-b border-taupe/10 flex items-center justify-between sticky top-0 bg-parchment/80 dark:bg-midnight/80 backdrop-blur-md z-10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gold/10 rounded-xl flex items-center justify-center text-gold">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-bold">{selectedBook.title}</h2>
                    <p className="text-[10px] uppercase tracking-widest opacity-50 font-bold">{selectedBook.category}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedBook(null)} className="p-2 hover:bg-taupe/10 rounded-full">
                  <X size={20} />
                </button>
              </div>

              {/* Overlay Content */}
              <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-2 space-y-8">
                    <section className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2">
                        <Info size={14} /> Introduction & Context
                      </h4>
                      <p className="font-serif text-lg leading-relaxed opacity-90 first-letter:text-4xl first-letter:text-gold first-letter:font-bold first-letter:mr-2">
                        {selectedBook.introduction}
                      </p>
                    </section>

                    <section className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-gold flex items-center gap-2">
                        <History size={14} /> Discovery History
                      </h4>
                      <div className="p-6 rounded-2xl bg-taupe/5 border border-taupe/10 text-sm leading-relaxed italic opacity-80">
                        {selectedBook.discovery_history}
                      </div>
                    </section>
                  </div>

                  <div className="space-y-8">
                    <div className="p-6 rounded-2xl bg-white dark:bg-black/20 border border-taupe/10 space-y-4">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40">Fast Facts</h4>
                      <div className="space-y-3">
                        <FactItem label="Composed" value={selectedBook.date_composed} />
                        <FactItem label="Original Language" value={selectedBook.original_language} />
                        <FactItem label="Chapters" value={selectedBook.chapters} />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40">Key Themes</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedBook.key_themes.map(theme => (
                          <span key={theme} className="px-3 py-1.5 bg-gold/5 text-gold text-[10px] font-bold rounded-lg border border-gold/10">
                            {theme}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40">Key Figures</h4>
                      <ul className="space-y-2">
                        {selectedBook.key_figures.map(figure => (
                          <li key={figure} className="text-xs flex items-center gap-2 opacity-70">
                            <div className="w-1.5 h-1.5 bg-gold rounded-full" />
                            {figure}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Overlay Footer */}
              <div className="p-6 border-t border-taupe/10 bg-gold/[0.02] flex justify-end">
                <button 
                  disabled
                  className="px-8 py-3 bg-taupe/20 text-charcoal/40 rounded-full text-xs font-bold uppercase tracking-widest cursor-not-allowed"
                >
                  Read Full Text (Coming Soon)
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
            window.location.reload();
          }} 
          onClose={() => setShowPaywall(false)} 
        />
      )}
    </div>
  );
};

const FactItem = ({ label, value }) => (
  <div className="flex flex-col gap-1">
    <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">{label}</span>
    <span className="text-xs font-bold">{value}</span>
  </div>
);

export default ExtendedLibrary;
