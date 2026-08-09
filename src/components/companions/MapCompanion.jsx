import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  MapPin, Info, Book, Compass, Route, X, ChevronDown, Clock, Landmark, Camera, Globe, Flag, Footprints, Navigation, Layers, Search, User, Map as MapIcon, Clock3, Sparkles, ChevronLeft, ChevronRight, ArrowRight, ScrollText, TreePine
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// ── Exploration Modes ──
const EXPLORE_MODES = [
  { id: 'journey', label: 'Journey', icon: Route, desc: 'Follow biblical routes' },
  { id: 'person', label: 'Person', icon: User, desc: 'By biblical characters' },
  { id: 'place', label: 'Place', icon: MapPin, desc: 'Single-location deep dive' },
  { id: 'period', label: 'Time Period', icon: Clock3, desc: 'By historical era' },
  { id: 'free', label: 'Free Explore', icon: Sparkles, desc: 'All markers visible' },
];

// ── Journey Routes ──
const JOURNEY_ROUTES = {
  abraham: {
    id: 'abraham', name: "Abraham's Journey", color: '#D4AF37', emoji: '🌟',
    subtitle: 'From Ur to the Promised Land', book: 'Genesis', chapters: '11–25',
    stopIds: ['ur', 'haran', 'shechem', 'bethel', 'hebron', 'gerar', 'beersheba', 'moriah'],
    icon: '🌟',
  },
  jacob: {
    id: 'jacob', name: "Jacob's Journey", color: '#2ECC71', emoji: '🌿',
    subtitle: 'From Beersheba to Peniel and Back', book: 'Genesis', chapters: '28–35',
    stopIds: ['beersheba', 'bethel', 'jabbok_peniel', 'shechem', 'hebron'],
    icon: '🌿',
  },
  exodus: {
    id: 'exodus', name: 'Exodus Route', color: '#C0392B', emoji: '🔥',
    subtitle: 'From Egypt to Mount Sinai', book: 'Exodus', chapters: '12–19',
    stopIds: ['egypt_goshen', 'wilderness_param', 'moriah'],
    icon: '🔥',
  },
};

const HISTORICAL_PERIODS = [
  { id: 'patriarchal', label: 'Patriarchal', dateRange: '2000–1500 BC', color: '#8B6914', icon: '🌅', desc: 'Abraham, Isaac, Jacob — the founding families' },
  { id: 'exodus', label: 'Exodus / Conquest', dateRange: '1500–1200 BC', color: '#C0392B', icon: '🔥', desc: 'Moses, Joshua, the Promised Land' },
  { id: 'monarchy', label: 'Monarchy', dateRange: '1050–586 BC', color: '#2E86C1', icon: '👑', desc: 'Saul, David, Solomon — the united kingdom' },
  { id: 'exilic', label: 'Exilic / Post-Exilic', dateRange: '586–400 BC', color: '#7F8C8D', icon: '📜', desc: 'Babylonian exile, return, rebuilding' },
  { id: 'roman', label: 'Roman Period', dateRange: '63 BC–AD 476', color: '#E74C3C', icon: '🏛️', desc: 'Roman rule, Herodian dynasty, Jesus' },
];



// Narrative hooks for each journey
const journeyDescriptions = {
  abraham: "At seventy-five years old, Abraham received a call that would change everything. He left behind his country, his people, and his father's household to journey to a land he had never seen. His steps trace the foundation of faith itself.",
  jacob: "Jacob fled his home as a fugitive, carrying nothing but a birthright he had seized and a brother who wanted him dead. But on a lonely night with a stone for a pillow, he met God.",
  exodus: "For four hundred years, Israel cried out in slavery. Then God answered with fire, with water, and with a pillar of cloud. The Exodus is the birth of a nation.",
};

const TYPE_COLORS = {
  biblical_land: { color: '#2ECC71', label: 'Biblical Land' },
  mesopotamian_city: { color: '#E67E22', label: 'Mesopotamian City' },
  canaanite_city: { color: '#9B59B6', label: 'Canaanite City' },
  holy_city: { color: '#F1C40F', label: 'Holy City' },
  nation: { color: '#3498DB', label: 'Nation' },
  mountain: { color: '#7F8C8D', label: 'Mountain' },
  assyrian_city: { color: '#E74C3C', label: 'Assyrian City' },
  syrian_city: { color: '#1ABC9C', label: 'Syrian City' },
  galilean_city: { color: '#2ECC71', label: 'Galilean City' },
  judean_city: { color: '#E67E22', label: 'Judean City' },
  greek_city: { color: '#3498DB', label: 'Greek City' },
  asian_city: { color: '#9B59B6', label: 'Asian City' },
  imperial_city: { color: '#E74C3C', label: 'Imperial City' },
};

function createIcon(bgColor, text, size = 30, extraClass = '') {
  const s = `${size}px`;
  return L.divIcon({
    className: '',
    html: `<div style="width:${s};height:${s};background:${bgColor};border:3px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:11px;color:white;font-weight:bold;cursor:pointer;${extraClass}">${text}</div>`,
    iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2 - 2],
  });
}

function MapBoundsFitter({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 1) {
      try { map.fitBounds(bounds, { padding: [40, 40] }); } catch (e) {}
    }
  }, [bounds, map]);
  return null;
}

function getCoords(loc) {
  if (loc.latitude != null && loc.longitude != null) return [loc.latitude, loc.longitude];
  if (loc.coordinates && Array.isArray(loc.coordinates) && loc.coordinates.length >= 2) return [loc.coordinates[0], loc.coordinates[1]];
  return null;
}

// ── Fuzzy location name → id matching ──
function buildLocationMatcher(locations) {
  const map = {};
  locations.forEach(l => {
    map[l.name.toLowerCase()] = l.id;
    if (l.ancientName) map[l.ancientName.toLowerCase()] = l.id;
    // Add word parts
    const parts = l.name.toLowerCase().split(/[\s,()/]+/).filter(Boolean);
    parts.forEach(p => { if (p.length > 2) map[p] = l.id; });
    if (l.ancientName) {
      const ancParts = l.ancientName.toLowerCase().split(/[\s,()/]+/).filter(Boolean);
      ancParts.forEach(p => { if (p.length > 2) map[p] = l.id; });
    }
  });
  return (name) => {
    if (!name) return null;
    const key = name.toLowerCase().trim();
    if (map[key]) return map[key];
    // Substring matching
    for (const [k, id] of Object.entries(map)) {
      if (key.includes(k) || k.includes(key)) return id;
    }
    return null;
  };
}

const MapCompanion = ({ profile, currentBook, currentChapter }) => {
  const [locations, setLocations] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mode
  const [exploreMode, setExploreMode] = useState('journey');

  // Selection state
  const [selectedJourneyId, setSelectedJourneyId] = useState(null);
  const [selectedPersonId, setSelectedPersonId] = useState(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);
  const [selectedPeriodId, setSelectedPeriodId] = useState(null);

  // Navigation state
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [stopView, setStopView] = useState('scripture');
  const [journeyPhase, setJourneyPhase] = useState('intro');
  const [selectedLoc, setSelectedLoc] = useState(null);

  const locationsById = useMemo(() => {
    const map = {};
    locations.forEach(l => { map[l.id] = l; });
    return map;
  }, [locations]);

  const matchLocation = useMemo(() => buildLocationMatcher(locations), [locations]);

  useEffect(() => {
    Promise.all([
      fetch('/data/map_locations.json').then(r => r.json().catch(() => ({ locations: [] }))),
      fetch('/data/character_profiles.json').then(r => r.json().catch(() => ({ characters: [] }))),
    ]).then(([mapData, charData]) => {
      setLocations(mapData.locations || []);
      setCharacters(charData.characters || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // ── Derived data per mode ──

  // Journey mode
  const selectedJourney = useMemo(() => JOURNEY_ROUTES[selectedJourneyId], [selectedJourneyId]);
  const journeyStops = useMemo(() => {
    if (!selectedJourney) return [];
    return selectedJourney.stopIds.map((id, i) => ({
      ...locationsById[id],
      stopIndex: i,
      stopNumber: i + 1,
    })).filter(s => s !== undefined);
  }, [selectedJourney, locationsById]);

  // Person mode
  const selectedPerson = useMemo(() => {
    if (!selectedPersonId) return null;
    return characters.find(c => c.id === selectedPersonId) || null;
  }, [selectedPersonId, characters]);

  const personStops = useMemo(() => {
    if (!selectedPerson || !selectedPerson.locations) return [];
    const matchedIds = new Set();
    selectedPerson.locations.forEach(locName => {
      const id = matchLocation(locName);
      if (id) matchedIds.add(id);
    });
    const stops = [...matchedIds].map(id => locationsById[id]).filter(Boolean);
    // Deduplicate by id
    const seen = new Set();
    return stops.filter(s => { if (seen.has(s.id)) return false; seen.add(s.id); return true; });
  }, [selectedPerson, locationsById, matchLocation]);

  // Place mode
  const selectedPlace = useMemo(() => {
    if (!selectedPlaceId) return null;
    return locationsById[selectedPlaceId] || null;
  }, [selectedPlaceId, locationsById]);

  // Period mode
  const periodLocations = useMemo(() => {
    // All locations are relevant to some period; show all
    return locations;
  }, [locations]);

  // ── Route polyline for journey mode ──
  const routePoints = useMemo(() => {
    if (!journeyStops.length) return [];
    return journeyStops.map(s => getCoords(s)).filter(Boolean);
  }, [journeyStops]);

  const routeBounds = useMemo(() => {
    const pts = routePoints;
    if (pts.length < 2) return null;
    const lats = pts.map(p => p[0]);
    const lngs = pts.map(p => p[1]);
    return [[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]];
  }, [routePoints]);

  // ── Current stop (for detail panel) ──
  const currentStop = useMemo(() => {
    if (selectedLoc) return selectedLoc;
    if (exploreMode === 'journey' && journeyStops[currentStopIndex]) return journeyStops[currentStopIndex];
    if (exploreMode === 'person' && personStops[currentStopIndex]) return personStops[currentStopIndex];
    if (exploreMode === 'place' && selectedPlace) return selectedPlace;
    return null;
  }, [selectedLoc, exploreMode, journeyStops, currentStopIndex, personStops, selectedPlace]);

  const totalStops = useMemo(() => {
    if (exploreMode === 'journey') return journeyStops.length;
    if (exploreMode === 'person') return personStops.length;
    return 1;
  }, [exploreMode, journeyStops, personStops]);

  // ── Handlers ──
  const handleMarkerClick = useCallback((loc) => {
    setSelectedLoc(loc);
    // Sync stop index if in journey or person mode
    if (exploreMode === 'journey') {
      const idx = journeyStops.findIndex(s => s.id === loc.id);
      if (idx >= 0) setCurrentStopIndex(idx);
    }
    if (exploreMode === 'person') {
      const idx = personStops.findIndex(s => s.id === loc.id);
      if (idx >= 0) setCurrentStopIndex(idx);
    }
  }, [exploreMode, journeyStops, personStops]);

  const handleSelectJourney = useCallback((id) => {
    setSelectedJourneyId(id);
    setJourneyPhase('intro');
    setCurrentStopIndex(0);
    setSelectedLoc(null);
  }, []);

  const handleSelectPerson = useCallback((id) => {
    setSelectedPersonId(id);
    setCurrentStopIndex(0);
    setSelectedLoc(null);
  }, []);

  const handleSelectPlace = useCallback((id) => {
    setSelectedPlaceId(id);
    setSelectedLoc(null);
  }, []);

  const handleSelectPeriod = useCallback((id) => {
    setSelectedPeriodId(id === selectedPeriodId ? null : id);
    setSelectedLoc(null);
  }, [selectedPeriodId]);

  const handleBack = useCallback(() => {
    setSelectedJourneyId(null);
    setSelectedPersonId(null);
    setSelectedPlaceId(null);
    setSelectedPeriodId(null);
    setCurrentStopIndex(0);
    setSelectedLoc(null);
  }, []);

  const handlePrev = useCallback(() => {
    if (journeyPhase === 'stops') {
      setCurrentStopIndex(i => Math.max(0, i - 1));
    } else if (journeyPhase === 'conclusion') {
      setJourneyPhase('stops');
      setCurrentStopIndex(totalStops - 1);
    }
    setSelectedLoc(null);
  }, [journeyPhase, totalStops]);

  const handleNext = useCallback(() => {
    if (journeyPhase === 'intro') {
      setJourneyPhase('stops');
      setCurrentStopIndex(0);
    } else if (currentStopIndex >= totalStops - 1) {
      setJourneyPhase('conclusion');
    } else {
      setCurrentStopIndex(i => i + 1);
    }
    setSelectedLoc(null);
  }, [journeyPhase, currentStopIndex, totalStops]);

  // ── Has a specific selection been made (showing detail)? ──
  // Free Explore is treated as "always having a selection" so the map renders immediately
  const hasSelection = selectedJourneyId || selectedPersonId || selectedPlaceId || selectedPeriodId || exploreMode === 'free';

  if (loading) return (
    <div className="p-8 text-center animate-pulse opacity-50">
      <Compass size={32} className="mx-auto text-gold mb-3" />
      <p className="font-serif italic text-gold/60">Loading map data...</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* ── Mode Selector (5 pill buttons) ── */}
      <div className="flex bg-taupe/10 p-0.5 m-3 rounded-lg">
        {EXPLORE_MODES.map(mode => {
          const isActive = exploreMode === mode.id;
          const Icon = mode.icon;
          return (
            <button key={mode.id} onClick={() => { setExploreMode(mode.id); handleBack(); }}
              className={`flex-1 py-1.5 rounded-md text-[7px] font-bold uppercase tracking-widest transition-all flex flex-col items-center gap-0.5 ${
                isActive ? 'bg-gold text-white shadow-md' : 'opacity-50 hover:opacity-80'
              }`} title={mode.desc}
            ><Icon size={11} /><span className="truncate">{mode.label}</span></button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-3"
        style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {/* ── SELECTION VIEW (card grid) ── */}
        {!hasSelection && exploreMode === 'journey' && (
          <div className="space-y-2">
            <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1">Choose a journey</p>
            <div className="grid grid-cols-1 gap-2">
              {Object.values(JOURNEY_ROUTES).map(j => (
                <button key={j.id} onClick={() => handleSelectJourney(j.id)}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-black/20 border border-taupe/10 hover:border-gold/30 hover:bg-gold/[0.02] transition-all text-left"
                >
                  <span className="text-xl">{j.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold">{j.name}</span>
                      <span className="px-1.5 py-0.5 text-[7px] font-mono bg-gold/10 rounded-full text-gold">{j.stopIds.length} stops</span>
                    </div>
                    <p className="text-[9px] opacity-50 mt-0.5">{j.subtitle}</p>
                    <p className="text-[7px] opacity-30 font-mono mt-0.5">{j.book} {j.chapters}</p>
                  </div>
                  <ArrowRight size={14} className="opacity-30" />
                </button>
              ))}
            </div>
          </div>
        )}

        {!hasSelection && exploreMode === 'person' && (
          <div className="space-y-2">
            <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1">Choose a character</p>
            <div className="grid grid-cols-1 gap-2">
              {characters.filter(c => c.locations && c.locations.length > 0).map(c => {
                const matchedLocs = c.locations.map(l => matchLocation(l)).filter(Boolean);
                if (matchedLocs.length === 0) return null;
                return (
                  <button key={c.id} onClick={() => handleSelectPerson(c.id)}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-black/20 border border-taupe/10 hover:border-gold/30 hover:bg-gold/[0.02] transition-all text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-[13px] font-bold text-gold flex-shrink-0">
                      {c.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold">{c.name}</span>
                        <span className="px-1.5 py-0.5 text-[7px] font-mono bg-gold/10 rounded-full text-gold">{matchedLocs.length} locations</span>
                      </div>
                      <p className="text-[9px] opacity-50 mt-0.5 truncate">{c.role}</p>
                    </div>
                    <ArrowRight size={14} className="opacity-30" />
                  </button>
                );
              }).filter(Boolean)}
            </div>
          </div>
        )}

        {!hasSelection && exploreMode === 'place' && (
          <div className="space-y-2">
            <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1">Choose a location</p>
            <div className="grid grid-cols-1 gap-2">
              {locations.map(l => (
                <button key={l.id} onClick={() => handleSelectPlace(l.id)}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-black/20 border border-taupe/10 hover:border-gold/30 hover:bg-gold/[0.02] transition-all text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                    <MapPin size={14} className="text-gold" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold">{l.ancientName || l.name}</span>
                    </div>
                    <p className="text-[9px] opacity-50 mt-0.5">{l.region}{l.modernCountry ? ` — ${l.modernCountry}` : ''}</p>
                  </div>
                  <ArrowRight size={14} className="opacity-30" />
                </button>
              ))}
            </div>
          </div>
        )}

        {!hasSelection && exploreMode === 'period' && (
          <div className="space-y-2">
            <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1">Choose a time period</p>
            <div className="grid grid-cols-1 gap-2">
              {HISTORICAL_PERIODS.map(p => (
                <button key={p.id} onClick={() => handleSelectPeriod(p.id)}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/60 dark:bg-black/20 border border-taupe/10 hover:border-gold/30 hover:bg-gold/[0.02] transition-all text-left"
                >
                  <span className="text-xl">{p.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold">{p.label}</span>
                      <span className="px-1.5 py-0.5 text-[7px] font-mono bg-gold/10 rounded-full text-gold">{p.dateRange}</span>
                    </div>
                    <p className="text-[9px] opacity-50 mt-0.5">{p.desc}</p>
                  </div>
                  <ArrowRight size={14} className="opacity-30" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── DETAIL VIEW (after selection) ── */}
        {hasSelection && (
          <>
            {/* Back button — not needed for Free Explore since the map is always live */}
            {exploreMode !== 'free' && (
              <button onClick={handleBack}
                className="flex items-center gap-1 text-[8px] uppercase tracking-widest font-bold opacity-40 hover:opacity-80 transition-all mb-2"
              ><ChevronLeft size={12} /> Back to {EXPLORE_MODES.find(m => m.id === exploreMode)?.label}</button>
            )}

            {/* Free Explore: show hint when no marker tapped yet */}
            {exploreMode === 'free' && !currentStop && (
              <div className="mb-2">
                <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold px-1">Tap any marker on the map</p>
              </div>
            )}

            {/* Journey navigation bar */}
            {(exploreMode === 'journey' || exploreMode === 'person') && totalStops > 1 && (
              <div className="mb-3 p-3 rounded-xl bg-white/50 dark:bg-black/20 border border-taupe/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[8px] uppercase tracking-widest font-bold opacity-50">
                    {exploreMode === 'journey' ? selectedJourney?.name : selectedPerson?.name}
                  </span>
                  <span className="text-[9px] font-mono opacity-40">
                    Stop {currentStopIndex + 1} of {totalStops}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full bg-taupe/10 mb-2 overflow-hidden">
                  <div className="h-full rounded-full bg-gold transition-all duration-300"
                    style={{ width: `${((currentStopIndex + 1) / totalStops) * 100}%` }} />
                </div>
                {/* Stop name */}
                <p className="text-[10px] font-bold mb-2">
                  {currentStop?.ancientName || currentStop?.name || 'Unknown location'}
                </p>
                {/* Previous / Next */}
                <div className="flex gap-2">
                  <button onClick={handlePrev} disabled={currentStopIndex === 0}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/60 dark:bg-black/20 border border-taupe/20 text-[8px] font-bold uppercase tracking-wider transition-all disabled:opacity-30 hover:bg-gold/5"
                  ><ChevronLeft size={11} /> Previous</button>
                  <button onClick={handleNext} disabled={currentStopIndex >= totalStops - 1}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/60 dark:bg-black/20 border border-taupe/20 text-[8px] font-bold uppercase tracking-wider transition-all disabled:opacity-30 hover:bg-gold/5"
                  >Next <ChevronRight size={11} /></button>
                </div>
              </div>
            )}

            {/* Place or Period: show location name */}
            {(exploreMode === 'place' || exploreMode === 'period') && currentStop && (
              <div className="mb-3 p-3 rounded-xl bg-white/50 dark:bg-black/20 border border-taupe/10">
                <p className="text-[10px] font-bold">{currentStop.ancientName || currentStop.name}</p>
                <p className="text-[8px] opacity-40">{currentStop.region}</p>
              </div>
            )}

            {/* Map */}
            <div className="w-full aspect-[4/3] rounded-2xl border-2 border-taupe/20 overflow-hidden shadow-lg z-0" style={{ minHeight: '200px' }}>
              <MapContainer center={[32, 37]} zoom={5} minZoom={3} maxZoom={10} className="w-full h-full" zoomControl={false}>
                <TileLayer attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
                <MapBoundsFitter bounds={exploreMode === 'journey' ? routeBounds : (currentStop ? [[currentStop.coordinates[0], currentStop.coordinates[1]], [currentStop.coordinates[0], currentStop.coordinates[1]]] : null)} />

                {/* Journey route polyline */}
                {exploreMode === 'journey' && routePoints.length > 1 && (
                  <Polyline positions={routePoints}
                    pathOptions={{ color: selectedJourney?.color || '#D4AF37', weight: 3, opacity: 0.7, dashArray: '6, 6' }} />
                )}

                {/* Person route polyline */}
                {exploreMode === 'person' && personStops.length > 1 && (
                  <Polyline positions={personStops.map(s => getCoords(s)).filter(Boolean)}
                    pathOptions={{ color: '#2ECC71', weight: 3, opacity: 0.5, dashArray: '4, 6' }} />
                )}

                {/* Markers */}
                {(exploreMode === 'free' ? locations : 
                  exploreMode === 'journey' ? journeyStops :
                  exploreMode === 'person' ? personStops :
                  exploreMode === 'place' && currentStop ? [currentStop] :
                  exploreMode === 'period' ? locations : []
                ).map((loc) => {
                  const coords = getCoords(loc);
                  if (!coords) return null;
                  const isCurrent = currentStop && loc.id === currentStop.id;
                  const isPast = exploreMode === 'journey' && journeyStops.findIndex(s => s.id === loc.id) < currentStopIndex;
                  const isFuture = exploreMode === 'journey' && journeyStops.findIndex(s => s.id === loc.id) > currentStopIndex;

                  let color = TYPE_COLORS[loc.type]?.color || '#D4AF37';
                  let size = 26;
                  let extra = '';

                  if (isCurrent) { color = '#D4AF37'; size = 34; extra = 'box-shadow:0 0 12px rgba(212,175,55,0.6) !important;'; }
                  else if (isPast) { color = '#2ECC71'; size = 20; }
                  else if (isFuture) { color = '#95A5A6'; size = 20; }

                  return (
                    <Marker key={loc.id} position={coords}
                      icon={createIcon(color, loc.name.charAt(0), size, extra)}
                      eventHandlers={{ click: () => handleMarkerClick(loc) }}
                    >
                      <Popup><div style={{ fontFamily: 'serif', minWidth: 160 }}>
                        <strong style={{ fontSize: 14 }}>{loc.ancientName || loc.name}</strong>
                        <div style={{ fontSize: 10, opacity: 0.6, marginTop: 2 }}>{loc.region}</div>
                        <p style={{ fontSize: 12, marginTop: 6, lineHeight: 1.4 }}>{loc.description?.substring(0, 100)}...</p>
                      </div></Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>

            {/* ── Three View Pills ── */}
            {currentStop && (
              <div className="mt-3">
                <div className="flex bg-taupe/10 p-0.5 rounded-lg">
                  {[
                    { id: 'scripture', label: 'Scripture', icon: Book },
                    { id: 'history', label: 'History', icon: Landmark },
                    { id: 'modern', label: 'Modern', icon: Globe },
                  ].map(v => (
                    <button key={v.id} onClick={() => setStopView(v.id)}
                      className={`flex-1 py-1.5 rounded-md text-[8px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1 ${
                        stopView === v.id ? 'bg-gold text-white shadow-md' : 'opacity-50 hover:opacity-80'
                      }`}
                    ><v.icon size={11} /> {v.label}</button>
                  ))}
                </div>

                {/* ── Detail Content ── */}
                <motion.div key={`${currentStop.id}-${stopView}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="mt-3 p-4 bg-gold/5 dark:bg-gold/[0.03] border border-gold/20 rounded-2xl space-y-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                      {stopView === 'scripture' ? <Book size={14} className="text-gold" />
                        : stopView === 'history' ? <Landmark size={14} className="text-gold" />
                        : <Globe size={14} className="text-gold" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-serif text-sm font-bold truncate">
                        {stopView === 'modern' ? currentStop.name : (currentStop.ancientName || currentStop.name)}
                      </h3>
                      <p className="text-[7px] uppercase tracking-wider opacity-40 font-bold">{currentStop.region}</p>
                    </div>
                  </div>

                  {/* 📖 Scripture view */}
                  {stopView === 'scripture' && (
                    <>
                      <p className="text-[12px] leading-relaxed opacity-80">{currentStop.description}</p>
                      {currentStop.significance && (
                        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200/20">
                          <p className="text-[10px] leading-relaxed italic opacity-70">"{currentStop.significance}"</p>
                        </div>
                      )}
                      {currentStop.scriptureReferences?.length > 0 && (
                        <div className="pt-2 border-t border-gold/10">
                          <h4 className="text-[8px] font-bold uppercase tracking-widest text-gold mb-1.5">Scripture References</h4>
                          <div className="flex flex-wrap gap-1">
                            {currentStop.scriptureReferences.map((ref, i) => (
                              <span key={i} className="px-1.5 py-0.5 bg-gold/10 text-gold text-[8px] font-bold rounded-lg border border-gold/20">{ref}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      <button className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border-2 border-gold/30 text-gold text-[8px] font-bold uppercase tracking-wider hover:bg-gold/5 transition-all">
                        <Book size={11} /> Read the Story
                      </button>
                    </>
                  )}

                  {/* 🏛️ History view */}
                  {stopView === 'history' && (
                    <>
                      <div className="p-2.5 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <h4 className="text-[8px] font-bold uppercase tracking-widest text-gold mb-1 flex items-center gap-1"><Clock size={10} /> Historical Period</h4>
                        <p className="text-[10px] leading-relaxed opacity-70">{currentStop.region} — {currentStop.significance || 'A key location in biblical history.'}</p>
                      </div>
                      {currentStop.archaeology && (
                        <div className="p-2.5 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                          <h4 className="text-[8px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-1"><Landmark size={10} /> Archaeology</h4>
                          <p className="text-[10px] leading-relaxed opacity-70">{currentStop.archaeology}</p>
                        </div>
                      )}
                      {currentStop.scriptureReferences?.length > 0 && (
                        <div className="border-t border-taupe/10 pt-2">
                          <h4 className="text-[8px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1.5">Historical References</h4>
                          <div className="flex flex-wrap gap-1">
                            {currentStop.scriptureReferences.map((ref, i) => (
                              <span key={i} className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400 text-[8px] font-bold rounded-lg border border-amber-200/30">{ref}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* 🌍 Modern view */}
                  {stopView === 'modern' && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        {currentStop.modernCountry && (
                          <div className="p-2 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                            <span className="text-[6px] uppercase tracking-widest opacity-40 font-bold">Country</span>
                            <p className="text-[10px] font-medium mt-0.5">{currentStop.modernCountry}</p>
                          </div>
                        )}
                        {currentStop.modernCity && (
                          <div className="p-2 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                            <span className="text-[6px] uppercase tracking-widest opacity-40 font-bold">Modern City</span>
                            <p className="text-[10px] font-medium mt-0.5">{currentStop.modernCity}</p>
                          </div>
                        )}
                        {currentStop.population && (
                          <div className="p-2 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                            <span className="text-[6px] uppercase tracking-widest opacity-40 font-bold">Population</span>
                            <p className="text-[9px] font-medium mt-0.5">{currentStop.population}</p>
                          </div>
                        )}
                        {currentStop.languages?.length > 0 && (
                          <div className="p-2 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                            <span className="text-[6px] uppercase tracking-widest opacity-40 font-bold">Languages</span>
                            <p className="text-[9px] font-medium mt-0.5">{currentStop.languages.join(', ')}</p>
                          </div>
                        )}
                      </div>
                      {currentStop.modernDescription && (
                        <div className="pt-2 border-t border-taupe/10">
                          <p className="text-[12px] leading-relaxed opacity-80">{currentStop.modernDescription}</p>
                        </div>
                      )}
                      {currentStop.imageUrl ? (
                        <div className="rounded-xl overflow-hidden border border-taupe/20">
                          <img src={currentStop.imageUrl} alt={currentStop.name} className="w-full h-24 object-cover" />
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-16 rounded-xl bg-white/30 dark:bg-black/20 border border-taupe/10 opacity-40">
                          <Camera size={14} className="mr-1.5" /> Photo coming soon
                        </div>
                      )}
                      <button disabled className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-white/50 dark:bg-black/20 border border-taupe/20 text-[8px] font-bold uppercase tracking-wider opacity-40 cursor-not-allowed">
                        <Globe size={10} /> Current Events <span className="text-[6px] opacity-60">(Coming soon)</span>
                      </button>
                    </>
                  )}
                </motion.div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MapCompanion;