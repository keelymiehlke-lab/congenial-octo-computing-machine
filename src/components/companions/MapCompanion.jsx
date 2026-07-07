import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  MapPin, Info, Book, Compass, Route, X, ChevronDown, Clock, Landmark, Camera, Globe, Flag, Footprints, Navigation, Layers, Search, SlidersHorizontal, CalendarDays, Pyramid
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
const EXPLORATION_MODES = [
  { id: 'journeys', label: 'Journeys', icon: Route, description: 'Follow biblical journeys' },
  { id: 'explore', label: 'Explore', icon: Search, description: 'Browse all locations' },
  { id: 'timeline', label: 'Timeline', icon: CalendarDays, description: 'Historical periods' },
  { id: 'archaeology', label: 'Archaeology', icon: Pyramid, description: 'Archaeological findings' },
  { id: 'modern', label: 'Modern', icon: Globe, description: 'Modern geography' },
];

// ── Journey Definitions ──
const JOURNEYS = {
  abraham: {
    id: 'abraham', name: "Abraham's Journey", color: '#D4AF37',
    subtitle: 'From Ur to the Promised Land', book: 'Genesis', chapters: '11–25',
    stopIds: ['ur', 'haran', 'shechem', 'bethel', 'hebron', 'gerar', 'beersheba', 'moriah'],
  },
  jacob: {
    id: 'jacob', name: "Jacob's Journey", color: '#2ECC71',
    subtitle: 'From Beersheba to Peniel and Back', book: 'Genesis', chapters: '28–35',
    stopIds: ['beersheba', 'bethel', 'jabbok_peniel', 'shechem', 'hebron'],
  },
  exodus: {
    id: 'exodus', name: 'Exodus Route', color: '#C0392B',
    subtitle: 'From Egypt to Mount Sinai', book: 'Exodus', chapters: '12–19',
    stopIds: ['egypt_goshen', 'wilderness_param', 'moriah'],
  },
};

const HISTORICAL_PERIODS = [
  { id: 'all', label: 'All Periods', color: '#D4AF37' },
  { id: 'patriarchal', label: 'Patriarchal (2000–1500 BC)', color: '#8B6914' },
  { id: 'exodus', label: 'Exodus / Conquest (1500–1200 BC)', color: '#C0392B' },
  { id: 'monarchy', label: 'Monarchy (1050–586 BC)', color: '#2E86C1' },
  { id: 'exilic', label: 'Exilic / Post-Exilic (586–400 BC)', color: '#7F8C8D' },
  { id: 'intertestamental', label: 'Intertestamental (400–4 BC)', color: '#1ABC9C' },
  { id: 'roman', label: 'Roman Period (63 BC–AD 476)', color: '#E74C3C' },
];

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

function createIcon(bgColor, text, size = 30) {
  const s = `${size}px`;
  return L.divIcon({
    className: '',
    html: `<div style="width:${s};height:${s};background:${bgColor};border:3px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:11px;color:white;font-weight:bold;cursor:pointer;">${text}</div>`,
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

const MapCompanion = ({ profile, currentBook, currentChapter }) => {
  const [locations, setLocations] = useState([]);
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mode state
  const [activeMode, setActiveMode] = useState('journeys');

  // Journey state
  const [selectedJourneyId, setSelectedJourneyId] = useState('abraham');
  const [selectedStopIndex, setSelectedStopIndex] = useState(0);
  const [showJourneyDropdown, setShowJourneyDropdown] = useState(false);

  // Explore state
  const [exploreSearch, setExploreSearch] = useState('');
  const [exploreTypeFilter, setExploreTypeFilter] = useState(null);

  // Timeline state
  const [selectedPeriod, setSelectedPeriod] = useState('all');

  // Archaeology state
  const [selectedFindingId, setSelectedFindingId] = useState(null);

  // Shared state
  const [activeView, setActiveView] = useState('biblical');
  const [selectedLoc, setSelectedLoc] = useState(null);

  const locationsById = useMemo(() => {
    const map = {};
    locations.forEach(l => { map[l.id] = l; });
    return map;
  }, [locations]);

  useEffect(() => {
    Promise.all([
      fetch('/data/map_locations.json').then(r => r.json().catch(() => ({ locations: [] }))),
      fetch('/data/archeology_findings.json').then(r => r.json().catch(() => ({ findings: [] }))),
    ]).then(([mapData, archData]) => {
      setLocations(mapData.locations || []);
      setFindings(archData.findings || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  // ── Derived data ──
  const selectedJourney = useMemo(() => JOURNEYS[selectedJourneyId], [selectedJourneyId]);
  const journeyStops = useMemo(() => {
    if (!selectedJourney) return [];
    return selectedJourney.stopIds.map((id, i) => ({
      ...locationsById[id],
      stopIndex: i,
      stopNumber: i + 1,
    })).filter(s => s !== undefined);
  }, [selectedJourney, locationsById]);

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

  // Marker click handler — sets the selected location and switches to the detail view
  const handleMarkerClick = useCallback((loc) => {
    setSelectedLoc(loc);
    // If in journey mode, also update the stop index
    if (activeMode === 'journeys') {
      const idx = journeyStops.findIndex(s => s.id === loc.id);
      if (idx >= 0) setSelectedStopIndex(idx);
    }
  }, [activeMode, journeyStops]);

  // ── Filtered locations per mode ──
  const filteredLocations = useMemo(() => {
    if (activeMode === 'journeys') {
      return journeyStops;
    }
    if (activeMode === 'explore') {
      let result = locations;
      if (exploreTypeFilter) result = result.filter(l => l.type === exploreTypeFilter);
      if (exploreSearch.trim()) {
        const q = exploreSearch.toLowerCase();
        result = result.filter(l =>
          (l.name && l.name.toLowerCase().includes(q)) ||
          (l.ancientName && l.ancientName.toLowerCase().includes(q)) ||
          (l.region && l.region.toLowerCase().includes(q)) ||
          (l.modernCountry && l.modernCountry.toLowerCase().includes(q))
        );
      }
      return result;
    }
    if (activeMode === 'timeline') {
      // Show all locations but filter could be applied per period
      return locations;
    }
    if (activeMode === 'archaeology') {
      return locations.filter(l => l.archaeology);
    }
    if (activeMode === 'modern') {
      return locations;
    }
    return locations;
  }, [activeMode, journeyStops, locations, exploreTypeFilter, exploreSearch]);

  // Selected location — for detail panel
  const currentDetailStop = useMemo(() => {
    if (selectedLoc) return selectedLoc;
    if (activeMode === 'journeys' && journeyStops[selectedStopIndex]) return journeyStops[selectedStopIndex];
    return null;
  }, [selectedLoc, activeMode, journeyStops, selectedStopIndex]);

  const modeLabel = EXPLORATION_MODES.find(m => m.id === activeMode)?.label || '';

  if (loading) return (
    <div className="p-8 text-center animate-pulse opacity-50">
      <Compass size={32} className="mx-auto text-gold mb-3" />
      <p className="font-serif italic text-gold/60">Loading map data...</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* ── Mode Switcher (5 modes) ── */}
      <div className="flex bg-taupe/10 p-0.5 m-3 rounded-lg">
        {EXPLORATION_MODES.map(mode => {
          const isActive = activeMode === mode.id;
          const Icon = mode.icon;
          return (
            <button
              key={mode.id}
              onClick={() => { setActiveMode(mode.id); setSelectedLoc(null); setSelectedFindingId(null); }}
              className={`flex-1 py-1.5 rounded-md text-[8px] font-bold uppercase tracking-widest transition-all flex flex-col items-center gap-0.5 ${
                isActive ? 'bg-gold text-white shadow-md' : 'opacity-50 hover:opacity-80'
              }`}
              title={mode.description}
            >
              <Icon size={12} />
              <span className="truncate">{mode.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 pb-8">
        {/* ── MODE: Journeys ── */}
        {activeMode === 'journeys' && (
          <>
            {/* Journey selector */}
            <div className="relative mb-2">
              <button
                onClick={() => setShowJourneyDropdown(!showJourneyDropdown)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-gold/10 dark:bg-gold/5 border border-gold/20 hover:border-gold/40 transition-all"
              >
                <span className="flex items-center gap-2">
                  <Navigation size={14} className="text-gold" />
                  <span className="font-bold text-[10px] uppercase tracking-wider">
                    {selectedJourney ? selectedJourney.name : 'Select a Journey'}
                  </span>
                  {selectedJourney && (
                    <span className="text-[7px] opacity-50 font-mono">{selectedJourney.book} {selectedJourney.chapters}</span>
                  )}
                </span>
                <ChevronDown size={12} className={`text-gold transition-transform ${showJourneyDropdown ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {showJourneyDropdown && (
                  <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                    className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-midnight border border-taupe/20 rounded-xl shadow-xl z-30 overflow-hidden"
                  >
                    <div className="p-1">
                      {Object.values(JOURNEYS).map(j => (
                        <button key={j.id} onClick={() => { setSelectedJourneyId(j.id); setSelectedStopIndex(0); setSelectedLoc(null); setShowJourneyDropdown(false); }}
                          className={`w-full flex items-center gap-2 px-3 py-2 text-[9px] font-bold uppercase tracking-wider rounded-lg hover:bg-gold/5 transition-all ${selectedJourneyId === j.id ? 'bg-gold/10 text-gold' : ''}`}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: j.color }} />
                          <span className="flex-1 text-left">{j.name}</span>
                          <span className="text-[7px] opacity-40 font-mono">{j.stopIds.length} stops</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Stop track */}
            <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar pb-2" style={{ scrollbarWidth: 'thin', scrollSnapType: 'x proximity' }}>
              {journeyStops.map((stop, i) => {
                const isSelected = i === selectedStopIndex && !selectedLoc;
                const stopName = stop.ancientName || stop.name;
                return (
                  <button key={stop.id || i} onClick={() => { setSelectedStopIndex(i); setSelectedLoc(null); }}
                    className={`flex-shrink-0 flex items-center gap-1 px-2 py-1 text-[8px] font-bold uppercase tracking-wider rounded-full border transition-all scroll-snap-align-start ${
                      isSelected ? 'bg-gold text-white border-gold shadow-md' : 'bg-white/60 dark:bg-black/20 border-taupe/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <span className="text-[6px] opacity-70">{i + 1}.</span>
                    <span>{stopName}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* ── MODE: Explore ── */}
        {activeMode === 'explore' && (
          <div className="space-y-2 mb-2">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 opacity-30" />
              <input type="text" value={exploreSearch} onChange={e => setExploreSearch(e.target.value)}
                placeholder="Search locations..."
                className="w-full pl-7 pr-3 py-2 text-[10px] bg-white/50 dark:bg-black/20 border border-taupe/20 rounded-lg focus:border-gold focus:outline-none transition-colors"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              <button onClick={() => setExploreTypeFilter(null)}
                className={`px-2 py-1 text-[7px] font-bold uppercase tracking-wider rounded-full border transition-all ${!exploreTypeFilter ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/10 opacity-60 hover:opacity-100'}`}
              >All ({locations.length})</button>
              {Object.entries(TYPE_COLORS).map(([key, val]) => {
                const count = locations.filter(l => l.type === key).length;
                if (count === 0) return null;
                return (
                  <button key={key} onClick={() => setExploreTypeFilter(key === exploreTypeFilter ? null : key)}
                    className={`px-2 py-1 text-[7px] font-bold uppercase tracking-wider rounded-full border transition-all ${exploreTypeFilter === key ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/10 opacity-60 hover:opacity-100'}`}
                  >{val.label} ({count})</button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── MODE: Timeline ── */}
        {activeMode === 'timeline' && (
          <div className="flex flex-wrap gap-1 mb-2">
            {HISTORICAL_PERIODS.map(p => (
              <button key={p.id} onClick={() => setSelectedPeriod(p.id)}
                className={`px-2 py-1 text-[7px] font-bold uppercase tracking-wider rounded-full border transition-all ${selectedPeriod === p.id ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/10 opacity-60 hover:opacity-100'}`}
              >{p.label}</button>
            ))}
          </div>
        )}

        {/* ── MODE: Archaeology ── */}
        {activeMode === 'archaeology' && (
          <div className="mb-2">
            <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold mb-1.5">
              {findings.filter(f => locationsById[f.locationId]?.archaeology).length} sites with archaeological findings
            </p>
          </div>
        )}

        {/* ── MODE: Modern ── */}
        {activeMode === 'modern' && (
          <div className="mb-2">
            <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold">
              {locations.filter(l => l.modernCountry).length} locations across {new Set(locations.filter(l => l.modernCountry).map(l => l.modernCountry)).size} modern countries
            </p>
          </div>
        )}

        {/* ── Map ── */}
        <div className="w-full aspect-[4/3] rounded-2xl border-2 border-taupe/20 overflow-hidden shadow-lg z-0" style={{ minHeight: '220px' }}>
          <MapContainer center={[32, 37]} zoom={5} minZoom={3} maxZoom={10} className="w-full h-full" zoomControl={false}>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapBoundsFitter bounds={activeMode === 'journeys' ? routeBounds : null} />

            {/* All location markers */}
            {filteredLocations.map((loc) => {
              const coords = getCoords(loc);
              if (!coords) return null;
              const isSelected = currentDetailStop && loc.id === currentDetailStop.id;
              const typeInfo = TYPE_COLORS[loc.type] || { color: '#D4AF37' };
              const markerColor = activeMode === 'modern' ? '#5D6D7E'
                : activeMode === 'archaeology' ? '#A67B5B'
                : activeMode === 'timeline' ? (selectedPeriod === 'all' ? typeInfo.color : '#7F8C8D')
                : isSelected ? '#D4AF37' : typeInfo.color;

              return (
                <Marker key={loc.id} position={coords}
                  icon={createIcon(markerColor, loc.name.charAt(0), isSelected ? 34 : 26)}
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

            {/* Journey route polyline */}
            {activeMode === 'journeys' && routePoints.length > 1 && (
              <Polyline positions={routePoints}
                pathOptions={{ color: selectedJourney?.color || '#D4AF37', weight: 3, opacity: 0.7, dashArray: '6, 6' }} />
            )}
          </MapContainer>
        </div>

        {!currentDetailStop && filteredLocations.length > 0 && (
          <p className="text-[8px] uppercase tracking-widest text-center opacity-30 mt-2">Click a marker to view details</p>
        )}

        {/* ── Detail Panel ── */}
        {currentDetailStop && (
          <>
            {/* View Switcher (Biblical / Historical / Modern) */}
            <div className="mt-3 mb-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[8px] uppercase tracking-widest font-bold opacity-40">
                  {currentDetailStop.ancientName || currentDetailStop.name}
                </span>
                <span className="flex-1 border-t border-taupe/10" />
              </div>
              <div className="flex bg-taupe/10 p-0.5 rounded-lg">
                {[
                  { id: 'biblical', label: 'Biblical', icon: Book },
                  { id: 'historical', label: 'Historical', icon: Clock },
                  { id: 'modern', label: 'Modern', icon: Globe },
                ].map(v => (
                  <button key={v.id} onClick={() => setActiveView(v.id)}
                    className={`flex-1 py-1.5 rounded-md text-[8px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1 ${
                      activeView === v.id ? 'bg-gold text-white shadow-md' : 'opacity-50 hover:opacity-80'
                    }`}
                  ><v.icon size={11} /> {v.label}</button>
                ))}
              </div>
            </div>

            {/* Content */}
            <motion.div key={`${currentDetailStop.id}-${activeView}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-gold/5 dark:bg-gold/[0.03] border border-gold/20 rounded-2xl space-y-3"
            >
              {/* Header */}
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
                  {activeView === 'biblical' ? <Book size={14} className="text-gold" />
                    : activeView === 'historical' ? <Landmark size={14} className="text-gold" />
                    : <Globe size={14} className="text-gold" />}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-sm font-bold truncate">
                    {activeView === 'modern' ? currentDetailStop.name : (currentDetailStop.ancientName || currentDetailStop.name)}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[7px] uppercase tracking-wider opacity-40 font-bold">
                    <span>{currentDetailStop.region || 'Unspecified'}</span>
                    {activeMode === 'journeys' && currentDetailStop.stopNumber && (
                      <><span>·</span><span>Stop {currentDetailStop.stopNumber} of {journeyStops.length}</span></>
                    )}
                  </div>
                </div>
                <button onClick={() => setSelectedLoc(null)} className="p-1 hover:bg-gold/10 rounded-full transition-colors"><X size={14} /></button>
              </div>

              {/* Biblical View */}
              {activeView === 'biblical' && (
                <>
                  <p className="text-[12px] leading-relaxed opacity-80">{currentDetailStop.description}</p>
                  {currentDetailStop.significance && (
                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200/20">
                      <p className="text-[10px] leading-relaxed italic opacity-70">"{currentDetailStop.significance}"</p>
                    </div>
                  )}
                  {currentDetailStop.archaeology && (
                    <div className="p-2.5 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                      <h4 className="text-[8px] font-bold uppercase tracking-widest text-gold mb-1 flex items-center gap-1"><Landmark size={10} /> Archaeology</h4>
                      <p className="text-[10px] leading-relaxed opacity-70">{currentDetailStop.archaeology}</p>
                    </div>
                  )}
                  {currentDetailStop.scriptureReferences?.length > 0 && (
                    <div className="pt-2 border-t border-gold/10">
                      <h4 className="text-[8px] font-bold uppercase tracking-widest text-gold mb-1.5">Scripture References</h4>
                      <div className="flex flex-wrap gap-1">
                        {currentDetailStop.scriptureReferences.map((ref, i) => (
                          <span key={i} className="px-1.5 py-0.5 bg-gold/10 text-gold text-[8px] font-bold rounded-lg border border-gold/20">{ref}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex gap-2 pt-1">
                    <button disabled className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/50 dark:bg-black/20 border border-taupe/20 text-[8px] font-bold uppercase tracking-wider opacity-40 cursor-not-allowed">
                      📖 Story Mode <span className="text-[6px] opacity-60">(Soon)</span>
                    </button>
                    <button disabled className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/50 dark:bg-black/20 border border-taupe/20 text-[8px] font-bold uppercase tracking-wider opacity-40 cursor-not-allowed">
                      🎥 Documentary <span className="text-[6px] opacity-60">(Soon)</span>
                    </button>
                  </div>
                </>
              )}

              {/* Historical View */}
              {activeView === 'historical' && (
                <>
                  <div className="p-2.5 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                    <h4 className="text-[8px] font-bold uppercase tracking-widest text-gold mb-1 flex items-center gap-1"><Clock size={10} /> Historical Period</h4>
                    <p className="text-[10px] leading-relaxed opacity-70">{currentDetailStop.region} — {currentDetailStop.significance || 'A key location in biblical history.'}</p>
                  </div>
                  {currentDetailStop.archaeology && (
                    <div className="p-2.5 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                      <h4 className="text-[8px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1 flex items-center gap-1"><Landmark size={10} /> Archaeological Findings</h4>
                      <p className="text-[10px] leading-relaxed opacity-70">{currentDetailStop.archaeology}</p>
                    </div>
                  )}
                  {currentDetailStop.scriptureReferences?.length > 0 && (
                    <div className="border-t border-taupe/10 pt-2">
                      <h4 className="text-[8px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1.5">Historical References</h4>
                      <div className="flex flex-wrap gap-1">
                        {currentDetailStop.scriptureReferences.map((ref, i) => (
                          <span key={i} className="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400 text-[8px] font-bold rounded-lg border border-amber-200/30">{ref}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Modern View */}
              {activeView === 'modern' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    {currentDetailStop.modernCountry && (
                      <div className="p-2 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[6px] uppercase tracking-widest opacity-40 font-bold">Country</span>
                        <p className="text-[10px] font-medium mt-0.5">{currentDetailStop.modernCountry}</p>
                      </div>
                    )}
                    {currentDetailStop.modernCity && (
                      <div className="p-2 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[6px] uppercase tracking-widest opacity-40 font-bold">Modern City</span>
                        <p className="text-[10px] font-medium mt-0.5">{currentDetailStop.modernCity}</p>
                      </div>
                    )}
                    {currentDetailStop.population && (
                      <div className="p-2 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[6px] uppercase tracking-widest opacity-40 font-bold">Population</span>
                        <p className="text-[9px] font-medium mt-0.5">{currentDetailStop.population}</p>
                      </div>
                    )}
                    {currentDetailStop.languages?.length > 0 && (
                      <div className="p-2 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[6px] uppercase tracking-widest opacity-40 font-bold">Languages</span>
                        <p className="text-[9px] font-medium mt-0.5">{currentDetailStop.languages.join(', ')}</p>
                      </div>
                    )}
                  </div>
                  {currentDetailStop.modernDescription && (
                    <div className="pt-2 border-t border-taupe/10">
                      <p className="text-[12px] leading-relaxed opacity-80">{currentDetailStop.modernDescription}</p>
                    </div>
                  )}
                  {currentDetailStop.imageUrl ? (
                    <div className="rounded-xl overflow-hidden border border-taupe/20">
                      <img src={currentDetailStop.imageUrl} alt={currentDetailStop.name} className="w-full h-24 object-cover" />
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
          </>
        )}
      </div>
    </div>
  );
};

export default MapCompanion;