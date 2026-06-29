import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX, X, ChevronUp } from 'lucide-react';

const VerticalStoryPlayer = ({ story, onClose }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressInterval = useRef(null);
  const audioRef = useRef(null);

  const currentSlide = story.slides[currentSlideIndex];
  const slideDuration = (story.slide_duration_seconds || 10) * 1000;

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(error => {
          // Robust handling of play restrictions
          console.log("Audio play deferred until user interaction", error);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      const startTime = Date.now() - (progress / 100) * slideDuration;
      progressInterval.current = setInterval(() => {
        const elapsedTime = Date.now() - startTime;
        const newProgress = (elapsedTime / slideDuration) * 100;

        if (newProgress >= 100) {
          handleNextSlide();
        } else {
          setProgress(newProgress);
        }
      }, 50);
    } else {
      clearInterval(progressInterval.current);
    }

    return () => clearInterval(progressInterval.current);
  }, [isPlaying, currentSlideIndex, progress]);

  const handleNextSlide = () => {
    if (currentSlideIndex < story.slides.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const handlePrevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
      setProgress(0);
    }
  };

  const handleTap = (e) => {
    const x = e.clientX;
    const width = window.innerWidth;
    if (x < width * 0.3) {
      handlePrevSlide();
    } else {
      handleNextSlide();
    }
  };

  const togglePlay = (e) => {
    e.stopPropagation();
    setIsPlaying(!isPlaying);
  };

  const getSlideImage = (slide) => {
    const assetMap = {
      'vs_creation': { 1: 'creation.png' },
      'vs_noah': { 3: 'noah_ark.png' },
      'vs_david_goliath': { 2: 'david_goliath.png' },
      'vs_jesus_miracles': { 1: 'jesus_birth.png' },
      'vs_resurrection': { 1: 'jesus_resurrection.png' },
      'vs_revelation_new_jerusalem': { 4: 'revelation.png' }
    };

    const storyAssets = assetMap[story.id] || {};
    const assetName = storyAssets[slide.slide_number];
    
    if (assetName) return `/assets/${assetName}`;
    
    const firstAsset = Object.values(storyAssets)[0];
    return firstAsset ? `/assets/${firstAsset}` : '/assets/manuscript_border.png';
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden">
      <div 
        className="relative w-full h-full max-w-[500px] aspect-[9/16] bg-deep-navy shadow-2xl overflow-hidden"
        onClick={handleTap}
        onMouseDown={() => setIsPlaying(false)}
        onMouseUp={() => setIsPlaying(true)}
        onTouchStart={() => setIsPlaying(false)}
        onTouchEnd={() => setIsPlaying(true)}
      >
        {/* Background Audio */}
        <audio 
          ref={audioRef}
          src="/assets/darkambient.mp3"
          loop
          muted={isMuted}
        />

        {/* Progress Bar */}
        <div className="absolute top-4 left-0 right-0 z-20 flex gap-1 px-4">
          {story.slides.map((_, index) => (
            <div key={index} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gold-bright transition-all duration-100 ease-linear"
                style={{ 
                  width: index === currentSlideIndex ? `${progress}%` : index < currentSlideIndex ? '100%' : '0%' 
                }}
              />
            </div>
          ))}
        </div>

        {/* Header Controls */}
        <div className="absolute top-8 left-0 right-0 z-20 flex justify-between px-4 items-center">
          <button onClick={(e) => { e.stopPropagation(); onClose(); }} className="text-white drop-shadow-md p-2">
            <X size={24} />
          </button>
          <div className="flex gap-2">
            <button onClick={(e) => { e.stopPropagation(); setIsMuted(!isMuted); }} className="text-white drop-shadow-md p-2">
              {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
            </button>
          </div>
        </div>

        {/* Slide Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlideIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              <img 
                src={getSlideImage(currentSlide)} 
                alt={currentSlide.content.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
            </div>

            {/* Play/Pause Indicator Overlay (Centered) */}
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                <div className="bg-black/40 rounded-full p-6 backdrop-blur-sm border border-white/20">
                  <Pause size={48} className="text-white" fill="white" />
                </div>
              </div>
            )}

            {/* Text Content */}
            <div className="absolute bottom-16 left-0 right-0 px-6 pb-8 text-left z-10">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-gold-bright font-sans text-xs tracking-[0.2em] uppercase mb-3">
                  {currentSlide.content.title}
                </h3>
              </motion.div>
              
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-white font-scripture text-xl leading-relaxed mb-6"
              >
                {currentSlide.content.text}
              </motion.p>
              
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex items-center gap-2 text-white/50 font-sans text-xs italic tracking-wide"
              >
                <div className="w-8 h-[1px] bg-gold-bright/30"></div>
                <span>{currentSlide.content.scripture}</span>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer Navigation Tip */}
        <div className="absolute bottom-6 left-0 right-0 flex flex-col items-center gap-1 opacity-50 z-20">
          <ChevronUp size={20} className="text-white animate-bounce" />
          <span className="text-[9px] text-white uppercase tracking-[0.3em]">Swipe up for Library</span>
        </div>
      </div>
    </div>
  );
};

export default VerticalStoryPlayer;
