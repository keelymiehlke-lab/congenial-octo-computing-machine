import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  Info,
  Book,
  Compass,
  Search,
  X,
  Layers,
  Crosshair,
  Route
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Journey routes: arrays of [lat, lng] coordinates
const JOURNEY_ROUTES = {
  abraham: {
    name: "Abraham's Journey",
    color: '#D4AF37',
    points: [
      [30.9646, 46.1044], // Ur
      [36.8667, 39.0333], // Harran
      [37.1667, 38.7833], // Gobekli Tepe area
      [36.2, 36.15],      // Antioch region
      [34.55, 38.2667],   // Palmyra region
      [32.5, 35.0],       // Shechem
      [31.7, 35.2],       // Bethlehem/Hebron area
      [31.525, 34.45],    // Gaza/Beersheba
      [30.0, 31.25],      // Egypt (optional)
    ]
  },
  exodus: {
    name: 'Exodus Route (Traditional)',
    color: '#C0392B',
    points: [
      [30.0, 31.25],   // Egypt/Goshen
      [30.6, 32.3],    // Succoth
      [29.5, 33.0],    // Red Sea crossing area
      [28.5, 34.0],    // Wilderness of Sin
      [29.5, 35.0],    // Rephidim area
      [28.5, 33.9],    // Mount Sinai (traditional location)
    ]
  }
};

const LOCATION_TYPES = {
  biblical_land: { label: 'Biblical Lands', color: '#2ECC71', icon: '🏞️' },
  mesopotamian_city: { label: 'Mesopotamian Cities', color: '#E67E22', icon: '🏛️' },
  canaanite_city: { label: 'Canaanite Cities', color: '#9B59B6', icon: '🏘️' },
  nation: { label: 'Nations', color: '#3498DB', icon: '🌍' },
  mountain: { label: 'Mountains', color: '#7F8C8D', icon: '⛰️' },
  imperial_city: { label: 'Imperial Cities', color: '#E74C3C', icon: '🏰' },
};

const MapCompanion = ({ profile, currentBook, currentChapter }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersLayer = useRef(null);
  const routesLayer = useRef(null);
  
  const [locations, setLocations] = useState([]);
  const [findings, setFindings] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [selectedFinding, setSelectedFinding] = useState(null);
  const [activeTab, setActiveTab] = useState('map');
  const [activeRoute, setActiveRoute] = useState(null);
  const [filterType, setFilterType] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const [useSatellite, setUseSatellite] = useState(false);

  // Load data
  useEffect(() => {
    Promise.all([
      fetch('/data/map_locations.json').then(r => r.json()),
      fetch('/data/archeology_findings.json').then(r => r.json())
    ]).then(([mapData, archData]) => {
      setLocations(mapData.locations || []);
      setFindings(archData.findings || []);
    });
  }, []);

  // Initialize Leaflet map
  useEffect(() => {
    if (typeof window === 'undefined' || mapInstance.current) return;
    
    const L = require('leaflet');
    require('leaflet/dist/leaflet.css');
    
    // Fix Leaflet default icon paths
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const map = L.map(mapRef.current, {
      center: [33, 38],
      zoom: 5,
      minZoom: 3,
      maxZoom: 10,
      zoomControl: false,
      attributionControl: false,
    });

    // Base maps
    const streetMap = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 10,
      attribution: '© OpenStreetMap'
    });

    const satelliteMap = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 10,
      attribution: '© Esri'
    });

    streetMap.addTo(map);

    // Zoom controls
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    mapInstance.current = map;
    markersLayer.current = L.layerGroup().addTo(map);
    routesLayer.current = L.layerGroup().addTo(map);
    
    setMapReady(true);

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  // Update markers when locations change or filter changes
  useEffect(() => {
    if (!mapReady || !mapInstance.current || !markersLayer.current) return;
    const L = require('leaflet');
    
    markersLayer.current.clearLayers();

    const filtered = filterType
      ? locations.filter(l => l.type === filterType)
      : locations;

    filtered.forEach(loc => {
      const typeInfo = LOCATION_TYPES[loc.type] || { color: '#D4AF37' };
      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: `<div style="
          width: 28px; height: 28px;
          background: ${typeInfo.color};
          border: 3px solid #fff;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; color: white; font-weight: bold;
          cursor: pointer; transition: transform 0.2s;
        " title="${loc.name}">${loc.name.charAt(0)}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -18],
      });

      // Check if coordinates are valid
      if (loc.latitude && loc.longitude) {
        const marker = L.marker([loc.latitude, loc.longitude], { icon: customIcon });
        marker.on('click', () => setSelectedLoc(loc));
        marker.bindTooltip(loc.name, { direction: 'top', offset: [0, -18] });
        markersLayer.current.addLayer(marker);
      }
    });
  }, [locations, filterType, mapReady]);

  // Update routes
  useEffect(() => {
    if (!mapReady || !mapInstance.current || !routesLayer.current) return;
    const L = require('leaflet');
    
    routesLayer.current.clearLayers();

    if (activeRoute && JOURNEY_ROUTES[activeRoute]) {
      const route = JOURNEY_ROUTES[activeRoute];
      const polyline = L.polyline(route.points, {
        color: route.color,
        weight: 3,
        opacity: 0.8,
        dashArray: '8, 8',
      });
      polyline.addTo(routesLayer.current);

      // Add start/end markers
      const startIcon = L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;background:#2ECC71;border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.3)"/>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      const endIcon = L.divIcon({
        className: '',
        html: `<div style="width:16px;height:16px;background:#E74C3C;border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,.3)"/>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      L.marker(route.points[0], { icon: startIcon }).addTo(routesLayer.current).bindTooltip(`Start: ${route.name}`);
      L.marker(route.points[route.points.length - 1], { icon: endIcon }).addTo(routesLayer.current).bindTooltip(`End: ${route.name}`);

      // Fit to route bounds
      mapInstance.current.fitBounds(polyline.getBounds().pad(0.1));
    }
  }, [activeRoute, mapReady]);

  const toggleRoute = (routeId) => {
    setActiveRoute(activeRoute === routeId ? null : routeId);
  };

  const typeList = Object.entries(LOCATION_TYPES);
  const typeCounts = {};
  locations.forEach(loc => {
    typeCounts[loc.type] = (typeCounts[loc.type] || 0) + 1;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Tab Switcher */}
      <div className="flex bg-taupe/10 p-1 m-4 rounded-lg">
        <button
          onClick={() => setActiveTab('map')}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'map' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        >
          <MapPin size={14} /> Map
        </button>
        <button
          onClick={() => setActiveTab('archaeology')}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'archaeology' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        >
          <Book size={14} /> Archaeology
        </button>
        <button
          onClick={() => setActiveTab('explore')}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 ${activeTab === 'explore' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        >
          <Search size={14} /> Explore
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-8">
        <AnimatePresence mode="wait">
          {/* Map Tab */}
          {activeTab === 'map' && (
            <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              {/* Layer Controls */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => { setFilterType(null); setActiveRoute(null); }}
                  className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-full border transition-all ${!filterType ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/20 opacity-60 hover:opacity-100'}`}
                >
                  <Layers size={10} className="inline mr-1" /> All ({locations.length})
                </button>
                {typeList.map(([key, val]) => (
                  <button
                    key={key}
                    onClick={() => setFilterType(key === filterType ? null : key)}
                    className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-full border transition-all ${filterType === key ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/10 opacity-60 hover:opacity-100'}`}
                  >
                    {val.icon} {val.label} ({typeCounts[key] || 0})
                  </button>
                ))}
              </div>

              {/* Journey Routes */}
              <div className="flex gap-2">
                {Object.entries(JOURNEY_ROUTES).map(([key, route]) => (
                  <button
                    key={key}
                    onClick={() => toggleRoute(key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider rounded-full border transition-all ${activeRoute === key ? 'bg-gold text-white border-gold' : 'bg-white/50 dark:bg-black/20 border-taupe/10 opacity-60 hover:opacity-100'}`}
                  >
                    <Route size={10} /> {route.name}
                  </button>
                ))}
              </div>

              {/* Map Container */}
              <div
                ref={mapRef}
                className="w-full aspect-[4/3] rounded-2xl border-2 border-taupe/20 overflow-hidden shadow-lg z-0"
                style={{ minHeight: '300px' }}
              />

              {!selectedLoc && (
                <p className="text-[9px] uppercase tracking-widest text-center opacity-30">
                  Click a marker to view location details
                </p>
              )}

              {/* Location Detail */}
              <AnimatePresence>
                {selectedLoc && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="p-5 bg-gold/5 border border-gold/20 rounded-2xl space-y-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center">
                          <MapPin className="text-gold" size={20} />
                        </div>
                        <div>
                          <h3 className="font-serif text-lg font-bold">{selectedLoc.name}</h3>
                          <span className="text-[9px] uppercase tracking-wider opacity-50 font-bold">
                            {LOCATION_TYPES[selectedLoc.type]?.label || selectedLoc.type}
                          </span>
                        </div>
                      </div>
                      <button onClick={() => setSelectedLoc(null)} className="p-1.5 hover:bg-gold/10 rounded-full transition-colors">
                        <X size={16} />
                      </button>
                    </div>

                    <p className="text-sm leading-relaxed opacity-80">{selectedLoc.description}</p>

                    {selectedLoc.ancient_region && (
                      <div className="flex items-center gap-2">
                        <Compass size={12} className="opacity-40" />
                        <span className="text-[10px] opacity-60">{selectedLoc.ancient_region}</span>
                      </div>
                    )}

                    {selectedLoc.modern_country && (
                      <div className="flex items-center gap-2">
                        <Info size={12} className="opacity-40" />
                        <span className="text-[10px] opacity-60">Modern: {selectedLoc.modern_country}</span>
                      </div>
                    )}

                    {selectedLoc.related_scriptures?.length > 0 && (
                      <div className="pt-3 border-t border-gold/10">
                        <h4 className="text-[9px] font-bold uppercase tracking-widest text-gold mb-2 flex items-center gap-1.5">
                          <Book size={12} /> Related Scriptures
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
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Archaeology Tab */}
          {activeTab === 'archaeology' && (
            <motion.div key="archaeology" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-2xl bg-gold/20 flex items-center justify-center">
                  <Book className="text-gold" size={20} />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold">Archaeological Findings</h3>
                  <p className="text-[9px] uppercase tracking-widest opacity-40 font-bold">{findings.length} discoveries</p>
                </div>
              </div>

              {findings.map((finding) => (
                <div
                  key={finding.id}
                  onClick={() => setSelectedFinding(selectedFinding?.id === finding.id ? null : finding)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer group ${
                    selectedFinding?.id === finding.id
                      ? 'border-gold bg-gold/5'
                      : 'border-taupe/20 bg-white/50 dark:bg-black/20 hover:border-gold'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-serif font-bold group-hover:text-gold transition-colors">{finding.name}</h4>
                    {finding.era && (
                      <span className="text-[8px] uppercase tracking-widest px-2 py-0.5 bg-gold/10 text-gold rounded-full font-bold">{finding.era}</span>
                    )}
                  </div>
                  <p className="text-xs opacity-70 leading-relaxed">{finding.significance}</p>
                  
                  {selectedFinding?.id === finding.id && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 pt-4 border-t border-taupe/10 space-y-3">
                      {finding.description && <p className="text-xs opacity-60 italic">{finding.description}</p>}
                      {finding.location && (
                        <p className="text-[10px] flex items-center gap-1 opacity-50">
                          <MapPin size={10} /> {finding.location}
                        </p>
                      )}
                      {finding.related_scriptures?.length > 0 && (
                        <div>
                          <h5 className="text-[8px] uppercase tracking-widest font-bold opacity-40 mb-1">Related Scriptures</h5>
                          <div className="flex flex-wrap gap-1">
                            {finding.related_scriptures.map((ref, i) => (
                              <span key={i} className="px-1.5 py-0.5 bg-gold/10 text-gold text-[8px] font-bold rounded">{ref}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              ))}
            </motion.div>
          )}

          {/* Explore Tab */}
          {activeTab === 'explore' && (
            <motion.div key="explore" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-2xl bg-gold/20 flex items-center justify-center">
                  <Compass className="text-gold" size={20} />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold">Biblical World Explorer</h3>
                  <p className="text-[9px] uppercase tracking-widest opacity-40 font-bold">All {locations.length} locations</p>
                </div>
              </div>

              {typeList.map(([key, val]) => {
                const typeLocs = locations.filter(l => l.type === key);
                if (typeLocs.length === 0) return null;
                return (
                  <div key={key} className="space-y-2">
                    <h4 className="text-[9px] uppercase tracking-widest font-black opacity-50 flex items-center gap-2 pt-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: val.color }} />
                      {val.label}
                      <span className="text-[8px] opacity-40">({typeLocs.length})</span>
                    </h4>
                    {typeLocs.map(loc => (
                      <div key={loc.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/40 dark:bg-black/20 border border-taupe/10">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ backgroundColor: val.color + '20', color: val.color }}>
                          {val.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{loc.name}</p>
                          {loc.modern_country && (
                            <p className="text-[9px] opacity-40 truncate">{loc.modern_country}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MapCompanion;