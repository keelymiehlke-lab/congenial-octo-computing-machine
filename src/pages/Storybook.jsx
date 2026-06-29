import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  BookOpen, 
  Type, 
  Settings, 
  ArrowLeft,
  X,
  Lock,
  Sparkles,
  Quote,
  Clock,
  Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Paywall from '../components/Paywall';

const Storybook = ({ profile, setProfile }) => {
  const navigate = useNavigate();
  const [stories, setStories] = useState([]);
  const [selectedStory, setSelectedStory] = useState(null);
  const [fontSize, setFontSize] = useState(18);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showCitations, setShowCitations] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/storybook_data.json')
      .then(res => res.json())
      .then(data => {
        setStories(data.stories);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading storybook:", err);
        setLoading(false);
      });
  }, []);

  const handleStoryClick = (story, index) => {
    if (!profile.isPremium && index >= 2) {
      setShowPaywall(true);
    } else {
      setSelectedStory(story);
    }
  };

  const unlockPremium = () => {
    const updatedProfile = { ...profile, isPremium: true };
    setProfile(updatedProfile);
    setShowPaywall(false);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-parchment dark:bg-midnight">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-gold border-t-transparent rounded-full animate-spin" />
        <span className="font-sans text-xs uppercase tracking-widest opacity-50">Scribing the Word...</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-parchment dark:bg-midnight text-charcoal dark:text-soft-white flex flex-col">
      {/* Header */}
      {!selectedStory && (
        <header className="px-6 h-20 flex items-center justify-between border-b border-taupe/20 dark:border-soft-white/10 sticky top-0 bg-parchment/80 dark:bg-midnight/80 backdrop-blur-md z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/home')} className="p-2 hover:bg-taupe/10 rounded-full">
              <ChevronLeft size={24} />
            </button>
            <h1 className="font-serif text-2xl font-bold">The Storybook</h1>
          </div>
          {!profile.isPremium && (
            <button 
              onClick={() => setShowPaywall(true)}
              className="px-4 py-2 bg-gold/10 text-gold text-xs font-bold uppercase tracking-widest rounded-full border border-gold/20 flex items-center gap-2 hover:bg-gold hover:text-white transition-all"
            >
              <Sparkles size={14} /> Upgrade
            </button>
          )}
        </header>
      )}

      <main className={`flex-1 ${selectedStory ? '' : 'p-6 md:p-12 max-w-7xl mx-auto w-full'}`}>
        <AnimatePresence mode="wait">
          {!selectedStory ? (
            <motion.div 
              key="list"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              <div className="space-y-4">
                <h2 className="font-serif text-5xl font-bold leading-tight">Narrative Retellings</h2>
                <p className="text-xl opacity-60 font-serif max-w-2xl leading-relaxed">
                  The ancient scriptures brought to life through vivid, faithful literary prose.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {stories.map((story, index) => {
                  const isLocked = !profile.isPremium && index >= 2;
                  return (
                    <div 
                      key={story.id}
                      onClick={() => handleStoryClick(story, index)}
                      className={`relative group p-8 rounded-3xl border-2 transition-all cursor-pointer overflow-hidden ${isLocked ? 'border-taupe/10 opacity-70 grayscale' : 'border-taupe/20 hover:border-gold hover:shadow-2xl hover:shadow-gold/5 bg-white dark:bg-midnight/40'}`}
                    >
                      <div className="relative z-10 space-y-6">
                        <div className="flex justify-between items-start">
                          <div className="px-3 py-1 bg-taupe/10 rounded text-[10px] font-bold uppercase tracking-widest">
                            {story.book} {story.chapters}
                          </div>
                          {isLocked && <Lock size={16} className="text-gold" />}
                        </div>
                        
                        <div className="space-y-2">
                          <h3 className="font-serif text-3xl font-bold leading-tight group-hover:text-gold transition-colors">{story.title}</h3>
                          <p className="opacity-60 text-sm italic">{story.theme}</p>
                        </div>

                        <div className="flex items-center justify-between pt-4">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest opacity-50">
                            <Clock size={14} /> {Math.ceil(story.word_count_approx / 200)} min read
                          </div>
                          {!isLocked && (
                            <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-white transition-all">
                              <BookOpen size={20} />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Decorative Background */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl group-hover:bg-gold/10 transition-colors" />
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="reader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="min-h-screen flex flex-col bg-parchment-aged dark:bg-deep-navy relative"
            >
              {/* Reader Controls */}
              <div className="h-16 px-6 flex items-center justify-between sticky top-0 bg-parchment-aged/80 dark:bg-deep-navy/80 backdrop-blur-md z-40 border-b border-taupe/10">
                <button onClick={() => setSelectedStory(null)} className="p-2 hover:bg-taupe/10 rounded-full flex items-center gap-2 text-sm font-bold uppercase tracking-widest">
                  <ArrowLeft size={20} /> Back
                </button>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 bg-taupe/10 p-1 rounded-lg">
                    <button onClick={() => setFontSize(Math.max(14, fontSize - 2))} className="p-2 hover:bg-white rounded-md transition-colors"><Type size={14} /></button>
                    <div className="w-8 text-center text-xs font-bold">{fontSize}</div>
                    <button onClick={() => setFontSize(Math.min(32, fontSize + 2))} className="p-2 hover:bg-white rounded-md transition-colors"><Type size={20} /></button>
                  </div>
                  <button 
                    onClick={() => setShowCitations(!showCitations)}
                    className={`p-2 rounded-full transition-colors ${showCitations ? 'bg-gold text-white shadow-lg' : 'hover:bg-taupe/10'}`}
                  >
                    <Quote size={20} />
                  </button>
                </div>
              </div>

              {/* Story Content */}
              <div className="flex-1 overflow-auto py-16 px-6">
                <article 
                  className="max-w-2xl mx-auto space-y-12"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  <header className="text-center space-y-4 mb-20">
                    <div className="inline-block px-4 py-1 border border-gold text-gold text-xs font-bold uppercase tracking-widest rounded-full">
                      {selectedStory.book} {selectedStory.chapters}
                    </div>
                    <h1 className="font-serif text-5xl md:text-6xl font-bold leading-tight">
                      {selectedStory.title}
                    </h1>
                    <div className="h-1 w-20 bg-gold mx-auto rounded-full" />
                  </header>

                  <div className="font-scripture leading-relaxed space-y-8 opacity-90 first-letter:text-7xl first-letter:font-bold first-letter:mr-3 first-letter:float-left first-letter:text-gold">
                    {selectedStory.narrative.split('\n\n').map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>

                  <footer className="pt-20 border-t border-taupe/20 text-center space-y-6">
                    <p className="font-serif italic opacity-60">"Thy word is a lamp unto my feet, and a light unto my path."</p>
                    <button 
                      onClick={() => setSelectedStory(null)}
                      className="px-8 py-3 border-2 border-taupe/20 rounded-full text-xs font-bold uppercase tracking-widest hover:border-gold hover:text-gold transition-all"
                    >
                      Finish Reading
                    </button>
                  </footer>
                </article>
              </div>

              {/* Citations Drawer */}
              <AnimatePresence>
                {showCitations && (
                  <>
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 bg-black/40 z-50"
                      onClick={() => setShowCitations(false)}
                    />
                    <motion.aside
                      initial={{ x: '100%' }}
                      animate={{ x: 0 }}
                      exit={{ x: '100%' }}
                      className="fixed top-0 right-0 h-full w-full md:w-80 bg-white dark:bg-midnight z-[60] shadow-2xl p-8"
                    >
                      <div className="flex justify-between items-center mb-8">
                        <h3 className="font-serif text-xl font-bold">Scriptural Ties</h3>
                        <button onClick={() => setShowCitations(false)} className="p-2 hover:bg-taupe/10 rounded-full"><X size={20} /></button>
                      </div>
                      <div className="space-y-6">
                        <p className="text-sm opacity-60 leading-relaxed italic">
                          This narrative is inspired by and faithful to the following core scriptures:
                        </p>
                        <div className="space-y-3">
                          {[`${selectedStory.book} ${selectedStory.chapters}`].map((ref, idx) => (
                            <div key={idx} className="p-4 bg-parchment rounded-xl border border-gold/20 flex items-center justify-between text-sm group cursor-pointer hover:bg-gold hover:text-white transition-all">
                              <span className="font-bold">{ref}</span>
                              <BookOpen size={16} />
                            </div>
                          ))}
                        </div>
                        <div className="pt-6 border-t border-taupe/10">
                          <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-4">Key Elements</h4>
                          <ul className="space-y-2">
                            {selectedStory.key_visual_elements.map((elem, i) => (
                              <li key={i} className="text-xs flex items-start gap-2 opacity-70">
                                <span className="text-gold mt-1">•</span>
                                {elem}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.aside>
                  </>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Paywall Overlay */}
      {showPaywall && (
        <Paywall 
          onUnlock={unlockPremium} 
          onClose={() => setShowPaywall(false)} 
        />
      )}
    </div>
  );
};

export default Storybook;
