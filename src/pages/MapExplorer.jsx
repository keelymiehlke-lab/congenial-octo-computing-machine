import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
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
import Paywall from '../components/Paywall';

const MapExplorer = ({ profile }) => {
  const navigate = useNavigate();
  const [locations, setLocations] = useState([]);
  const [findings, setFindings] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [selectedFinding, setSelectedFinding] = useState(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [activeTab, setActiveTab] = useState('map'); // 'map' or 'archaeology'

  const navigateToScripture = (ref) => {
    const bookMap = {
      'Genesis': 'gen', 'Exodus': 'exo', 'Leviticus': 'lev', 'Numbers': 'num', 'Deuteronomy': 'deu',
      'Joshua': 'jos', 'Judges': 'jdg', 'Ruth': 'rut', '1 Samuel': '1sa', '2 Samuel': '2sa',
      '1 Kings': '1ki', '2 Kings': '2ki', '1 Chronicles': '1ch', '2 Chronicles': '2ch',
      'Ezra': 'ezr', 'Nehemiah': 'neh', 'Esther': 'est', 'Job': 'job', 'Psalms': 'psa', 'Psalm': 'psa',
      'Proverbs': 'pro', 'Ecclesiastes': 'ecc', 'Song of Solomon': 'sng', 'Song of Songs': 'sng',
      'Isaiah': 'isa', 'Jeremiah': 'jer', 'Lamentations': 'lam', 'Ezekiel': 'ezk', 'Daniel': 'dan',
      'Hosea': 'hos', 'Joel': 'jol', 'Amos': 'amo', 'Obadiah': 'oba', 'Jonah': 'jnh',
      'Micah': 'mic', 'Nahum': 'nam', 'Habakkuk': 'hab', 'Zephaniah': 'zep', 'Haggai': 'hag',
      'Zechariah': 'zec', 'Malachi': 'mal', 'Matthew': 'mat', 'Mark': 'mrk', 'Luke': 'luk',
      'John': 'jhn', 'Acts': 'act', 'Romans': 'rom', '1 Corinthians': '1co', '2 Corinthians': '2co',
      'Galatians': 'gal', 'Ephesians': 'eph', 'Philippians': 'php', 'Colossians': 'col',
      '1 Thessalonians': '1th', '2 Thessalonians': '2th', '1 Timothy': '1ti', '2 Timothy': '2ti',
      'Titus': 'tit', 'Philemon': 'phm', 'Hebrews': 'heb', 'James': 'jas', '1 Peter': '1pe',
      '2 Peter': '2pe', '1 John': '1jn', '2 John': '2jn', '3 John': '3jn', 'Jude': 'jud',
      'Revelation': 'rev'
    };

    const nonCanonical = ['Enoch', 'Jubilees', 'Gnostic', 'Thomas', 'Mary', 'Judas', 'Philip', 'Truth', 'Egyptians'];
    if (nonCanonical.some(book => ref.includes(book))) {
      navigate('/library');
      return;
    }

    let bookId = null;
    let chapter = 1;
    const sortedBookNames = Object.keys(bookMap).sort((a, b) => b.length - a.length);

    for (const name of sortedBookNames) {
      if (ref.startsWith(name)) {
        bookId = bookMap[name];
        const afterBook = ref.slice(name.length).trim();
        const chapterMatch = afterBook.match(/^(\d+)/);
        if (chapterMatch) {
          chapter = parseInt(chapterMatch[1], 10);
        }
        break;
      }
    }

    if (bookId) {
      navigate(`/reader?book=${bookId}&chapter=${chapter}`);
    } else {
      navigate('/library');
    }
  };

  useEffect(() => {
    // Load map locations
    fetch('/data/map_locations.json')
      .then(res => res.json())
      .then(data => setLocations(data.locations));

    // Load archaeology findings
    fetch('/data/archeology_findings.json')
      .then(res => res.json())
      .then(data => setFindings(data.findings));
  }, []);

  const hotspots = [
    { id: 'rome', name: 'Rome', x: 150, y: 200 },
    { id: 'egypt_land', name: 'Egypt', x: 400, y: 800 },
    { id: 'shechem', name: 'Canaan', x: 600, y: 650 }, // Using Shechem/Jerusalem area for Canaan
    { id: 'babylon', name: 'Babylon', x: 850, y: 550 },
    { id: 'eden', name: 'Eden', x: 900, y: 450 },
  ];

  const handleLocClick = (hotspot) => {
    if (!profile.isPremium) {
      setShowPaywall(true);
      return;
    }
    const fullLoc = locations.find(l => l.id === hotspot.id);
    setSelectedLoc(fullLoc || { name: hotspot.name, description: 'Details coming soon.' });
  };

  const handleFindingClick = (finding, index) => {
    if (!profile.isPremium && index >= 4) {
      setShowPaywall(true);
      return;
    }
    setSelectedFinding(finding);
  };

  return (
    <div className="min-h-screen bg-parchment dark:bg-midnight flex flex-col overflow-hidden">
      {/* Header */}
      <header className="px-6 h-16 flex items-center justify-between border-b border-taupe/20 dark:border-soft-white/10 bg-parchment/80 dark:bg-midnight/80 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/home')} className="p-2 hover:bg-taupe/10 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-serif text-xl font-bold">Historical Explorer</h1>
        </div>
        
        <div className="flex bg-taupe/10 p-1 rounded-lg">
          <button 
            onClick={() => setActiveTab('map')}
            className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'map' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
          >
            World Map
          </button>
          <button 
            onClick={() => setActiveTab('archaeology')}
            className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'archaeology' ? 'bg-gold text-white shadow-md' : 'opacity-60'}`}
          >
            Archaeology
          </button>
        </div>
      </header>

      <div className="flex-1 relative flex">
        {/* Main Content Area */}
        <main className="flex-1 relative overflow-auto bg-parchment-aged dark:bg-deep-navy/20">
          {activeTab === 'map' ? (
            <div className="min-w-[1024px] min-h-[1024px] relative mx-auto my-8 border-4 border-taupe/20 rounded-xl overflow-hidden shadow-2xl bg-white dark:bg-midnight">
              {/* Map Image */}
              <img 
                src="/assets/ancient_near_east_base.png" 
                alt="Ancient Near East Map"
                className="absolute inset-0 w-full h-full object-cover opacity-90 grayscale-[0.2]"
              />
              
              {/* SVG Overlay */}
              <svg viewBox="0 0 1024 1024" className="absolute inset-0 w-full h-full z-10">
                {/* Paul's Journey Path */}
                <path 
                  d="M600,650 L550,550 L450,450 L300,300 L150,200" 
                  fill="none" 
                  stroke="#D4AF37" 
                  strokeWidth="3" 
                  strokeDasharray="8,8" 
                  opacity="0.6" 
                />
                
                {/* Hotspots */}
                {hotspots.map((spot) => (
                  <g 
                    key={spot.id} 
                    className="cursor-pointer group" 
                    onClick={() => handleLocClick(spot)}
                  >
                    <motion.circle 
                      cx={spot.x} 
                      cy={spot.y} 
                      r="12" 
                      fill="#D4AF37"
                      className="drop-shadow-lg"
                      whileHover={{ r: 18 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    />
                    <circle cx={spot.x} cy={spot.y} r="6" fill="white" />
                    <text 
                      x={spot.x} 
                      y={spot.y + 35} 
                      textAnchor="middle" 
                      className="fill-charcoal dark:fill-white font-serif text-sm font-bold pointer-events-none drop-shadow-sm"
                    >
                      {spot.name}
                    </text>
                  </g>
                ))}
              </svg>
              
              {/* Legend */}
              <div className="absolute bottom-8 left-8 bg-white/90 dark:bg-midnight/90 p-4 rounded-lg border border-taupe/20 backdrop-blur-sm z-20">
                <h4 className="text-[10px] font-bold uppercase tracking-widest mb-2 opacity-50">Map Legend</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 bg-gold rounded-full" />
                    <span>Biblical Location</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className="w-6 h-0.5 border-t-2 border-dashed border-gold" />
                    <span>Paul's Journey</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 md:p-12 max-w-5xl mx-auto space-y-12 pb-32">
              <div className="space-y-4">
                <h2 className="font-serif text-4xl font-bold">Archaeological Findings</h2>
                <p className="text-xl opacity-60 font-serif leading-relaxed">
                  Explore the physical evidence that uncovers the historical reality of the biblical narrative.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {findings.map((finding, index) => (
                  <div 
                    key={finding.id}
                    onClick={() => handleFindingClick(finding, index)}
                    className="p-6 rounded-2xl border border-taupe/20 dark:border-soft-white/10 bg-white dark:bg-midnight/40 hover:border-gold transition-all cursor-pointer group shadow-sm hover:shadow-xl hover:shadow-gold/5"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-taupe/5 dark:bg-soft-white/5 rounded-xl group-hover:bg-gold/10 group-hover:text-gold transition-colors">
                        <History size={24} />
                      </div>
                      <span className="text-[10px] font-bold text-gold uppercase tracking-widest">{finding.discovery_date}</span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold mb-2">{finding.name}</h3>
                    <p className="text-sm opacity-60 line-clamp-3 mb-4 leading-relaxed italic">{finding.significance}</p>
                    
                    {finding.related_scriptures && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {finding.related_scriptures.slice(0, 3).map((ref, i) => (
                          <span 
                            key={i} 
                            onClick={(e) => { e.stopPropagation(); navigateToScripture(ref); }}
                            className="px-2 py-1 bg-gold/10 text-gold text-[9px] font-bold rounded hover:bg-gold hover:text-white transition-colors cursor-pointer"
                          >
                            {ref}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold opacity-0 group-hover:opacity-100 transition-opacity">
                      Read Details <ArrowRight size={14} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Sidebar Panel for Details */}
        <AnimatePresence>
          {(selectedLoc || selectedFinding) && (
            <motion.aside 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute md:relative top-0 right-0 h-full w-full md:w-96 bg-white dark:bg-midnight border-l border-taupe/20 z-40 overflow-y-auto shadow-2xl"
            >
              <div className="sticky top-0 bg-white/80 dark:bg-midnight/80 backdrop-blur-md p-6 border-b border-taupe/10 flex justify-between items-center z-10">
                <h3 className="font-serif text-xl font-bold flex items-center gap-2">
                  {selectedLoc ? <MapPin size={20} className="text-gold" /> : <History size={20} className="text-gold" />}
                  {selectedLoc ? 'Location Info' : 'Finding Details'}
                </h3>
                <button 
                  onClick={() => { setSelectedLoc(null); setSelectedFinding(null); }}
                  className="p-2 hover:bg-taupe/10 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 space-y-8">
                {selectedLoc && (
                  <>
                    <div className="space-y-4">
                      <h2 className="text-3xl font-serif font-bold leading-tight">{selectedLoc.name}</h2>
                      <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-1 bg-taupe/10 text-[10px] font-bold uppercase tracking-widest rounded">{selectedLoc.ancient_region}</span>
                        <span className="px-2 py-1 bg-gold/10 text-gold text-[10px] font-bold uppercase tracking-widest rounded">{selectedLoc.modern_country}</span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                        <Info size={14} /> Description
                      </h4>
                      <p className="text-sm leading-relaxed opacity-80">{selectedLoc.description}</p>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                        <Compass size={14} /> Biblical Significance
                      </h4>
                      <p className="text-sm leading-relaxed font-serif italic text-gold">{selectedLoc.significance}</p>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                        <Book size={14} /> Related Scriptures
                      </h4>
                      <div className="space-y-2">
                        {selectedLoc.related_scriptures?.map((ref, idx) => (
                          <div key={idx} onClick={() => navigateToScripture(ref)} className="flex items-center justify-between p-3 bg-taupe/5 dark:bg-soft-white/5 rounded-lg text-sm group hover:bg-gold/10 transition-colors cursor-pointer">
                            <span>{ref}</span>
                            <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {selectedFinding && (
                  <>
                    <div className="space-y-4">
                      <h2 className="text-3xl font-serif font-bold leading-tight">{selectedFinding.name}</h2>
                      <div className="space-y-1">
                        <p className="text-xs font-bold uppercase tracking-widest opacity-50">Discovered</p>
                        <p className="text-sm">{selectedFinding.discovery_date} in {selectedFinding.discovery_location}</p>
                      </div>
                    </div>

                    <div className="space-y-4 p-4 bg-parchment-aged dark:bg-deep-navy/40 rounded-xl border border-taupe/10">
                      <h4 className="text-xs font-bold uppercase tracking-widest opacity-50">Significance</h4>
                      <p className="text-sm leading-relaxed italic">{selectedFinding.significance}</p>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest opacity-50">Full Description</h4>
                      <p className="text-sm leading-relaxed opacity-80">{selectedFinding.description}</p>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest opacity-50">Biblical Connections</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedFinding.related_scriptures?.map((ref, idx) => (
                          <span key={idx} onClick={() => navigateToScripture(ref)} className="px-3 py-1.5 bg-gold/10 text-gold text-xs font-bold rounded-lg border border-gold/20 cursor-pointer hover:bg-gold hover:text-white transition-colors">
                            {ref}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Action Tip */}
      {!selectedLoc && !selectedFinding && activeTab === 'map' && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-midnight/80 text-white px-6 py-3 rounded-full backdrop-blur-md flex items-center gap-3 border border-white/20 animate-bounce pointer-events-none z-30">
          <MapPin size={18} className="text-gold" />
          <span className="text-xs font-bold uppercase tracking-widest">Select a hotspot to explore</span>
        </div>
      )}
      {/* Paywall Overlay */}
      {showPaywall && (
        <Paywall 
          onUnlock={() => {
            const updatedProfile = { ...profile, isPremium: true };
            localStorage.setItem('canon_context_profile', JSON.stringify(updatedProfile));
            window.location.reload(); // Reload to refresh profile across app
          }} 
          onClose={() => setShowPaywall(false)} 
        />
      )}
    </div>
  );
};

export default MapExplorer;
