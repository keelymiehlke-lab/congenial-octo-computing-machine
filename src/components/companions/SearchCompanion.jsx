import React, { useState } from 'react';
import { Search, Compass, BookOpen, MessageCircle, ArrowRight } from 'lucide-react';

const SearchCompanion = ({ currentBook, currentChapter }) => {
  const [query, setSearchQuery] = useState('');

  const mockResults = [
    { type: 'world', title: 'Logos in Greek philosophy', preview: 'The concept of the Word (Logos) was central to first-century thought...' },
    { type: 'story', title: 'The Voice in the Chaos', preview: 'Before time began, the Word already was. Not a whisper, but the voice of God...' },
    { type: 'community', title: 'Augustine on John 1:1', preview: 'In the beginning was the Word, and the Word was with God...' },
  ];

  return (
    <div className="flex flex-col h-full p-6">
      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gold" size={18} />
        <input 
          type="text"
          placeholder={`Search ${currentBook} ${currentChapter}...`}
          className="w-full pl-10 pr-4 py-3 bg-white/50 dark:bg-black/20 border-2 border-gold/10 rounded-2xl focus:outline-none focus:border-gold transition-all font-serif"
          value={query}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="space-y-6">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gold opacity-50">Connected to your current reading</h4>
        
        {mockResults.map((result, i) => (
          <div key={i} className="p-5 rounded-2xl bg-white/40 dark:bg-black/10 border border-taupe/10 hover:border-gold/30 transition-all cursor-pointer group shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              {result.type === 'world' && <Compass size={14} className="text-gold" />}
              {result.type === 'story' && <BookOpen size={14} className="text-gold" />}
              {result.type === 'community' && <MessageCircle size={14} className="text-gold" />}
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">{result.type}</span>
            </div>
            <h3 className="font-serif font-bold text-lg mb-1 group-hover:text-gold transition-colors">{result.title}</h3>
            <p className="text-xs opacity-60 line-clamp-2 leading-relaxed italic">{result.preview}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchCompanion;
