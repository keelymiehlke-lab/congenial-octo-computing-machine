import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  PenTool, 
  MessageSquare, 
  Heart,
  Calendar,
  Save,
  CheckCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Devotional = () => {
  const navigate = useNavigate();
  const [devotionals, setDevotionals] = useState([]);
  const [currentDay, setCurrentDay] = useState(1);
  const [journalNote, setJournalNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/devotionals.json')
      .then(res => res.json())
      .then(data => {
        setDevotionals(data.devotionals);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading devotionals:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const savedNote = localStorage.getItem(`the_living_scroll_devotional_journal_day_${currentDay}`);
    setJournalNote(savedNote || '');
  }, [currentDay]);

  const saveJournal = () => {
    setIsSaving(true);
    localStorage.setItem(`the_living_scroll_devotional_journal_day_${currentDay}`, journalNote);
    
    setTimeout(() => {
      setIsSaving(false);
      setShowSavedToast(true);
      setTimeout(() => setShowSavedToast(false), 3000);
    }, 600);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-parchment dark:bg-deep-navy flex items-center justify-center">
        <div className="text-gold animate-pulse font-serif text-2xl italic">Unrolling the Scroll of Grace...</div>
      </div>
    );
  }

  const currentDevo = devotionals.find(d => d.day === currentDay) || devotionals[0];

  if (!currentDevo) return null;

  return (
    <div className="min-h-screen bg-parchment dark:bg-deep-navy text-charcoal dark:text-soft-white font-sans transition-colors duration-300">
      {/* Header */}
      <header className="px-6 py-6 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between sticky top-0 bg-parchment/90 dark:bg-deep-navy/90 backdrop-blur-md z-30">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-taupe hover:text-gold transition-colors font-bold uppercase tracking-widest text-xs"
        >
          <ChevronLeft size={18} /> Back to Home
        </button>
        <div className="flex flex-col items-center">
          <h1 className="font-serif text-xl md:text-2xl font-bold tracking-tight">Daily Devotional</h1>
          <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-bold">Unfold the Story</span>
        </div>
        <div className="w-20"></div> {/* Spacer for symmetry */}
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-12 space-y-12 pb-32">
        
        {/* Day Navigation */}
        <div className="flex justify-between items-center bg-parchment-aged dark:bg-midnight/40 p-2 rounded-2xl border border-taupe/20 shadow-inner">
          {[1, 2, 3, 4, 5, 6, 7].map(day => (
            <button
              key={day}
              onClick={() => setCurrentDay(day)}
              className={`relative w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center transition-all duration-300 overflow-hidden ${
                currentDay === day 
                  ? 'bg-gold text-white shadow-lg shadow-gold/30 scale-110' 
                  : 'hover:bg-taupe/20 text-taupe'
              }`}
            >
              {/* Wax Seal Aesthetic */}
              <div className={`absolute inset-0 border-2 rounded-full ${currentDay === day ? 'border-white/20' : 'border-transparent'}`} />
              <span className="font-serif font-bold text-lg">{day}</span>
              {localStorage.getItem(`the_living_scroll_devotional_journal_day_${day}`) && (
                <div className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full border border-white" />
              )}
            </button>
          ))}
        </div>

        {/* Hero Section */}
        <div className="space-y-6 text-center">
          <div className="inline-block px-4 py-1 rounded-full bg-gold/10 text-gold text-xs font-bold uppercase tracking-[0.2em]">
            Day {currentDay} • {currentDevo.title}
          </div>
          <h2 className="font-serif text-4xl md:text-5xl font-bold leading-tight italic">
            {currentDevo.title}
          </h2>
        </div>

        {/* Key Verse Card */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-gold/50 to-gold/20 rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
          <div className="relative bg-white dark:bg-midnight p-8 md:p-12 rounded-[2rem] border-2 border-gold/30 shadow-xl overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="relative z-10 flex flex-col items-center text-center space-y-6">
              <BookOpen className="text-gold" size={32} />
              <span className="text-[10px] uppercase tracking-[0.3em] text-gold font-bold">Key Scripture Reading • {currentDevo.scripture_ref}</span>
              <blockquote className="font-scripture text-2xl md:text-3xl leading-relaxed text-midnight dark:text-parchment italic">
                "{currentDevo.key_verse_text}"
              </blockquote>
              <cite className="font-serif text-gold font-bold tracking-widest uppercase text-sm not-italic">
                — {currentDevo.key_verse_reference}
              </cite>
            </div>
          </div>
        </div>

        {/* Narrative Section */}
        <section className="prose prose-lg dark:prose-invert max-w-none space-y-8">
          <div className="relative">
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-gold/40 via-gold/10 to-transparent"></div>
            <div className="pl-8">
              {currentDevo.narrative_reflection.split('\n\n').map((para, idx) => (
                <p key={idx} className="font-scripture text-xl leading-[1.8] opacity-90 drop-shadow-sm mb-6">
                  {idx === 0 ? (
                    <span className="font-serif text-5xl font-bold float-left mr-2 text-gold leading-none">
                      {para.charAt(0)}
                    </span>
                  ) : null}
                  {idx === 0 ? para.slice(1) : para}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* Thought for the Day - Ribbon Style */}
        <div className="relative py-12">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gold/30"></div>
          </div>
          <div className="relative flex justify-center">
            <div className="bg-parchment dark:bg-deep-navy px-6 flex flex-col items-center text-center">
              <div className="bg-charcoal dark:bg-gold text-white dark:text-midnight px-8 py-3 rounded-full shadow-xl transform -rotate-1 hover:rotate-0 transition-transform cursor-default">
                <p className="font-serif text-lg font-bold italic tracking-wide">
                  "{currentDevo.thought_for_the_day}"
                </p>
              </div>
              <span className="text-[10px] uppercase tracking-[0.4em] text-gold font-bold mt-4">Thought for the Day</span>
            </div>
          </div>
        </div>

        {/* Practical Study & Prayer Side-by-Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Practical Study */}
          <div className="bg-parchment-aged dark:bg-midnight/30 p-8 rounded-3xl border border-taupe/20 space-y-6">
            <div className="flex items-center gap-3 text-gold">
              <Calendar size={24} />
              <h3 className="font-serif text-xl font-bold uppercase tracking-widest">Practical Study</h3>
            </div>
            <ul className="space-y-4">
              {currentDevo.reflection_questions.map((item, idx) => (
                <li key={idx} className="flex gap-3">
                  <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gold flex-shrink-0" />
                  <p className="text-sm leading-relaxed opacity-80">{item}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Daily Prayer */}
          <div className="bg-gold/5 dark:bg-gold/10 p-8 rounded-3xl border-2 border-gold/20 space-y-6 relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 opacity-10">
              <Heart size={160} />
            </div>
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3 text-gold">
                <MessageSquare size={24} />
                <h3 className="font-serif text-xl font-bold uppercase tracking-widest">Daily Prayer</h3>
              </div>
              <div className="italic font-scripture text-lg leading-relaxed text-midnight dark:text-parchment opacity-90 border-l-2 border-gold/40 pl-6">
                "{currentDevo.daily_prayer}"
              </div>
            </div>
          </div>
        </div>

        {/* Reflection Journal */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-taupe">
              <PenTool size={24} />
              <h3 className="font-serif text-2xl font-bold uppercase tracking-widest">Reflection Journal</h3>
            </div>
            <button
              onClick={saveJournal}
              disabled={isSaving}
              className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold uppercase tracking-widest text-xs transition-all ${
                isSaving 
                  ? 'bg-taupe/20 text-taupe cursor-not-allowed' 
                  : 'bg-gold text-white hover:bg-gold-bright hover:scale-105 active:scale-95 shadow-lg shadow-gold/20'
              }`}
            >
              {isSaving ? 'Saving...' : <><Save size={16} /> Save Reflections</>}
            </button>
          </div>
          
          <div className="relative">
            <textarea
              value={journalNote}
              onChange={(e) => setJournalNote(e.target.value)}
              placeholder="What is God speaking to you today? Write your thoughts here..."
              className="w-full min-h-[300px] p-8 rounded-3xl bg-white dark:bg-midnight border border-taupe/30 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all font-scripture text-lg resize-none shadow-inner dark:text-parchment"
              style={{ backgroundImage: 'linear-gradient(rgba(212, 175, 55, 0.05) 1px, transparent 1px)', backgroundSize: '100% 2rem' }}
            />
            {showSavedToast && (
              <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
                <CheckCircle size={16} /> Reflections Saved
              </div>
            )}
          </div>
        </section>

      </main>

      {/* Navigation Footer */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-parchment dark:from-deep-navy via-parchment/80 dark:from-deep-navy/80 to-transparent pointer-events-none z-20">
        <div className="max-w-4xl mx-auto flex justify-between pointer-events-auto">
          <button
            onClick={() => setCurrentDay(prev => Math.max(1, prev - 1))}
            disabled={currentDay === 1}
            className="w-12 h-12 rounded-full bg-white dark:bg-midnight border border-taupe/20 flex items-center justify-center shadow-lg hover:text-gold transition-colors disabled:opacity-30 disabled:hover:text-inherit"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={() => setCurrentDay(prev => Math.min(7, prev + 1))}
            disabled={currentDay === 7}
            className="w-12 h-12 rounded-full bg-white dark:bg-midnight border border-taupe/20 flex items-center justify-center shadow-lg hover:text-gold transition-colors disabled:opacity-30 disabled:hover:text-inherit"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default Devotional;
