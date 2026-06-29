import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Info, 
  Book, 
  Compass, 
  Search,
  X,
  History,
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MapCompanion = ({ profile, currentBook, currentChapter }) => {
  const [locations, setLocations] = useState([]);
  const [findings, setFindings] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [selectedFinding, setSelectedFinding] = useState(null);
  const [activeTab, setActiveTab] = useState('map'); // 'map' or 'archaeology'

  useEffect(() => {
    fetch('/data/map_locations.json')
      .then(res => res.json())
      .then(data => setLocations(data.locations));

    fetch('/data/archeology_findings.json')
      .then(res => res.json())
      .then(data => setFindings(data.findings));
  }, []);

  const hotspots = [
    { id: 'rome', name: 'Rome', x: 150, y: 200 },
    { id: 'egypt_land', name: 'Egypt', x: 400, y: 800 },
    { id: 'shechem', name: 'Canaan', x: 600, y: 650 },
    { id: 'babylon', name: 'Babylon', x: 850, y: 550 },
    { id: 'eden', name: 'Eden', x: 900, y: 450 },
  ];

  const handleLocClick = (hotspot) => {
    const fullLoc = locations.find(l => l.id === hotspot.id);
    setSelectedLoc(fullLoc || { name: hotspot.name, description: 'Details coming soon.' });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex bg-taupe/10 p-1 m-4 rounded-lg">
        <button 
          onClick={() => setActiveTab('map')}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'map' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        >
          Map
        </button>
        <button 
          onClick={() => setActiveTab('archaeology')}
          className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'archaeology' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
        >
          Archaeology
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-8">
        {activeTab === 'map' ? (
          <div className="relative aspect-square w-full border-2 border-taupe/20 rounded-xl overflow-hidden shadow-lg bg-white dark:bg-midnight">
            <img 
              src="/assets/ancient_near_east_base.png" 
              alt="Ancient Near East Map"
              className="absolute inset-0 w-full h-full object-cover opacity-90"
            />
            <svg viewBox="0 0 1024 1024" className="absolute inset-0 w-full h-full z-10">
              {hotspots.map((spot) => (
                <g key={spot.id} className="cursor-pointer" onClick={() => handleLocClick(spot)}>
                  <circle cx={spot.x} cy={spot.y} r="15" fill="#D4AF37" opacity="0.6" />
                  <circle cx={spot.x} cy={spot.y} r="6" fill="#D4AF37" />
                </g>
              ))}
            </svg>
          </div>
        ) : (
          <div className="space-y-4">
            {findings.map((finding) => (
              <div 
                key={finding.id}
                onClick={() => setSelectedFinding(finding)}
                className="p-4 rounded-xl border border-taupe/20 dark:border-soft-white/10 bg-white/50 dark:bg-black/20 hover:border-gold transition-all cursor-pointer group"
              >
                <h3 className="font-serif text-lg font-bold group-hover:text-gold">{finding.name}</h3>
                <p className="text-xs opacity-60 line-clamp-2 italic">{finding.significance}</p>
              </div>
            ))}
          </div>
        )}

        {/* Selected Detail */}
        <AnimatePresence>
          {(selectedLoc || selectedFinding) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-6 bg-gold/5 border border-gold/20 rounded-2xl space-y-4"
            >
              <div className="flex justify-between items-start">
                <h3 className="font-serif text-xl font-bold">
                  {selectedLoc?.name || selectedFinding?.name}
                </h3>
                <button onClick={() => { setSelectedLoc(null); setSelectedFinding(null); }}>
                  <X size={16} />
                </button>
              </div>
              <p className="text-sm leading-relaxed opacity-80">
                {selectedLoc?.description || selectedFinding?.description}
              </p>
              <div className="pt-4 border-t border-gold/10">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-gold mb-2">Related Scriptures</h4>
                <div className="flex flex-wrap gap-2">
                  {(selectedLoc?.related_scriptures || selectedFinding?.related_scriptures)?.map((ref, idx) => (
                    <span key={idx} className="px-2 py-1 bg-gold/10 text-gold text-[9px] font-bold rounded">
                      {ref}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MapCompanion;
