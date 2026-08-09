import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ArrowLeft,
  X,
  Type,
  Quote,
  BookMarked
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StoryCompanion = ({ profile, currentBook, currentChapter }) => {
  const [stories, setStories] = useState([]);
  const [selectedStory, setSelectedStory] = useState(null);
  const [fontSize, setFontSize] = useState(16);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Try the new structured format first, fall back to legacy
    fetch('/data/story_companion.json')
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => {
        if (data.stories && data.stories.length > 0) {
          setStories(data.stories);
          // Show the list — let the reader choose, don't auto-navigate
        } else {
          throw new Error('Empty stories');
        }
        setLoading(false);
      })
      .catch(() => {
        // Fall back to legacy storybook_data.json
        fetch('/data/storybook_data.json')
          .then(res => res.json())
          .then(data => {
            setStories(data.stories?.map(s => ({
              id: s.id,
              title: s.title,
              passage: `${s.book} ${s.chapters || ''}`,
              chapters: s.chapters,
              sections: [{
                heading: s.title,
                verses: s.chapters || '',
                paragraphs: (s.narrative || '').split('\n\n').filter(p => p.trim())
              }]
            })) || []);
            // Show the list — let the reader choose
            setLoading(false);
          })
          .catch(err => {
            setError('Failed to load story content');
            setLoading(false);
          });
      });
  }, [currentBook, currentChapter]);

  const getVerseNumFromAnchor = (versesStr) => {
    if (!versesStr) return '';
    const match = versesStr.match(/(\d+)(?::(\d+))?/);
    if (match) return match[1] || '';
    return '';
  };

  if (loading) return (
    <div className="p-8 text-center animate-pulse opacity-50">
      <BookOpen size={32} className="mx-auto text-gold mb-3" />
      <p className="font-serif italic text-gold/60">Scribing the story...</p>
    </div>
  );

  if (error) return (
    <div className="p-8 text-center space-y-4">
      <p className="text-sm opacity-50 italic">{error}</p>
    </div>
  );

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
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-gold/20 flex items-center justify-center">
                <BookOpen className="text-gold" size={20} />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold">Story Companion</h3>
                <p className="text-[10px] uppercase tracking-widest opacity-40 font-bold">Narrative retellings</p>
              </div>
            </div>

            {stories.length === 0 ? (
              <div className="text-center py-12 opacity-50">
                <BookMarked size={40} className="mx-auto mb-3 text-gold" />
                <p className="font-serif italic">No stories available for this passage yet.</p>
                <p className="text-xs mt-2 opacity-60">Stories are being written...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {stories.map((story) => (
                  <motion.div
                    key={story.id}
                    onClick={() => setSelectedStory(story)}
                    className="p-4 rounded-xl border border-taupe/20 bg-white/50 dark:bg-black/20 hover:border-gold hover:bg-gold/[0.02] transition-all cursor-pointer group"
                    whileHover={{ x: 4 }}
                  >
                    <h4 className="font-serif font-bold group-hover:text-gold transition-colors">{story.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[9px] uppercase tracking-widest font-bold opacity-40">{story.passage}</span>
                      {story.sections && (
                        <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-gold/10 text-gold/60 font-bold">
                          {story.sections.length} {story.sections.length === 1 ? 'section' : 'sections'}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="reader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col h-full"
          >
            {/* Header */}
            <div className="h-12 px-4 border-b border-taupe/10 flex items-center justify-between sticky top-0 bg-parchment/90 dark:bg-midnight/90 backdrop-blur-sm z-10">
              <button
                onClick={() => setSelectedStory(null)}
                className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity"
              >
                <ArrowLeft size={12} /> Stories
              </button>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setFontSize(Math.max(12, fontSize - 2))}
                  className="p-1.5 hover:bg-gold/10 rounded-lg transition-colors"
                  title="Decrease font size"
                >
                  <Type size={12} />
                </button>
                <button
                  onClick={() => setFontSize(Math.min(24, fontSize + 2))}
                  className="p-1.5 hover:bg-gold/10 rounded-lg transition-colors"
                  title="Increase font size"
                >
                  <Type size={16} />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 pb-32 space-y-8 custom-scrollbar">
              {/* Story Header */}
              <header className="text-center space-y-4">
                <div className="inline-block px-3 py-0.5 border border-gold/30 text-gold text-[8px] font-bold uppercase tracking-widest rounded-full">
                  {selectedStory.passage || 'Scripture'}
                </div>
                <h2 className="font-serif text-2xl md:text-3xl font-bold leading-tight">
                  {selectedStory.title}
                </h2>
                <div className="w-16 h-px bg-gold/30 mx-auto" />
              </header>

              {/* Sections */}
              {selectedStory.sections && selectedStory.sections.map((section, sIdx) => (
                <motion.div
                  key={sIdx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: sIdx * 0.08 }}
                  className="space-y-4"
                >
                  {/* Section Heading */}
                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-taupe/10" />
                    <h3 className="font-serif text-lg font-bold text-gold/80">
                      {section.heading}
                    </h3>
                    <span className="h-px flex-1 bg-taupe/10" />
                  </div>

                  {/* Verse Anchor */}
                  {section.verses && (
                    <div className="flex justify-center">
                      <span className="text-[9px] font-mono font-bold tracking-tight px-2 py-0.5 rounded-full bg-gold/5 border border-gold/20 text-gold/60">
                        {section.verses}
                      </span>
                    </div>
                  )}

                  {/* Paragraphs */}
                  <div
                    className="font-serif leading-[1.9] opacity-85 space-y-5"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {section.paragraphs && section.paragraphs.map((para, pIdx) => (
                      <p key={pIdx} className="indent-0">
                        {para}
                      </p>
                    ))}
                  </div>
                </motion.div>
              ))}

              {/* Key Elements (legacy support) */}
              {selectedStory.key_visual_elements && selectedStory.key_visual_elements.length > 0 && (
                <div className="pt-8 border-t border-taupe/10 space-y-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
                    <Quote size={12} /> Key Elements
                  </h4>
                  <ul className="grid grid-cols-1 gap-2">
                    {selectedStory.key_visual_elements.map((elem, i) => (
                      <li key={i} className="text-[11px] opacity-70 flex items-start gap-2">
                        <span className="text-gold mt-0.5">•</span>
                        <span>{elem}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Verse Reference Notes */}
              <div className="pt-6 space-y-2">
                <div className="flex items-center gap-2 justify-center opacity-40">
                  <BookMarked size={10} />
                  <span className="text-[8px] uppercase tracking-widest font-bold">
                    Verse numbers are embedded in the narrative as superscript references
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StoryCompanion;
