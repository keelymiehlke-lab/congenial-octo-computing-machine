import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TITLE_PAGE_SEEN_KEY = 'living_scroll_title_seen';

const TitlePage = ({ onEnter }) => {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleEnter = () => {
    setExiting(true);
    localStorage.setItem(TITLE_PAGE_SEEN_KEY, 'true');
    setTimeout(() => onEnter(), 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-parchment dark:bg-midnight overflow-hidden">
      {/* Ornamental border */}
      <div className="absolute inset-6 md:inset-12 border border-gold/10 rounded-3xl pointer-events-none" />
      <div className="absolute inset-8 md:inset-14 border border-gold/5 rounded-2xl pointer-events-none" />
      
      {/* Corner ornaments */}
      <div className="absolute top-8 left-8 md:top-14 md:left-14 w-8 h-8 border-t-2 border-l-2 border-gold/20 rounded-tl-lg" />
      <div className="absolute top-8 right-8 md:top-14 md:right-14 w-8 h-8 border-t-2 border-r-2 border-gold/20 rounded-tr-lg" />
      <div className="absolute bottom-8 left-8 md:bottom-14 md:left-14 w-8 h-8 border-b-2 border-l-2 border-gold/20 rounded-bl-lg" />
      <div className="absolute bottom-8 right-8 md:bottom-14 md:right-14 w-8 h-8 border-b-2 border-r-2 border-gold/20 rounded-br-lg" />

      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="text-center px-8 max-w-lg"
          >
            {/* Decorative rule */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '4rem' }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-px bg-gold/30 mx-auto mb-10"
            />

            {/* Title */}
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-charcoal dark:text-soft-white tracking-tight leading-tight">
              The Living Scroll
            </h1>

            {/* Subtitle */}
            <p className="font-serif text-base md:text-lg text-charcoal/60 dark:text-soft-white/60 mt-4 italic leading-relaxed">
              A Living Companion to God's Word
            </p>

            {/* Decorative rule */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '4rem' }}
              transition={{ duration: 1, delay: 1.2 }}
              className="h-px bg-gold/30 mx-auto mt-10 mb-8"
            />

            {/* Guiding verse */}
            <p className="text-sm text-charcoal/50 dark:text-soft-white/50 leading-relaxed font-serif italic max-w-xs mx-auto">
              "Read Scripture. Discover its world. Walk its story. Deepen your faith."
            </p>

            {/* Enter button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 2 }}
              onClick={handleEnter}
              className="mt-12 group relative inline-flex items-center gap-3 px-8 py-3.5 rounded-full 
                         border border-gold/30 text-gold hover:bg-gold hover:text-white 
                         transition-all duration-500 font-serif text-sm tracking-wide"
            >
              <span className="relative z-10">Open the Scroll</span>
              <span className="relative z-10 group-hover:translate-x-1 transition-transform">→</span>
            </motion.button>

            {/* Bottom attribution */}
            <p className="absolute bottom-8 left-0 right-0 text-[8px] uppercase tracking-[0.3em] text-charcoal/20 dark:text-soft-white/20 font-medium">
              Unfold the Story of God's Word
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exit overlay */}
      <AnimatePresence>
        {exiting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-parchment dark:bg-midnight z-20 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <p className="font-serif italic text-charcoal/40 dark:text-soft-white/40 text-lg">
                Opening the Scrolls...
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TitlePage;