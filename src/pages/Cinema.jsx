import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, Play, Pause, SkipBack, SkipForward, Maximize, Minimize,
  Volume2, VolumeX, BookOpen, Book, Quote, Map as MapIcon, Landmark, Heart, Sparkles,
  Film, Clock, Star, X, Info, Layers, Camera, Sun, Moon, Music, Type, Subtitles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Cinema = ({ profile }) => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [media, setMedia] = useState(null);
  const [loading, setLoading] = useState(true);

  // View state
  const [view, setView] = useState('landing'); // 'landing' | 'player'
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentScene, setCurrentScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const [progress, setProgress] = useState({});
  const controlsTimer = useRef(null);

  const [bookmarks, setBookmarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('the_living_scroll_cinema_bookmarks') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    Promise.all([
      fetch('/data/cinema_episodes.json').then(r => r.json()),
      fetch('/data/cinema_media.json').then(r => r.json()).catch(() => ({ scenes: {} })),
    ]).then(([epData, mediaData]) => {
      setData(epData);
      setMedia(mediaData);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // Load saved progress
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem('the_living_scroll_cinema_progress') || '{}');
      setProgress(p);
    } catch {}
  }, []);

  const saveProgress = useCallback((epId, sceneIdx) => {
    setProgress(prev => {
      const next = { ...prev, [epId]: { lastScene: sceneIdx, timestamp: Date.now() } };
      localStorage.setItem('the_living_scroll_cinema_progress', JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleBookmark = useCallback((epId) => {
    setBookmarks(prev => {
      const next = prev.includes(epId) ? prev.filter(id => id !== epId) : [...prev, epId];
      localStorage.setItem('the_living_scroll_cinema_bookmarks', JSON.stringify(next));
      return next;
    });
  }, []);

  const seasonMeta = useMemo(() => data?.seasons?.find(s => s.id === selectedSeason), [data, selectedSeason]);
  const episodes = useMemo(() => {
    const seasonEpIds = data?.seasons?.find(s => s.id === selectedSeason)?.episodes || [];
    const seasonMap = new Map(seasonEpIds.map((id, i) => [id, i + 1]));
    return (data?.episodes || [])
      .filter(e => seasonEpIds.includes(e.id))
      .sort((a, b) => (seasonMap.get(a.id) || 0) - (seasonMap.get(b.id) || 0));
  }, [data, selectedSeason]);

  const featured = useMemo(() => episodes.find(e => e.id === data?.featured) || episodes[0], [episodes, data]);

  const filteredEpisodes = useMemo(() => {
    if (!searchQuery) return episodes;
    const q = searchQuery.toLowerCase();
    return episodes.filter(e =>
      e.title.toLowerCase().includes(q) ||
      e.summary.toLowerCase().includes(q) ||
      e.era?.toLowerCase().includes(q)
    );
  }, [episodes, searchQuery]);

  // ── Player Logic ──
  const epScenes = useMemo(() => {
    if (!selectedEpisode || !media) return [];
    return media.scenes?.[selectedEpisode.id] || [];
  }, [selectedEpisode, media]);

  const currentSceneData = useMemo(() => epScenes[currentScene] || null, [epScenes, currentScene]);
  const totalScenes = epScenes.length;

  const openEpisode = useCallback((ep) => {
    setSelectedEpisode(ep);
    setCurrentScene(0);
    setShowInfo(false);
    setView('player');
  }, []);

  const closePlayer = useCallback(() => {
    setView('landing');
    setIsPlaying(false);
    setSelectedEpisode(null);
  }, []);

  const goToScene = useCallback((idx) => {
    const next = Math.max(0, Math.min(idx, totalScenes - 1));
    setCurrentScene(next);
    saveProgress(selectedEpisode?.id, next);
  }, [totalScenes, saveProgress, selectedEpisode]);

  const goNext = useCallback(() => goToScene(currentScene + 1), [goToScene, currentScene]);
  const goPrev = useCallback(() => goToScene(currentScene - 1), [goToScene, currentScene]);

  const togglePlay = useCallback(() => {
    setIsPlaying(p => !p);
  }, []);

  // Auto-advance timer
  useEffect(() => {
    if (!isPlaying || totalScenes === 0) return;
    const timer = setTimeout(() => {
      if (currentScene < totalScenes - 1) {
        goNext();
      } else {
        setIsPlaying(false);
      }
    }, 8000); // 8 seconds per scene
    return () => clearTimeout(timer);
  }, [isPlaying, currentScene, totalScenes, goNext]);

  // Auto-hide controls
  useEffect(() => {
    if (showControls && isPlaying) {
      clearTimeout(controlsTimer.current);
      controlsTimer.current = setTimeout(() => setShowControls(false), 3000);
    }
    return () => clearTimeout(controlsTimer.current);
  }, [showControls, isPlaying]);

  // ── Scene purpose badge colors ──
  const purposeConfig = {
    revelation: { label: 'God Revealed', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    conflict: { label: 'Conflict', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
    relationship: { label: 'Relationship', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    resolution: { label: 'Resolution', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    covenant: { label: 'Covenant', color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
    journey: { label: 'Journey', color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
    prophecy: { label: 'Prophecy', color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
    worship: { label: 'Worship', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
  };

  if (loading) return (
    <div className="min-h-screen bg-deep-navy flex items-center justify-center">
      <div className="text-gold animate-pulse font-serif text-2xl italic">Loading Cinema...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-deep-navy text-white font-sans transition-colors duration-300 overflow-hidden">
      {/* ════════════════════════════════════════════ */}
      {/* LANDING VIEW */}
      {/* ════════════════════════════════════════════ */}
      {view === 'landing' && (
        <div className="min-h-screen overflow-y-auto custom-scrollbar">
          {/* Header */}
          <header className="px-6 py-6 border-b border-white/10 flex items-center justify-between sticky top-0 bg-deep-navy/90 backdrop-blur-md z-30">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/50 hover:text-gold transition-colors font-bold uppercase tracking-widest text-xs">
                <ChevronLeft size={16} /> Back
              </button>
            </div>
            <div className="flex flex-col items-center">
              <h1 className="font-serif text-xl md:text-2xl font-bold tracking-tight">Living Scroll Cinema</h1>
              <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-bold">Biblical Storytelling</span>
            </div>
            <div className="w-20" />
          </header>

          <main className="max-w-6xl mx-auto p-6 md:p-10 space-y-8 pb-32">
            {/* Featured Episode */}
            {featured && (
              <div className="relative group cursor-pointer" onClick={() => openEpisode(featured)}>
                <div className="absolute -inset-1 bg-gradient-to-r from-gold/50 to-gold/20 rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-1000" />
                <div className="relative bg-gradient-to-br from-charcoal to-deep-navy p-8 md:p-12 rounded-[2rem] border-2 border-gold/30 shadow-xl overflow-hidden min-h-[280px]">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-3xl -mr-32 -mt-32" />
                  {featured.heroImage && (
                    <img src={featured.heroImage} alt={featured.title} className="absolute inset-0 w-full h-full object-cover opacity-20"
                      onError={(e) => { e.target.style.display = 'none' }} />
                  )}
                  <div className="relative z-10 flex flex-col md:flex-row items-start gap-8">
                    <div className="flex-1 space-y-4">
                      <span className="inline-block px-3 py-1 rounded-full bg-gold/20 text-gold text-[9px] font-bold uppercase tracking-widest border border-gold/30">Featured Episode</span>
                      <h2 className="font-serif text-3xl md:text-4xl font-bold text-white">{featured.title}</h2>
                      <p className="text-white/60 text-sm leading-relaxed">{featured.summary}</p>
                      <div className="flex flex-wrap items-center gap-4 text-white/40 text-[10px] font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1"><Clock size={12} /> {featured.runtime || `${featured.duration_seconds ? Math.round(featured.duration_seconds/60) : 8} min`}</span>
                        <span className="flex items-center gap-1"><Book size={12} /> {featured.scriptureReferences?.primary}</span>
                      </div>
                      <div className="flex items-center gap-2 font-bold uppercase tracking-widest text-xs text-gold group-hover:gap-4 transition-all">
                        <Play size={16} /> Watch Now
                      </div>
                    </div>
                    <div className="hidden md:flex w-24 h-24 rounded-2xl bg-gold/20 border-2 border-gold/30 items-center justify-center flex-shrink-0">
                      <Film size={40} className="text-gold" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Continue Watching */}
            {(() => {
              const inProgress = Object.entries(progress).filter(([_, p]) => p?.lastScene > 0);
              if (inProgress.length === 0) return null;
              return (
                <div className="space-y-3">
                  <p className="text-[8px] uppercase tracking-widest text-white/40 font-bold px-1">Continue Watching</p>
                  <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: 'thin' }}>
                    {inProgress.slice(0, 5).map(([epId, prog]) => {
                      const ep = episodes.find(e => e.id === epId);
                      const epScenes = media?.scenes?.[epId] || [];
                      if (!ep || epScenes.length === 0) return null;
                      const pct = Math.round(((prog.lastScene + 1) / epScenes.length) * 100);
                      return (
                        <button key={epId} onClick={() => openEpisode(ep)}
                          className="flex-shrink-0 w-48 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-gold/30 transition-all text-left"
                        >
                          <p className="text-[11px] font-bold truncate text-white/90">{ep.title}</p>
                          <div className="w-full h-1 rounded-full bg-white/10 mt-2 overflow-hidden">
                            <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                          </div>
                          <p className="text-[8px] text-white/40 mt-1">Scene {prog.lastScene + 1} of {epScenes.length}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* Search */}
            <div className="flex items-center gap-2 border border-white/20 rounded-full bg-white/5 px-4 py-2 max-w-md">
              <Film size={16} className="opacity-40" />
              <input type="text" placeholder="Search episodes..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="bg-transparent outline-none text-sm flex-1 text-white placeholder-white/30" />
              {searchQuery && <button onClick={() => setSearchQuery('')}><X size={14} className="opacity-40" /></button>}
            </div>

            {/* Season selector */}
            <div className="flex items-center gap-2">
              {data?.seasons?.map(season => (
                <button key={season.id} onClick={() => { setSelectedSeason(season.id); setSearchQuery(''); }}
                  className={`px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all ${selectedSeason === season.id ? 'bg-gold text-deep-navy shadow-md' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}
                >{season.title}</button>
              ))}
            </div>

            {/* Episode Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEpisodes.map(ep => {
                const isBookmarked = bookmarks.includes(ep.id);
                const epProgress = progress[ep.id];
                const epScenesCount = media?.scenes?.[ep.id]?.length || 0;
                const pct = epProgress && epScenesCount > 0 ? Math.round(((epProgress.lastScene + 1) / epScenesCount) * 100) : 0;
                return (
                  <button key={ep.id} onClick={() => openEpisode(ep)}
                    className="group relative text-left p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-gold/30 hover:bg-white/[0.08] transition-all shadow-sm overflow-hidden"
                  >
                    {ep.heroImage && (
                      <img src={ep.heroImage} alt={ep.title} className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-10 transition-opacity duration-500"
                        onError={(e) => { e.target.style.display = 'none' }} />
                    )}
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gold/20 text-gold">Ep. {ep.episodeNumber}</span>
                          <span className="text-[8px] text-white/40 font-mono">{epScenesCount} scenes</span>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); toggleBookmark(ep.id); }}
                          className={`p-1 rounded-full transition-colors ${isBookmarked ? 'text-gold' : 'opacity-0 group-hover:opacity-100 text-white/40'}`}
                        ><Star size={14} /></button>
                      </div>
                      <h3 className="font-serif text-lg font-bold text-white mb-1">{ep.title}</h3>
                      <p className="text-[10px] text-white/50 line-clamp-2 mb-3">{ep.summary}</p>
                      <div className="flex items-center gap-3 text-[8px] text-white/40 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1"><Clock size={10} /> {ep.runtime || `${epScenesCount * 8}s`}</span>
                        <span>{ep.era}</span>
                      </div>
                      {pct > 0 && (
                        <div className="mt-2 w-full h-1 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                        </div>
                      )}
                      <div className="mt-3 flex items-center gap-1 text-gold text-[8px] font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play size={12} /> Watch Episode
                      </div>
                    </div>
                  </button>
                );
              })}
              {filteredEpisodes.length === 0 && (
                <div className="col-span-full text-center py-12 text-white/40">
                  <Film size={40} className="mx-auto mb-3 text-gold/50" />
                  <p className="font-serif italic">No episodes match your search.</p>
                </div>
              )}
            </div>
          </main>
        </div>
      )}

      {/* ════════════════════════════════════════════ */}
      {/* CINEMATIC PLAYER */}
      {/* ════════════════════════════════════════════ */}
      {view === 'player' && selectedEpisode && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col"
          onMouseMove={() => { setShowControls(true); }}
          onMouseLeave={() => { if (isPlaying) setShowControls(false); }}
        >
          {/* ── Background gradient ── */}
          <div className="absolute inset-0 bg-gradient-to-b from-deep-navy/20 via-black to-black pointer-events-none" />

          {/* ── Scene Background (Visual placeholder) ── */}
          {currentSceneData && (
            <div className="absolute inset-0 flex items-center justify-center">
              {currentSceneData.illustration ? (
                <img src={currentSceneData.illustration} alt={currentSceneData.title}
                  className="w-full h-full object-cover opacity-30"
                  onError={(e) => { e.target.style.display = 'none' }} />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-deep-navy via-charcoal to-deep-navy" />
              )}
              {/* Cinematic vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40" />
            </div>
          )}

          {/* ── Top Controls (auto-hide) ── */}
          <AnimatePresence>
            {showControls && (
              <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/80 to-transparent px-6 py-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button onClick={closePlayer} className="flex items-center gap-2 text-white/60 hover:text-gold transition-colors text-xs font-bold uppercase tracking-widest">
                      <ChevronLeft size={16} /> Back
                    </button>
                    <span className="w-px h-4 bg-white/20" />
                    <span className="text-[10px] font-bold text-white/60">S{selectedEpisode.season} · E{selectedEpisode.episodeNumber}</span>
                    <span className="w-px h-4 bg-white/20" />
                    <span className="text-[10px] text-white/40 font-mono">{selectedEpisode.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setShowInfo(!showInfo)}
                      className={`p-2 rounded-full transition-colors ${showInfo ? 'text-gold bg-white/10' : 'text-white/60 hover:text-white'}`}
                    ><Info size={16} /></button>
                    <button onClick={() => toggleBookmark(selectedEpisode.id)}
                      className={`p-2 rounded-full transition-colors ${bookmarks.includes(selectedEpisode.id) ? 'text-gold' : 'text-white/60 hover:text-white'}`}
                    ><Star size={16} /></button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Scene Content ── */}
          <div className="flex-1 flex items-center justify-center relative z-10 px-4 md:px-16">
            <AnimatePresence mode="wait">
              {currentSceneData ? (
                <motion.div key={currentSceneData.scene_id || currentScene} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}
                  className="text-center max-w-3xl mx-auto space-y-6"
                >
                  {/* Scene counter */}
                  <div className="flex items-center justify-center gap-1.5">
                    {epScenes.slice(0, Math.min(15, totalScenes)).map((_, i) => (
                      <button key={i} onClick={() => goToScene(i)}
                        className={`h-1 rounded-full transition-all ${i === currentScene ? 'w-8 bg-gold' : i < currentScene ? 'w-3 bg-gold/40' : 'w-3 bg-white/20'}`}
                      />
                    ))}
                    {totalScenes > 15 && <span className="text-[9px] text-white/30 font-mono ml-1">+{totalScenes - 15}</span>}
                  </div>

                  {/* Purpose badge */}
                  <div className="flex items-center justify-center gap-2">
                    {currentSceneData.purpose && purposeConfig[currentSceneData.purpose] && (
                      <span className={`text-[8px] uppercase tracking-widest font-bold px-2.5 py-0.5 rounded-full border ${purposeConfig[currentSceneData.purpose].color} ${purposeConfig[currentSceneData.purpose].bg} ${purposeConfig[currentSceneData.purpose].border}`}>
                        {purposeConfig[currentSceneData.purpose].label}
                      </span>
                    )}
                    {currentSceneData.scriptureRef && (
                      <span className="text-[8px] font-bold uppercase tracking-wider text-gold/60">{currentSceneData.scriptureRef}</span>
                    )}
                  </div>

                  {/* Scene Title */}
                  <h2 className="font-serif text-2xl md:text-4xl lg:text-5xl font-bold text-white leading-tight">
                    {currentSceneData.title}
                  </h2>

                  {/* Narration */}
                  {(currentSceneData.narration || currentSceneData.atmosphere) && (
                    <p className="text-sm md:text-base text-white/70 leading-relaxed max-w-2xl mx-auto font-light">
                      {currentSceneData.narration || currentSceneData.atmosphere}
                    </p>
                  )}

                  {/* Dialogue */}
                  {currentSceneData.dialogue && (
                    <div className="mt-4 p-4 md:p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <p className="text-lg md:text-xl font-serif italic text-gold leading-relaxed">
                        "{currentSceneData.dialogue}"
                      </p>
                    </div>
                  )}

                  {/* Visual Description */}
                  {currentSceneData.visual && !currentSceneData.illustration && (
                    <p className="text-[10px] text-white/30 max-w-md mx-auto italic leading-relaxed">
                      {currentSceneData.visual}
                    </p>
                  )}
                </motion.div>
              ) : (
                <div className="text-center text-white/40">
                  <Film size={48} className="mx-auto mb-4 text-gold/40" />
                  <p className="font-serif text-xl italic">Scene content being prepared</p>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Info Panel (overlay) ── */}
          <AnimatePresence>
            {showInfo && selectedEpisode && (
              <motion.div initial={{ opacity: 0, x: 300 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 300 }}
                className="absolute top-0 right-0 bottom-0 w-80 md:w-96 z-30 bg-black/90 backdrop-blur-xl border-l border-white/10 p-6 overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-serif text-lg font-bold">{selectedEpisode.title}</h3>
                  <button onClick={() => setShowInfo(false)} className="text-white/40 hover:text-white"><X size={16} /></button>
                </div>
                <div className="space-y-4 text-sm text-white/70">
                  <p>{selectedEpisode.summary}</p>
                  <div className="grid grid-cols-2 gap-3 text-[10px]">
                    <div><span className="uppercase tracking-wider text-white/40 font-bold">Scripture</span><p className="text-white font-bold mt-0.5">{selectedEpisode.scriptureReferences?.primary}</p></div>
                    <div><span className="uppercase tracking-wider text-white/40 font-bold">Era</span><p className="text-white font-bold mt-0.5">{selectedEpisode.era}</p></div>
                    <div><span className="uppercase tracking-wider text-white/40 font-bold">Runtime</span><p className="text-white font-bold mt-0.5">{selectedEpisode.runtime || `${totalScenes * 8}s`}</p></div>
                    <div><span className="uppercase tracking-wider text-white/40 font-bold">Scenes</span><p className="text-white font-bold mt-0.5">{totalScenes}</p></div>
                  </div>
                  {selectedEpisode.characters?.length > 0 && (
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-white/40 font-bold">Characters</span>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {selectedEpisode.characters.map(c => (
                          <span key={c.id} className="px-2 py-0.5 bg-gold/20 text-gold text-[9px] font-bold rounded-full border border-gold/30">{c.name}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedEpisode.narrativeArc && (
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-white/40 font-bold">Narrative Arc</span>
                      <p className="text-white/70 mt-1 text-xs">{selectedEpisode.narrativeArc}</p>
                    </div>
                  )}
                  {/* Scene list */}
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-white/40 font-bold">Scenes ({totalScenes})</span>
                    <div className="space-y-1 mt-2">
                      {epScenes.map((s, i) => (
                        <button key={i} onClick={() => goToScene(i)}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-[10px] transition-all ${i === currentScene ? 'bg-gold/20 text-gold' : 'text-white/50 hover:bg-white/5'}`}
                        >{s.title}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Bottom Controls (auto-hide) ── */}
          <AnimatePresence>
            {showControls && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 to-transparent px-6 py-6"
              >
                {/* Progress bar */}
                <div className="flex items-center gap-3 mb-4 max-w-3xl mx-auto">
                  <span className="text-[10px] text-white/40 font-mono w-10 text-right">{currentScene + 1}</span>
                  <div className="flex-1 flex gap-0.5 h-1">
                    {epScenes.slice(0, Math.min(30, totalScenes)).map((_, i) => (
                      <button key={i} onClick={() => goToScene(i)}
                        className={`flex-1 rounded-full transition-all ${i === currentScene ? 'bg-gold h-1.5' : i < currentScene ? 'bg-gold/40 h-1' : 'bg-white/20 h-1'}`}
                      />
                    ))}
                    {totalScenes > 30 && <span className="text-[8px] text-white/30 ml-1 self-center">+{totalScenes - 30}</span>}
                  </div>
                  <span className="text-[10px] text-white/40 font-mono w-10">{totalScenes}</span>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center gap-4">
                  <button onClick={goPrev} disabled={currentScene === 0}
                    className="p-2 text-white/60 hover:text-white disabled:opacity-30 transition-all"
                  ><SkipBack size={20} /></button>
                  <button onClick={togglePlay}
                    className="p-4 rounded-full bg-gold text-deep-navy hover:bg-gold/90 hover:scale-105 active:scale-95 transition-all shadow-lg"
                  >{isPlaying ? <Pause size={24} /> : <Play size={24} />}</button>
                  <button onClick={goNext} disabled={currentScene >= totalScenes - 1}
                    className="p-2 text-white/60 hover:text-white disabled:opacity-30 transition-all"
                  ><SkipForward size={20} /></button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default Cinema;