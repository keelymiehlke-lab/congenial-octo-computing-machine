import React, { useState, useEffect } from 'react';
import { PenTool, Calendar, ChevronRight, StickyNote } from 'lucide-react';

const JourneyCompanion = ({ currentBook, currentChapter }) => {
  const [localNotes, setLocalNotes] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('canon_context_annotations');
    if (saved) {
      const annotations = JSON.parse(saved);
      // Filter notes for the current book/chapter
      const relevant = Object.entries(annotations)
        .filter(([key, val]) => key.startsWith(`${currentBook}-${currentChapter}-`) && val.note)
        .map(([key, val]) => ({
          verse: key.split('-').pop(),
          content: val.note,
          color: val.color
        }));
      setLocalNotes(relevant);
    }
  }, [currentBook, currentChapter]);

  return (
    <div className="flex flex-col h-full p-6">
      <div className="bg-gold/10 rounded-2xl p-6 border border-gold/20 mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold">
            <PenTool size={20} />
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg">My Reflections</h3>
            <p className="text-[10px] uppercase tracking-widest opacity-50 font-black">{currentBook} {currentChapter}</p>
          </div>
        </div>
        <p className="text-sm italic opacity-70 leading-relaxed font-serif">
          "The Word of God is living and active..." - record how He is speaking to you today.
        </p>
      </div>

      <div className="space-y-4">
        {localNotes.length > 0 ? (
          localNotes.map((note, i) => (
            <div key={i} className="p-5 rounded-2xl bg-white/40 dark:bg-black/10 border border-taupe/10 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] font-black px-2 py-0.5 bg-gold/20 text-gold rounded uppercase">Verse {note.verse}</span>
                <div className={`w-2 h-2 rounded-full bg-${note.color}-400`} />
              </div>
              <p className="text-sm font-serif leading-relaxed italic opacity-80">"{note.content}"</p>
            </div>
          ))
        ) : (
          <div className="py-12 text-center space-y-4 opacity-40">
            <StickyNote size={40} className="mx-auto" />
            <p className="text-sm font-serif italic">No reflections for this chapter yet.</p>
            <p className="text-[10px] uppercase tracking-widest font-bold">Select a verse to add a note</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JourneyCompanion;
