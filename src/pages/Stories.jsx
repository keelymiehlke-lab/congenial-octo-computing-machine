import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Play, Clock, BookOpen, Lock } from 'lucide-react';
import VerticalStoryPlayer from '../components/VerticalStoryPlayer';
import Paywall from '../components/Paywall';

const Stories = ({ profile, toggleTheme, isDarkMode }) => {
  const navigate = useNavigate();
  const [stories, setStories] = useState([]);
  const [selectedStory, setSelectedStory] = useState(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/vertical_stories.json')
      .then(res => res.json())
      .then(data => {
        setStories(data.stories);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading stories:", err);
        setLoading(false);
      });
  }, []);

  const getStoryThumbnail = (id) => {
    const thumbMap = {
      'vs_creation': 'creation.png',
      'vs_noah': 'noah_ark.png',
      'vs_david_goliath': 'david_goliath.png',
      'vs_jesus_miracles': 'jesus_birth.png',
      'vs_resurrection': 'jesus_resurrection.png',
      'vs_revelation_new_jerusalem': 'revelation.png'
    };
    return `/assets/${thumbMap[id] || 'manuscript_border.png'}`;
  };

  const handleStoryClick = (story, index) => {
    if (!profile.isPremium && index >= 1) {
      setShowPaywall(true);
    } else {
      setSelectedStory(story);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-parchment dark:bg-midnight">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 bg-gold/20 rounded-full border-2 border-gold/50 border-t-gold animate-spin" />
        <span className="font-sans text-xs uppercase tracking-widest opacity-50">Illuminating Narratives...</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-parchment dark:bg-midnight flex flex-col">
      {/* Header */}
      <header className="px-6 h-20 flex items-center justify-between border-b border-taupe/20 dark:border-soft-white/10 sticky top-0 bg-parchment/80 dark:bg-midnight/80 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/home')}
            className="p-2 hover:bg-taupe/10 rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-serif text-2xl font-bold">Visual Stories</h1>
        </div>
        <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center text-gold animate-pulse">
          <Play size={20} fill="currentColor" />
        </div>
      </header>

      <main className="flex-1 p-6 md:p-12 max-w-7xl mx-auto w-full">
        <div className="mb-12">
          <h2 className="font-serif text-4xl font-bold mb-4">Cinematic Blockbusters</h2>
          <p className="text-xl opacity-60 max-w-2xl font-serif leading-relaxed">
            Experience the Bible's most legendary conflicts, cataclysms, and triumphs reimagined as high-octane vertical visual blockbusters.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {stories.map((story, index) => {
            const isLocked = !profile.isPremium && index >= 1;
            return (
              <div 
                key={story.id}
                onClick={() => handleStoryClick(story, index)}
                className={`group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer shadow-xl shadow-black/5 hover:shadow-gold/10 transition-all hover:-translate-y-2 border border-taupe/10 dark:border-soft-white/5 ${isLocked ? 'grayscale opacity-80' : ''}`}
              >
                {/* Background Thumbnail */}
                <img 
                  src={getStoryThumbnail(story.id)} 
                  alt={story.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
                
                {/* Content */}
                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                  <div className="space-y-4 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-1 bg-gold text-[10px] font-bold text-white uppercase tracking-widest rounded">
                          Blockbuster
                        </span>
                        <span className="text-white/60 text-xs font-bold uppercase tracking-widest flex items-center gap-1">
                          <Clock size={12} /> {Math.ceil(story.total_slides * (story.slide_duration_seconds || 7))}s Duration
                        </span>
                      </div>
                      {isLocked && <Lock size={16} className="text-gold" />}
                    </div>
                    
                    <h3 className="text-white font-serif text-3xl font-bold leading-tight">
                      {story.title}
                    </h3>
                    
                    <div className="flex items-center gap-2 text-gold/80 text-sm font-serif italic">
                      <BookOpen size={14} /> {story.biblical_ref}
                    </div>
                    
                    <div className="pt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <button className="w-full py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-gold hover:border-gold transition-colors flex items-center justify-center gap-2">
                        {isLocked ? <Lock size={14} /> : <Play size={14} fill="currentColor" />} {isLocked ? 'Unlock Movie' : 'Launch Blockbuster'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Full-screen Player Overlay */}
      {selectedStory && (
        <VerticalStoryPlayer 
          story={selectedStory} 
          onClose={() => setSelectedStory(null)} 
        />
      )}

      {/* Paywall Overlay */}
      {showPaywall && (
        <Paywall 
          onUnlock={() => {
            const updatedProfile = { ...profile, isPremium: true };
            localStorage.setItem('canon_context_profile', JSON.stringify(updatedProfile));
            window.location.reload();
          }} 
          onClose={() => setShowPaywall(false)} 
        />
      )}
    </div>
  );
};

export default Stories;
