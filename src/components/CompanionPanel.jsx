import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { COMPANIONS } from './CompanionDock';

const CompanionPanel = ({ activeCompanion, onClose, children }) => {
  const companion = COMPANIONS.find(c => c.id === activeCompanion);
  
  if (!companion) return null;

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="w-full md:w-[450px] lg:w-[550px] h-screen bg-parchment dark:bg-midnight border-l border-taupe/20 dark:border-soft-white/10 flex flex-col z-30 shadow-2xl overflow-hidden bible-texture"
    >
      {/* Panel Header */}
      <div className="px-6 py-6 border-b border-taupe/10 dark:border-soft-white/5 flex items-center justify-between bg-gold/5">
        <div className="flex flex-col">
          <h2 className="font-serif text-2xl font-bold text-charcoal dark:text-soft-white">
            {companion.title}
          </h2>
          <p className="text-[10px] uppercase tracking-[0.2em] text-gold font-black mt-1">
            {companion.question}
          </p>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-gold/10 rounded-full transition-colors"
        >
          <X size={24} className="text-charcoal/40 dark:text-soft-white/40" />
        </button>
      </div>

      {/* Panel Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {children}
      </div>
    </motion.div>
  );
};

export default CompanionPanel;
