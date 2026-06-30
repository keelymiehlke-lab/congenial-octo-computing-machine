import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Type, 
  Quote, 
  Clock,
  ArrowLeft,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StoryCompanion = ({ profile, currentBook, currentChapter }) => {
  const [stories, setStories] = useState([]);
  const [selectedStory, setSelectedStory] = useState(null);
  const [fontSize, setFontSize] = useState(16);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/storybook_data.json')
      .then(res => res.json())
      .then(data => {
        setStories(data.stories);
        // Try to find a story that matches the current book
        const matchingStory = data.stories.find(s => s.book.toLowerCase().includes(currentBook.toLowerCase()));
        if (matchingStory) {
          setSelectedStory(matchingStory);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading storybook:", err);
        setLoading(false);
      });
  }, [currentBook]);

  if (loading) return <div className="p-8 text-center animate-pulse opacity-50">Scribing...</div>;

  return (
    <div className="flex flex-col h-full">
      <AnimatePresence mode="wait">
        {!selectedStory ? (
          <motion.div 
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 space-y-6"
          >
            <h3 className="font-serif text-xl font-bold">Available Stories</h3>
            <div className="space-y-4">
              {stories.map((story) => (
                <div 
                  key={story.id}
                  onClick={() => setSelectedStory(story)}
                  className="p-4 rounded-xl border border-taupe/20 bg-white/50 dark:bg-black/20 hover:border-gold transition-all cursor-pointer group"
                >
                  <h4 className="font-serif font-bold group-hover:text-gold">{story.title}</h4>
                  <p className="text-[10px] uppercase tracking-widest opacity-40">{story.book}</p>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="reader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col h-full"
          >
            <div className="h-12 px-4 border-b border-taupe/10 flex items-center justify-between sticky top-0 bg-parchment/90 dark:bg-midnight/90 backdrop-blur-sm z-10">
              <button onClick={() => setSelectedStory(null)} className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 opacity-60 hover:opacity-100">
                <ArrowLeft size={12} /> Library
              </button>
              <div className="flex items-center gap-2">
                <button onClick={() => setFontSize(Math.max(12, fontSize - 2))}><Type size={12} /></button>
                <button onClick={() => setFontSize(Math.min(24, fontSize + 2))}><Type size={16} /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 pb-20 space-y-8">
              <header className="text-center space-y-3">
                <div className="inline-block px-3 py-0.5 border border-gold/30 text-gold text-[8px] font-bold uppercase tracking-widest rounded-full">
                  {selectedStory.book}
                </div>
                <div className="text-[11px] font-mono font-bold text-charcoal/50 dark:text-soft-white/50 tracking-tight">
                  {selectedStory.book} {selectedStory.chapters}
                </div>
                <h3 className="font-serif text-2xl font-bold leading-tight">{selectedStory.title}</h3>
                <div className="w-12 h-px bg-gold/30 mx-auto" />
              </header>

              <div 
                className="font-serif leading-relaxed opacity-90 space-y-6"
                style={{ fontSize: `${fontSize}px` }}
              >
                {selectedStory.narrative.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="pt-8 border-t border-taupe/10">
                <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-4 flex items-center gap-2">
                  <Quote size={12} /> Key Elements
                </h4>
                <ul className="grid grid-cols-1 gap-2">
                  {selectedStory.key_visual_elements.map((elem, i) => (
                    <li key={i} className="text-[11px] opacity-70 flex items-start gap-2">
                      <span className="text-gold">•</span> {elem}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StoryCompanion;
