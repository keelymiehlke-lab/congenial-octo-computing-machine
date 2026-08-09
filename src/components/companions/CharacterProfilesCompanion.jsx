import React, { useState, useEffect } from 'react';
import {
  User,
  ArrowLeft,
  Type,
  Quote,
  BookMarked,
  MapPin,
  Heart,
  BookOpen,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CharacterProfilesCompanion = ({ profile, currentBook, currentChapter }) => {
  const [characters, setCharacters] = useState([]);
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [fontSize, setFontSize] = useState(16);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/data/character_profiles.json')
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => {
        const all = data.characters || [];
        // Filter by current book, fall back to showing all if no matches
        const filtered = all.filter(c =>
          c.book?.toLowerCase() === (currentBook || '').toLowerCase()
        );
        setCharacters(filtered.length > 0 ? filtered : all);
        setLoading(false);
      })
      .catch(err => {
        // Fall back — show empty rather than error on fetch fail
        setCharacters([]);
        setLoading(false);
      });
  }, [currentBook, currentChapter]);

  if (loading) return (
    <div className="p-8 text-center animate-pulse opacity-50">
      <BookOpen size={32} className="mx-auto text-gold mb-3" />
      <p className="font-serif italic text-gold/60">Scribing the profile...</p>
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
        {!selectedCharacter ? (
          /* ─── List View ─── */
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 space-y-6"
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-gold/20 flex items-center justify-center">
                <User className="text-gold" size={20} />
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold">Character Profiles</h3>
                <p className="text-[10px] uppercase tracking-widest opacity-40 font-bold">People of the Bible</p>
              </div>
            </div>

            {characters.length === 0 ? (
              /* Empty State */
              <div className="text-center py-12 opacity-50">
                <Users size={40} className="mx-auto mb-3 text-gold" />
                <p className="font-serif italic">No profiles yet.</p>
                <p className="text-xs mt-2 opacity-60">Profiles are being written...</p>
              </div>
            ) : (
              /* Character List */
              <div className="space-y-3">
                {characters.map((character) => (
                  <motion.div
                    key={character.id}
                    onClick={() => setSelectedCharacter(character)}
                    className="p-4 rounded-xl border border-taupe/20 bg-white/50 dark:bg-black/20 hover:border-gold hover:bg-gold/[0.02] transition-all cursor-pointer group"
                    whileHover={{ x: 4 }}
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar initial */}
                      <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="font-serif font-bold text-gold text-sm">
                          {character.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-serif font-bold group-hover:text-gold transition-colors">
                            {character.name}
                          </h4>
                          {/* Role badge as small uppercase pill */}
                          {character.role && (
                            <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-gold/10 text-gold/60 font-bold uppercase tracking-wider whitespace-nowrap">
                              {character.role}
                            </span>
                          )}
                        </div>
                        {/* Key verse reference */}
                        {character.keyVerse && (
                          <div className="flex items-center gap-1 mt-1">
                            <Quote size={8} className="text-gold/40" />
                            <span className="text-[9px] font-mono opacity-40 font-bold">
                              {character.keyVerse}
                            </span>
                          </div>
                        )}
                        {/* First 1-2 sentences of summary */}
                        {character.summary && (
                          <p className="text-xs opacity-60 mt-1.5 leading-relaxed line-clamp-2 font-serif italic">
                            {character.summary}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          /* ─── Detail View ─── */
          <motion.div
            key="reader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col h-full"
          >
            {/* Sticky Header with back button and font controls */}
            <div className="h-12 px-4 border-b border-taupe/10 flex items-center justify-between sticky top-0 bg-parchment/90 dark:bg-midnight/90 backdrop-blur-sm z-10">
              <button
                onClick={() => setSelectedCharacter(null)}
                className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity"
              >
                <ArrowLeft size={12} /> Profiles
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

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 pb-32 space-y-8 custom-scrollbar">
              {/* Hero Section */}
              <header className="text-center space-y-4">
                {/* Avatar */}
                <div className="w-20 h-20 rounded-full bg-gold/10 mx-auto flex items-center justify-center border-2 border-gold/20">
                  <span className="font-serif font-bold text-gold text-3xl">
                    {selectedCharacter.name.charAt(0)}
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="font-serif text-2xl md:text-3xl font-bold leading-tight">
                    {selectedCharacter.name}
                  </h2>
                  {/* "Also known as" line */}
                  {selectedCharacter.alsoKnownAs?.length > 0 && (
                    <p className="text-xs opacity-50 italic">
                      Also known as: {selectedCharacter.alsoKnownAs.join(', ')}
                    </p>
                  )}
                  {/* Role badge */}
                  <div className="inline-block px-3 py-0.5 border border-gold/30 text-gold text-[8px] font-bold uppercase tracking-widest rounded-full">
                    {selectedCharacter.role}
                  </div>
                </div>
                <div className="w-16 h-px bg-gold/30 mx-auto" />
              </header>

              {/* Key Verse as styled block quote */}
              {selectedCharacter.keyVerse && (
                <div className="bg-gold/5 border-l-4 border-gold rounded-r-xl p-4 md:p-6">
                  <div className="flex items-start gap-3">
                    <Quote size={20} className="text-gold/40 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-serif italic text-sm md:text-base leading-relaxed opacity-80">
                        {selectedCharacter.keyVerse}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gold/60 mt-2 font-sans">
                        Key Verse
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Narrative */}
              <div
                className="font-serif leading-[1.9] opacity-85 space-y-5"
                style={{ fontSize: `${fontSize}px` }}
              >
                {selectedCharacter.narrative?.split('\n\n').filter(p => p.trim()).map((para, pIdx) => (
                  <p key={pIdx} className="indent-0 leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>

              {/* Timeline Section — event name | reference | age */}
              {selectedCharacter.timeline?.length > 0 && (
                <div className="pt-6 border-t border-taupe/10 space-y-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
                    <BookMarked size={12} /> Timeline
                  </h4>
                  <div className="space-y-2">
                    {selectedCharacter.timeline.map((event, i) => (
                      <div key={i} className="flex items-baseline gap-2 text-xs py-1.5 border-b border-taupe/5 last:border-0">
                        <span className="font-bold">{event.event}</span>
                        <span className="text-[9px] font-mono opacity-40">|</span>
                        <span className="text-[9px] font-mono opacity-50">{event.reference}</span>
                        {event.age && event.age !== 'unknown' && (
                          <>
                            <span className="text-[9px] font-mono opacity-40">|</span>
                            <span className="text-[9px] font-mono opacity-40">Age {event.age}</span>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Family Section — compact list of relationships */}
              {selectedCharacter.family && (
                <div className="pt-6 border-t border-taupe/10 space-y-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
                    <Heart size={12} /> Family
                  </h4>
                  <div className="space-y-1.5 text-xs">
                    {selectedCharacter.family.father && (
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] uppercase tracking-wider font-bold opacity-40 w-16">Father</span>
                        <span className="font-serif font-bold">{selectedCharacter.family.father}</span>
                      </div>
                    )}
                    {selectedCharacter.family.mother && (
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] uppercase tracking-wider font-bold opacity-40 w-16">Mother</span>
                        <span className="font-serif font-bold">{selectedCharacter.family.mother}</span>
                      </div>
                    )}
                    {selectedCharacter.family.spouse && (
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] uppercase tracking-wider font-bold opacity-40 w-16">Spouse</span>
                        <span className="font-serif font-bold">{selectedCharacter.family.spouse}</span>
                      </div>
                    )}
                    {selectedCharacter.family.children?.length > 0 && (
                      <div className="flex items-baseline gap-2">
                        <span className="text-[9px] uppercase tracking-wider font-bold opacity-40 w-16 shrink-0">Children</span>
                        <span className="font-serif">{selectedCharacter.family.children.join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Locations */}
              {selectedCharacter.locations?.length > 0 && (
                <div className="pt-6 border-t border-taupe/10 space-y-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
                    <MapPin size={12} /> Locations
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCharacter.locations.map((loc, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2.5 py-1 rounded-full bg-gold/5 border border-gold/20 text-gold/70 font-bold tracking-tight"
                      >
                        {loc}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Themes Section — gold-outlined pills */}
              {selectedCharacter.themes?.length > 0 && (
                <div className="pt-6 border-t border-taupe/10 space-y-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 flex items-center gap-2">
                    <BookOpen size={12} /> Themes
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCharacter.themes.map((theme, i) => (
                      <span
                        key={i}
                        className="text-[9px] px-2 py-0.5 rounded-full border border-gold/20 text-gold/60 font-bold uppercase tracking-wider"
                      >
                        {theme}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Passages reference */}
              {selectedCharacter.keyPassages && (
                <div className="pt-6 space-y-2">
                  <div className="flex items-center gap-2 justify-center opacity-40">
                    <BookMarked size={10} />
                    <span className="text-[8px] uppercase tracking-widest font-bold">
                      Key Passages: {selectedCharacter.keyPassages}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CharacterProfilesCompanion;
