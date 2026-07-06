import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  MapPin,
  Info,
  Book,
  Compass,
  Layers,
  Route,
  X,
  ChevronDown,
  Clock,
  Landmark,
  Camera,
  Globe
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

const JOURNEY_ROUTES = {
  abraham: {
    name: "Abraham's Journey", color: '#D4AF37',
    points: [[30.962,46.103],[36.866,39.033],[36.2,36.15],[34.55,38.267],[32.5,35.0],[31.7,35.2],[31.525,34.45],[30.0,31.25]]
  },
  exodus: {
    name: 'Exodus Route', color: '#C0392B',
    points: [[30.0,31.25],[30.6,32.3],[29.5,33.0],[28.5,34.0],[29.5,35.0],[28.5,33.9]]
  }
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

const HISTORICAL_PERIODS = [
  { id: 'all', label: 'All Periods' },
  { id: 'patriarchal', label: 'Patriarchal (2000-1500 BC)' },
  { id: 'exodus', label: 'Exodus / Conquest (1500-1200 BC)' },
  { id: 'monarchy', label: 'Monarchy (1050-586 BC)' },
  { id: 'exilic', label: 'Exilic / Post-Exilic (586-400 BC)' },
  { id: 'intertestamental', label: 'Intertestamental (400-4 BC)' },
  { id: 'roman', label: 'Roman Period (63 BC-AD 476)' },
];

function createIcon(bgColor, text) {
  return L.divIcon({
    className: '',
    html: `<div style="width:30px;height:30px;background:${bgColor};border:3px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:11px;color:white;font-weight:bold;cursor:pointer;">${text}</div>`,
    iconSize: [30,30], iconAnchor: [15,15], popupAnchor: [0,-18],
  });
}

function MapBoundsFitter({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 1) {
      try { map.fitBounds(bounds, { padding: [40,40] }); } catch (e) {}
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
  const [historicalData, setHistoricalData] = useState(null);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [activeLayer, setActiveLayer] = useState('biblical');
  const [activeRoute, setActiveRoute] = useState(null);
  const [layerFilter, setLayerFilter] = useState(null);
  const [historicalPeriod, setHistoricalPeriod] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showRouteDropdown, setShowRouteDropdown] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/data/map_locations.json').then(r => r.json().catch(() => ({ locations: [] }))),
      fetch('/data/archeology_findings.json').then(r => r.json().catch(() => ({ findings: [] }))),
      fetch('/data/historical_data.json').then(r => r.json().catch(() => null)),
    ]).then(([mapData, archData, histData]) => {
      setLocations(mapData.locations || []);
      setFindings(archData.findings || []);
      setHistoricalData(histData);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const locationMarkers = useMemo(() => {
    const filtered = layerFilter ? locations.filter(l => l.type === layerFilter) : locations;
    return filtered.filter(l => getCoords(l) !== null);
  }, [locations, layerFilter]);

  const routeBounds = useMemo(() => {
    if (!activeRoute || !JOURNEY_ROUTES[activeRoute]) return null;
    const pts = JOURNEY_ROUTES[activeRoute].points;
    return pts.length > 1 ? pts : null;
  }, [activeRoute]);

  const handleMarkerClick = useCallback((loc) => {
    setSelectedLoc(loc);
  }, []);

  const layerLabel = activeLayer === 'biblical' ? 'Biblical World — Ancient Near East'
    : activeLayer === 'historical' ? 'Historical Development Overlay'
    : 'Modern Middle East — Today';

  if (loading) return (
    <div className="p-8 text-center animate-pulse opacity-50">
      <Compass size={32} className="mx-auto text-gold mb-3" />
      <p className="font-serif italic text-gold/60">Loading map data...</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Layer Switcher */}
      <div className="flex bg-taupe/10 p-1 m-4 rounded-lg">
        <button
          onClick={() => { setActiveLayer('biblical'); setSelectedLoc(null); }}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeLayer === 'biblical' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        ><Book size={14} /> Biblical</button>
        <button
          onClick={() => { setActiveLayer('historical'); setSelectedLoc(null); }}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeLayer === 'historical' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        ><Clock size={14} /> Historical</button>
        <button
          onClick={() => { setActiveLayer('modern'); setSelectedLoc(null); }}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeLayer === 'modern' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        ><MapPin size={14} /> Modern</button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-8">
        {/* Layer-aware header */}
        <h3 className="font-serif text-sm font-bold mb-3 text-center opacity-70">{layerLabel}</h3>

        {/* Layer-specific controls */}
        {activeLayer === 'biblical' && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            <button onClick={() => setLayerFilter(null)}
              className={`px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider rounded-full border transition-all ${!layerFilter ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/20 opacity-60 hover:opacity-100'}`}
            ><Layers size={10} className="inline mr-1" /> All ({locations.length})</button>
            {Object.entries(TYPE_COLORS).map(([key, val]) => {
              const count = locations.filter(l => l.type === key).length;
              if (count === 0) return null;
              return (
                <button key={key} onClick={() => setLayerFilter(key === layerFilter ? null : key)}
                  className={`px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider rounded-full border transition-all ${layerFilter === key ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/10 opacity-60 hover:opacity-100'}`}
                >{val.label} ({count})</button>
              );
            })}
          </div>
        )}

        {activeLayer === 'historical' && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {HISTORICAL_PERIODS.map(p => (
              <button key={p.id} onClick={() => setHistoricalPeriod(p.id)}
                className={`px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider rounded-full border transition-all ${historicalPeriod === p.id ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/10 opacity-60 hover:opacity-100'}`}
              >{p.label}</button>
            ))}
          </div>
        )}

        {activeLayer === 'modern' && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            <span className="text-[8px] uppercase tracking-widest font-bold opacity-40 px-1 py-1">
              Modern geography data for {locations.length} locations
            </span>
          </div>
        )}

        {/* Journey Selector (Biblical & Historical) */}
        {(activeLayer === 'biblical' || activeLayer === 'historical') && (
          <div className="relative mb-3">
            <button onClick={() => setShowRouteDropdown(!showRouteDropdown)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-white/50 dark:bg-black/20 border border-taupe/20 hover:border-gold transition-all"
            >
              <span className="flex items-center gap-2"><Route size={14} className="text-gold" />{activeRoute ? JOURNEY_ROUTES[activeRoute].name : 'Select Journey Route'}</span>
              <ChevronDown size={14} className={`transition-transform ${showRouteDropdown ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {showRouteDropdown && (
                <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                  className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-midnight border border-taupe/20 rounded-xl shadow-xl z-20 overflow-hidden"
                >
                  <button onClick={() => { setActiveRoute(null); setShowRouteDropdown(false); }}
                    className={`w-full text-left px-3 py-2 text-[10px] font-bold uppercase tracking-wider hover:bg-gold/5 transition-all ${!activeRoute ? 'bg-gold/10 text-gold' : ''}`}
                  >None</button>
                  {Object.entries(JOURNEY_ROUTES).map(([key, route]) => (
                    <button key={key} onClick={() => { setActiveRoute(key); setShowRouteDropdown(false); }}
                      className={`w-full text-left px-3 py-2 text-[10px] font-bold uppercase tracking-wider hover:bg-gold/5 transition-all flex items-center gap-2 ${activeRoute === key ? 'bg-gold/10 text-gold' : ''}`}
                    ><span className="w-2 h-2 rounded-full" style={{backgroundColor: route.color}} /> {route.name}</button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Map */}
        <div className="w-full aspect-[4/3] rounded-2xl border-2 border-taupe/20 overflow-hidden shadow-lg z-0" style={{minHeight:'280px'}}>
          <MapContainer center={[32,37]} zoom={5} minZoom={3} maxZoom={10} className="w-full h-full" zoomControl={false}>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapBoundsFitter bounds={routeBounds} />

            {/* Biblical: location markers */}
            {activeLayer === 'biblical' && locationMarkers.map((loc) => {
              const coords = getCoords(loc);
              if (!coords) return null;
              const typeInfo = TYPE_COLORS[loc.type] || { color: '#D4AF37' };
              return (
                <Marker key={loc.id} position={coords} icon={createIcon(typeInfo.color, loc.name.charAt(0).toUpperCase())}
                  eventHandlers={{ click: () => handleMarkerClick(loc) }}
                >
                  <Popup><div style={{fontFamily:'serif',minWidth:180}}>
                    <strong style={{fontSize:14}}>{loc.ancientName || loc.name}</strong>
                    <div style={{fontSize:10,opacity:0.6,marginTop:2}}>{typeInfo.label}{loc.modernCountry ? ` — ${loc.modernCountry}` : ''}</div>
                    <p style={{fontSize:12,marginTop:6,lineHeight:1.4}}>{loc.description?.substring(0,120)}...</p>
                  </div></Popup>
                </Marker>
              );
            })}

            {/* Historical: markers with sepia/bronze tones */}
            {activeLayer === 'historical' && locationMarkers.map((loc) => {
              const coords = getCoords(loc);
              if (!coords) return null;
              return (
                <Marker key={loc.id} position={coords} icon={createIcon('#A67B5B', loc.name.charAt(0))}
                  eventHandlers={{ click: () => handleMarkerClick(loc) }}
                >
                  <Popup><div style={{fontFamily:'serif',minWidth:180}}>
                    <strong style={{fontSize:14}}>{loc.ancientName || loc.name}</strong>
                    <div style={{fontSize:10,opacity:0.6,marginTop:2}}>{loc.region}</div>
                    <p style={{fontSize:12,marginTop:6,lineHeight:1.4}}>{loc.archaeology?.substring(0,100)}...</p>
                  </div></Popup>
                </Marker>
              );
            })}

            {/* Modern: blue/gray markers */}
            {activeLayer === 'modern' && locationMarkers.map((loc) => {
              const coords = getCoords(loc);
              if (!coords) return null;
              return (
                <Marker key={loc.id} position={coords} icon={createIcon('#5D6D7E', loc.name.charAt(0))}
                  eventHandlers={{ click: () => handleMarkerClick(loc) }}
                >
                  <Popup><div style={{fontFamily:'serif',minWidth:180}}>
                    <strong style={{fontSize:14}}>{loc.name}</strong>
                    <div style={{fontSize:10,opacity:0.6,marginTop:2}}>{loc.modernCountry}{loc.modernCity ? ` — ${loc.modernCity}` : ''}</div>
                    {loc.population && <div style={{fontSize:10,opacity:0.4,marginTop:2}}>{loc.population}</div>}
                  </div></Popup>
                </Marker>
              );
            })}

            {/* Journey Route */}
            {activeRoute && JOURNEY_ROUTES[activeRoute] && (
              <Polyline positions={JOURNEY_ROUTES[activeRoute].points}
                pathOptions={{color: JOURNEY_ROUTES[activeRoute].color, weight: 3, opacity: 0.8, dashArray: '8, 8'}} />
            )}
          </MapContainer>
        </div>

        {!selectedLoc && locationMarkers.length > 0 && (
          <p className="text-[9px] uppercase tracking-widest text-center opacity-30 mt-3">Click a marker to view details</p>
        )}

        {/* Detail Panel */}
        <AnimatePresence>
          {selectedLoc && (
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:20}}
              className="mt-4 p-5 bg-gold/5 border border-gold/20 rounded-2xl space-y-4"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center">
                    <MapPin className="text-gold" size={20} />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold">{activeLayer === 'modern' ? selectedLoc.name : (selectedLoc.ancientName || selectedLoc.name)}</h3>
                    {selectedLoc.region && <span className="text-[9px] uppercase tracking-wider opacity-50 font-bold">{selectedLoc.region}</span>}
                  </div>
                </div>
                <button onClick={() => setSelectedLoc(null)} className="p-1.5 hover:bg-gold/10 rounded-full transition-colors"><X size={16} /></button>
              </div>

              {/* Biblical layer detail */}
              {activeLayer === 'biblical' && (
                <>
                  <p className="text-sm leading-relaxed opacity-80">{selectedLoc.description}</p>
                  {selectedLoc.archaeology && (
                    <div className="p-3 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                      <h4 className="text-[9px] font-bold uppercase tracking-widest text-gold mb-1.5 flex items-center gap-1"><Landmark size={12} /> Archaeology</h4>
                      <p className="text-[11px] leading-relaxed opacity-70">{selectedLoc.archaeology}</p>
                    </div>
                  )}
                  {selectedLoc.scriptureReferences?.length > 0 && (
                    <div className="pt-3 border-t border-gold/10">
                      <h4 className="text-[9px] font-bold uppercase tracking-widest text-gold mb-2">Scripture References</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedLoc.scriptureReferences.map((ref, i) => (
                          <span key={i} className="px-2 py-1 bg-gold/10 text-gold text-[9px] font-bold rounded-lg border border-gold/20">{ref}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Timeline indicator */}
                  {selectedLoc.scriptureReferences?.length > 0 && (
                    <div className="pt-2">
                      <span className="text-[8px] font-mono opacity-40">Timeline: {selectedLoc.scriptureReferences[0]}</span>
                    </div>
                  )}
                  {/* Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button disabled className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/50 dark:bg-black/20 border border-taupe/20 text-[10px] font-bold uppercase tracking-wider opacity-40 cursor-not-allowed">
                      📖 Story Mode <span className="text-[7px] opacity-60">(Coming soon)</span>
                    </button>
                    <button disabled className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/50 dark:bg-black/20 border border-taupe/20 text-[10px] font-bold uppercase tracking-wider opacity-40 cursor-not-allowed">
                      🎥 Documentary Mode <span className="text-[7px] opacity-60">(Coming soon)</span>
                    </button>
                  </div>
                </>
              )}

              {/* Historical layer detail */}
              {activeLayer === 'historical' && (
                <>
                  <p className="text-sm leading-relaxed opacity-80">{selectedLoc.description}</p>
                  {selectedLoc.archaeology && (
                    <div className="p-3 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                      <h4 className="text-[9px] font-bold uppercase tracking-widest text-gold mb-1.5 flex items-center gap-1"><Landmark size={12} /> Archaeological Significance</h4>
                      <p className="text-[11px] leading-relaxed opacity-70">{selectedLoc.archaeology}</p>
                    </div>
                  )}
                  {selectedLoc.scriptureReferences?.length > 0 && (
                    <div className="pt-3 border-t border-gold/10">
                      <h4 className="text-[9px] font-bold uppercase tracking-widest text-gold mb-2">Historical References</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedLoc.scriptureReferences.map((ref, i) => (
                          <span key={i} className="px-2 py-1 bg-amber-600/10 text-amber-700 dark:text-amber-400 text-[9px] font-bold rounded-lg border border-amber-200/30">{ref}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Modern layer detail */}
              {activeLayer === 'modern' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedLoc.modernCountry && (
                      <div className="p-3 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[8px] uppercase tracking-widest opacity-40 font-bold">Country</span>
                        <p className="text-sm font-medium mt-0.5">{selectedLoc.modernCountry}</p>
                      </div>
                    )}
                    {selectedLoc.modernCity && (
                      <div className="p-3 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[8px] uppercase tracking-widest opacity-40 font-bold">Modern City</span>
                        <p className="text-sm font-medium mt-0.5">{selectedLoc.modernCity}</p>
                      </div>
                    )}
                    {selectedLoc.population && (
                      <div className="p-3 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[8px] uppercase tracking-widest opacity-40 font-bold">Population</span>
                        <p className="text-[11px] font-medium mt-0.5">{selectedLoc.population}</p>
                      </div>
                    )}
                    {selectedLoc.languages?.length > 0 && (
                      <div className="p-3 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[8px] uppercase tracking-widest opacity-40 font-bold">Languages</span>
                        <p className="text-[11px] font-medium mt-0.5">{selectedLoc.languages.join(', ')}</p>
                      </div>
                    )}
                  </div>
                  {selectedLoc.modernDescription && (
                    <div className="pt-3 border-t border-taupe/10">
                      <p className="text-sm leading-relaxed opacity-80">{selectedLoc.modernDescription}</p>
                    </div>
                  )}
                  {/* Photo */}
                  {selectedLoc.imageUrl ? (
                    <div className="rounded-xl overflow-hidden border border-taupe/20">
                      <img src={selectedLoc.imageUrl} alt={selectedLoc.name} className="w-full h-32 object-cover" />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-24 rounded-xl bg-white/30 dark:bg-black/20 border border-taupe/10 opacity-40">
                      <Camera size={20} className="mr-2" /> Photo coming soon
                    </div>
                  )}
                  {/* Current events button */}
                  <button disabled className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/50 dark:bg-black/20 border border-taupe/20 text-[10px] font-bold uppercase tracking-wider opacity-40 cursor-not-allowed">
                    <Globe size={14} /> Current Events <span className="text-[7px] opacity-60">(Coming soon)</span>
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MapCompanion;