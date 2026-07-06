import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  MapPin,
  Info,
  Book,
  Compass,
  Layers,
  Route,
  X,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon paths for Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const JOURNEY_ROUTES = {
  abraham: {
    name: "Abraham's Journey",
    color: '#D4AF37',
    points: [
      [30.9646, 46.1044],
      [36.8667, 39.0333],
      [36.2, 36.15],
      [34.55, 38.2667],
      [32.5, 35.0],
      [31.7, 35.2],
      [31.525, 34.45],
      [30.0, 31.25],
    ]
  },
  exodus: {
    name: 'Exodus Route',
    color: '#C0392B',
    points: [
      [30.0, 31.25],
      [30.6, 32.3],
      [29.5, 33.0],
      [28.5, 34.0],
      [29.5, 35.0],
      [28.5, 33.9],
    ]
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

function createIcon(color, initial) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:30px;height:30px;
      background:${color};
      border:3px solid #fff;
      border-radius:50%;
      box-shadow:0 2px 8px rgba(0,0,0,0.3);
      display:flex;align-items:center;justify-content:center;
      font-size:11px;color:white;font-weight:bold;
      cursor:pointer;
    ">${initial}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -18],
  });
}

function MapBoundsFitter({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 1) {
      try {
        map.fitBounds(bounds, { padding: [40, 40] });
      } catch (e) { /* ignore */ }
    }
  }, [bounds, map]);
  return null;
}

const MapCompanion = ({ profile, currentBook, currentChapter }) => {
  const [locations, setLocations] = useState([]);
  const [findings, setFindings] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [activeTab, setActiveTab] = useState('biblical');
  const [activeRoute, setActiveRoute] = useState(null);
  const [layerFilter, setLayerFilter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRouteDropdown, setShowRouteDropdown] = useState(false);
  const detailRef = useRef(null);

  useEffect(() => {
    Promise.all([
      fetch('/data/map_locations.json').then(r => r.json().catch(() => ({ locations: [] }))),
      fetch('/data/archeology_findings.json').then(r => r.json().catch(() => ({ findings: [] })))
    ]).then(([mapData, archData]) => {
      setLocations(mapData.locations || []);
      setFindings(archData.findings || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const locationMarkers = useMemo(() => {
    const filtered = layerFilter
      ? locations.filter(l => l.type === layerFilter)
      : locations;
    return filtered.filter(l => l.latitude && l.longitude);
  }, [locations, layerFilter]);

  const routeBounds = useMemo(() => {
    if (!activeRoute || !JOURNEY_ROUTES[activeRoute]) return null;
    const pts = JOURNEY_ROUTES[activeRoute].points;
    return pts.length > 1 ? pts : null;
  }, [activeRoute]);

  const handleMarkerClick = useCallback((loc) => {
    setSelectedLoc(loc);
  }, []);

  if (loading) return (
    <div className="p-8 text-center animate-pulse opacity-50">
      <Compass size={32} className="mx-auto text-gold mb-3" />
      <p className="font-serif italic text-gold/60">Loading map data...</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      {/* Layer Tab Switcher */}
      <div className="flex bg-taupe/10 p-1 m-4 rounded-lg">
        <button
          onClick={() => setActiveTab('biblical')}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'biblical' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        >
          <Book size={14} /> Biblical
        </button>
        <button
          onClick={() => setActiveTab('modern')}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'modern' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        >
          <MapPin size={14} /> Modern
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-8">
        {/* Layer Filter */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <button
            onClick={() => setLayerFilter(null)}
            className={`px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider rounded-full border transition-all ${!layerFilter ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/20 opacity-60 hover:opacity-100'}`}
          >
            <Layers size={10} className="inline mr-1" /> All ({locations.length})
          </button>
          {Object.entries(TYPE_COLORS).map(([key, val]) => {
            const count = locations.filter(l => l.type === key).length;
            if (count === 0) return null;
            return (
              <button
                key={key}
                onClick={() => setLayerFilter(key === layerFilter ? null : key)}
                className={`px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider rounded-full border transition-all ${layerFilter === key ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/10 opacity-60 hover:opacity-100'}`}
              >
                {val.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Journey Selector */}
        <div className="relative mb-3">
          <button
            onClick={() => setShowRouteDropdown(!showRouteDropdown)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-white/50 dark:bg-black/20 border border-taupe/20 hover:border-gold transition-all"
          >
            <span className="flex items-center gap-2">
              <Route size={14} className="text-gold" />
              {activeRoute ? JOURNEY_ROUTES[activeRoute].name : 'Select Journey Route'}
            </span>
            <ChevronDown size={14} className={`transition-transform ${showRouteDropdown ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {showRouteDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-midnight border border-taupe/20 rounded-xl shadow-xl z-20 overflow-hidden"
              >
                <button
                  onClick={() => { setActiveRoute(null); setShowRouteDropdown(false); }}
                  className={`w-full text-left px-3 py-2 text-[10px] font-bold uppercase tracking-wider hover:bg-gold/5 transition-all ${!activeRoute ? 'bg-gold/10 text-gold' : ''}`}
                >
                  None
                </button>
                {Object.entries(JOURNEY_ROUTES).map(([key, route]) => (
                  <button
                    key={key}
                    onClick={() => { setActiveRoute(key); setShowRouteDropdown(false); }}
                    className={`w-full text-left px-3 py-2 text-[10px] font-bold uppercase tracking-wider hover:bg-gold/5 transition-all flex items-center gap-2 ${activeRoute === key ? 'bg-gold/10 text-gold' : ''}`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: route.color }} />
                    {route.name}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Map */}
        <div className="w-full aspect-[4/3] rounded-2xl border-2 border-taupe/20 overflow-hidden shadow-lg z-0" style={{ minHeight: '280px' }}>
          <MapContainer
            center={[32, 37]}
            zoom={5}
            minZoom={3}
            maxZoom={10}
            className="w-full h-full"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapBoundsFitter bounds={routeBounds} />

            {/* Location Markers */}
            {locationMarkers.map((loc) => {
              const typeInfo = TYPE_COLORS[loc.type] || { color: '#D4AF37' };
              const initial = loc.name.charAt(0).toUpperCase();
              return (
                <Marker
                  key={loc.id}
                  position={[loc.latitude, loc.longitude]}
                  icon={createIcon(typeInfo.color, initial)}
                  eventHandlers={{ click: () => handleMarkerClick(loc) }}
                >
                  <Popup>
                    <div style={{ fontFamily: 'serif', minWidth: '180px' }}>
                      <strong style={{ fontSize: '14px' }}>{loc.name}</strong>
                      <div style={{ fontSize: '10px', opacity: 0.6, marginTop: 2 }}>
                        {typeInfo.label}{loc.modern_country ? ` — ${loc.modern_country}` : ''}
                      </div>
                      <p style={{ fontSize: '12px', marginTop: 6, lineHeight: 1.4 }}>
                        {loc.description?.length > 120 ? loc.description.substring(0, 120) + '...' : loc.description || ''}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* Journey Route Polyline */}
            {activeRoute && JOURNEY_ROUTES[activeRoute] && (
              <Polyline
                positions={JOURNEY_ROUTES[activeRoute].points}
                pathOptions={{
                  color: JOURNEY_ROUTES[activeRoute].color,
                  weight: 3,
                  opacity: 0.8,
                  dashArray: '8, 8',
                }}
              />
            )}
          </MapContainer>
        </div>

        {!selectedLoc && locationMarkers.length > 0 && (
          <p className="text-[9px] uppercase tracking-widest text-center opacity-30 mt-3">
            Click a marker to view details
          </p>
        )}

        {/* Location Detail Panel */}
        <AnimatePresence>
          {selectedLoc && (
            <motion.div
              ref={detailRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mt-4 p-5 bg-gold/5 border border-gold/20 rounded-2xl space-y-4"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center">
                    <MapPin className="text-gold" size={20} />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold">{selectedLoc.name}</h3>
                    {selectedLoc.type && (
                      <span className="text-[9px] uppercase tracking-wider opacity-50 font-bold">
                        {TYPE_COLORS[selectedLoc.type]?.label || selectedLoc.type}
                      </span>
                    )}
                  </div>
                </div>
                <button onClick={() => setSelectedLoc(null)} className="p-1.5 hover:bg-gold/10 rounded-full transition-colors">
                  <X size={16} />
                </button>
              </div>

              {/* Biblical Tab Content */}
              {activeTab === 'biblical' && (
                <>
                  <p className="text-sm leading-relaxed opacity-80">{selectedLoc.description}</p>
                  {selectedLoc.ancient_region && (
                    <div className="flex items-center gap-2">
                      <Compass size={12} className="opacity-40 shrink-0" />
                      <span className="text-[10px] opacity-60">{selectedLoc.ancient_region}</span>
                    </div>
                  )}
                  {selectedLoc.related_scriptures?.length > 0 && (
                    <div className="pt-3 border-t border-gold/10">
                      <h4 className="text-[9px] font-bold uppercase tracking-widest text-gold mb-2 flex items-center gap-1.5">
                        <Book size={12} /> Scripture References
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedLoc.related_scriptures.map((ref, i) => (
                          <span key={i} className="px-2 py-1 bg-gold/10 text-gold text-[9px] font-bold rounded-lg border border-gold/20">
                            {ref}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Archaeology for this location */}
                  {findings.filter(f => f.location && selectedLoc.name.includes(f.location?.split(',')[0])).length > 0 && (
                    <div className="pt-3 border-t border-gold/10">
                      <h4 className="text-[9px] font-bold uppercase tracking-widest text-gold mb-2 flex items-center gap-1.5">
                        <Info size={12} /> Archaeology
                      </h4>
                      {findings.filter(f => f.location && selectedLoc.name.includes(f.location?.split(',')[0])).slice(0, 3).map(f => (
                        <div key={f.id} className="p-2 mb-2 bg-white/40 dark:bg-black/20 rounded-xl border border-taupe/10">
                          <p className="text-[11px] font-bold">{f.name}</p>
                          <p className="text-[10px] opacity-60">{f.significance?.substring(0, 80)}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* Modern Tab Content */}
              {activeTab === 'modern' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedLoc.modern_country && (
                      <div className="p-3 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[8px] uppercase tracking-widest opacity-40 font-bold">Country</span>
                        <p className="text-sm font-medium mt-0.5">{selectedLoc.modern_country}</p>
                      </div>
                    )}
                    {selectedLoc.ancient_region && (
                      <div className="p-3 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <span className="text-[8px] uppercase tracking-widest opacity-40 font-bold">Ancient Region</span>
                        <p className="text-sm font-medium mt-0.5">{selectedLoc.ancient_region}</p>
                      </div>
                    )}
                  </div>
                  {selectedLoc.description && (
                    <div className="pt-3 border-t border-taupe/10">
                      <p className="text-sm leading-relaxed opacity-80">{selectedLoc.description}</p>
                    </div>
                  )}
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