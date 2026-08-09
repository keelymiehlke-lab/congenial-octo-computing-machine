import React, { useState, useEffect } from 'react';
import {
  StickyNote,
  Highlighter,
  Trash2,
  Edit3,
  Plus,
  Check,
  X,
  BookOpen,
  Palette
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const HIGHLIGHT_COLORS = [
  { id: 'yellow', name: 'Yellow', bg: 'bg-yellow-200/70 dark:bg-yellow-900/50', border: 'border-yellow-400', dot: 'bg-yellow-400' },
  { id: 'green', name: 'Green', bg: 'bg-green-200/70 dark:bg-green-900/50', border: 'border-green-400', dot: 'bg-green-400' },
  { id: 'blue', name: 'Blue', bg: 'bg-blue-200/70 dark:bg-blue-900/50', border: 'border-blue-400', dot: 'bg-blue-400' },
  { id: 'pink', name: 'Pink', bg: 'bg-pink-200/70 dark:bg-pink-900/50', border: 'border-pink-400', dot: 'bg-pink-400' },
];

const NotesCompanion = ({ profile, currentBook, currentChapter }) => {
  const [activeTab, setActiveTab] = useState('notes');
  const [annotations, setAnnotations] = useState({});
  const [editingVerse, setEditingVerse] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [newNoteVerse, setNewNoteVerse] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');

  // Load annotations from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('canon_context_annotations');
    if (saved) setAnnotations(JSON.parse(saved));
  }, [currentBook, currentChapter]);

  // Filter annotations for the current passage
  const passageKey = `${currentBook}-${currentChapter}`;
  const passageAnnotations = Object.entries(annotations)
    .filter(([key]) => key.startsWith(passageKey))
    .map(([key, val]) => ({
      key,
      verse: key.split('-').pop(),
      ...val
    }))
    .sort((a, b) => parseInt(a.verse) - parseInt(b.verse));

  const passageNotes = passageAnnotations.filter(a => a.note);
  const passageHighlights = passageAnnotations.filter(a => a.color && !a.note);

  const saveAnnotations = (updated) => {
    setAnnotations(updated);
    localStorage.setItem('canon_context_annotations', JSON.stringify(updated));
  };

  const deleteAnnotation = (key) => {
    const updated = { ...annotations };
    delete updated[key];
    saveAnnotations(updated);
  };

  const startEdit = (key, content) => {
    setEditingVerse(key);
    setEditContent(content || '');
  };

  const saveEdit = (key) => {
    const updated = { ...annotations };
    updated[key] = { ...updated[key], note: editContent };
    saveAnnotations(updated);
    setEditingVerse(null);
    setEditContent('');
  };

  const addNote = () => {
    const verseNum = parseInt(newNoteVerse, 10);
    if (!verseNum || !newNoteContent.trim()) return;
    const key = `${currentBook}-${currentChapter}-${verseNum}`;
    const updated = { ...annotations };
    updated[key] = { ...(updated[key] || {}), note: newNoteContent.trim() };
    saveAnnotations(updated);
    setNewNoteVerse('');
    setNewNoteContent('');
  };

  const removeHighlight = (key) => {
    const updated = { ...annotations };
    if (updated[key]?.note) {
      // Keep the note, just remove the color
      updated[key] = { note: updated[key].note };
    } else {
      delete updated[key];
    }
    saveAnnotations(updated);
  };

  const getBookName = () => {
    if (!currentBook) return 'Scripture';
    return currentBook.toUpperCase();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b border-taupe/10 dark:border-soft-white/5">
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
            activeTab === 'notes'
              ? 'text-gold border-b-2 border-gold bg-gold/5'
              : 'opacity-40 hover:opacity-70'
          }`}
        >
          <StickyNote size={14} />
          Notes
        </button>
        <button
          onClick={() => setActiveTab('highlights')}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
            activeTab === 'highlights'
              ? 'text-gold border-b-2 border-gold bg-gold/5'
              : 'opacity-40 hover:opacity-70'
          }`}
        >
          <Palette size={14} />
          Highlights
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-5">
        <AnimatePresence mode="wait">
          {activeTab === 'notes' ? (
            <motion.div
              key="notes"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-5"
            >
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gold/20 flex items-center justify-center">
                  <StickyNote className="text-gold" size={20} />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold">Notes</h3>
                  <p className="text-[9px] uppercase tracking-widest opacity-40 font-bold">
                    {getBookName()} {currentChapter} — {passageNotes.length} note{passageNotes.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              {/* Add note form */}
              <div className="bg-white/40 dark:bg-black/20 rounded-2xl border border-taupe/10 p-4 space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-widest opacity-50">Add a note</h4>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    placeholder="Verse #"
                    value={newNoteVerse}
                    onChange={(e) => setNewNoteVerse(e.target.value)}
                    className="w-20 px-3 py-2 bg-white/80 dark:bg-black/30 border border-taupe/20 rounded-xl text-sm text-center font-bold focus:outline-none focus:border-gold/50"
                  />
                  <input
                    type="text"
                    placeholder="Your reflection..."
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    className="flex-1 px-3 py-2 bg-white/80 dark:bg-black/30 border border-taupe/20 rounded-xl text-sm focus:outline-none focus:border-gold/50"
                    onKeyDown={(e) => { if (e.key === 'Enter') addNote(); }}
                  />
                </div>
                <button
                  onClick={addNote}
                  disabled={!newNoteVerse || !newNoteContent.trim()}
                  className="w-full py-2 bg-gold text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gold/90 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Plus size={14} /> Add Note
                </button>
              </div>

              {/* Notes list */}
              {passageNotes.length === 0 ? (
                <div className="py-12 text-center space-y-3 opacity-40">
                  <StickyNote size={36} className="mx-auto" />
                  <p className="text-sm font-serif italic">No notes for this passage.</p>
                  <p className="text-[10px] uppercase tracking-widest font-bold">Select a verse or add one above</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {passageNotes.map((note) => (
                    <motion.div
                      key={note.key}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 rounded-2xl bg-white/50 dark:bg-black/10 border border-taupe/10 shadow-sm"
                    >
                      {editingVerse === note.key ? (
                        <div className="space-y-3">
                          <textarea
                            autoFocus
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full h-24 bg-white/80 dark:bg-black/30 border-2 border-gold/30 rounded-xl p-3 text-sm font-serif focus:outline-none focus:border-gold resize-none"
                          />
                          <div className="flex gap-2 justify-end">
                            <button onClick={() => setEditingVerse(null)} className="px-4 py-1.5 text-xs font-bold opacity-50 hover:opacity-100 transition-opacity">Cancel</button>
                            <button onClick={() => saveEdit(note.key)} className="px-4 py-1.5 bg-gold text-white rounded-xl text-xs font-bold hover:bg-gold/90 transition-all flex items-center gap-1"><Check size={12} /> Save</button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black px-2 py-0.5 bg-gold/20 text-gold rounded uppercase">Verse {note.verse}</span>
                              {note.color && <span className={`w-2 h-2 rounded-full ${HIGHLIGHT_COLORS.find(c => c.id === note.color)?.dot || 'bg-gold'}`} />}
                            </div>
                            <div className="flex gap-1">
                              <button onClick={() => startEdit(note.key, note.note)} className="p-1.5 hover:bg-gold/10 rounded-lg transition-colors opacity-30 hover:opacity-100">
                                <Edit3 size={14} />
                              </button>
                              <button onClick={() => deleteAnnotation(note.key)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors opacity-30 hover:opacity-100 text-red-500">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                          <p className="text-sm font-serif leading-relaxed italic opacity-80">"{note.note}"</p>
                        </>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}

              <p className="text-[8px] uppercase tracking-widest text-center opacity-30 pt-4">
                Notes are stored locally — coming to your account soon
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="highlights"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-5"
            >
              {/* Header */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gold/20 flex items-center justify-center">
                  <Palette className="text-gold" size={20} />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold">Highlights</h3>
                  <p className="text-[9px] uppercase tracking-widest opacity-40 font-bold">
                    {getBookName()} {currentChapter} — {passageHighlights.length} highlight{passageHighlights.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              {/* Color legend */}
              <div className="flex flex-wrap gap-2">
                {HIGHLIGHT_COLORS.map(c => (
                  <div key={c.id} className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-taupe/10 bg-white/30 dark:bg-black/10">
                    <span className={`w-3 h-3 rounded-full ${c.dot}`} />
                    <span className="text-[9px] font-bold uppercase tracking-wider opacity-60">{c.name}</span>
                  </div>
                ))}
              </div>

              {/* Highlights list */}
              {passageHighlights.length === 0 && passageNotes.filter(n => n.color).length === 0 ? (
                <div className="py-12 text-center space-y-3 opacity-40">
                  <Highlighter size={36} className="mx-auto" />
                  <p className="text-sm font-serif italic">No highlights in this passage.</p>
                  <p className="text-[10px] uppercase tracking-widest font-bold">Select verses in the reader to highlight them</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {[...passageHighlights, ...passageNotes.filter(n => n.color)].map((item) => {
                    const colorInfo = HIGHLIGHT_COLORS.find(c => c.id === item.color);
                    return (
                      <motion.div
                        key={item.key}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`flex items-center justify-between p-3 rounded-xl border-l-4 ${colorInfo?.border || 'border-gold'} ${colorInfo?.bg || 'bg-gold/5'}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-black px-1.5 py-0.5 bg-white/50 dark:bg-black/30 rounded uppercase">v.{item.verse}</span>
                          <div>
                            {item.note ? (
                              <p className="text-xs font-serif italic opacity-70 line-clamp-1">{item.note}</p>
                            ) : (
                              <span className="text-[10px] uppercase tracking-wider opacity-50">Highlighted</span>
                            )}
                          </div>
                        </div>
                        <button onClick={() => removeHighlight(item.key)} className="p-1 hover:bg-white/50 dark:hover:bg-black/30 rounded transition-colors opacity-30 hover:opacity-100 text-red-500">
                          <Trash2 size={12} />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              <p className="text-[8px] uppercase tracking-widest text-center opacity-30 pt-4">
                Select verses in the reader and choose a color from the toolbar
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default NotesCompanion;