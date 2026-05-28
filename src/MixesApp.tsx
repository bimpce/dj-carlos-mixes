/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, ChangeEvent } from 'react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  VolumeX, 
  Music, 
  Disc, 
  Sliders, 
  Check, 
  Radio, 
  Tv, 
  Share2, 
  Maximize2,
  ListMusic,
  Heart,
  Sparkles,
  ChevronRight,
  Menu,
  X,
  Clock,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PlayableTrack {
  id: string;
  title: string;
  genre: string;
  bpm: number;
  url: string;
  plays: string;
  durationString: string;
  description: string;
}

const PLAYLIST: PlayableTrack[] = [
  {
    id: 'track-1',
    title: 'CDMX Warehouse Acid Session',
    genre: 'Acid House & Industrial Techno',
    bpm: 130,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    plays: '18,524',
    durationString: '6:12',
    description: 'Heavy synthesized baseline loops, rolling retro vocals and raw 303 modular sweeps recorded live in Romita warehouses.'
  },
  {
    id: 'track-2',
    title: 'Midnight Condesa Sunset Loops',
    genre: 'Melodic House & Progressive',
    bpm: 124,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    plays: '11,241',
    durationString: '5:44',
    description: 'Lush organic strings and warm chords mixed beautifully to represent the fading light over Chapultepec.'
  },
  {
    id: 'track-3',
    title: 'Hyper-Techno Roma Core Mix',
    genre: 'Peak-Time Driving Techno',
    bpm: 135,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    plays: '24,198',
    durationString: '6:02',
    description: 'Fast percussive grooves and warehouse kick drums styled for late-night basement bashes across Berlin and Mexico City.'
  },
  {
    id: 'track-4',
    title: 'Tulum Organic Moon Grooves',
    genre: 'Deep Afro & Tribal House',
    bpm: 120,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    plays: '31,529',
    durationString: '5:18',
    description: 'Traditional percussion matching beautiful synth bells for early morning beach-head sunrises in Yucatan.'
  },
  {
    id: 'track-5',
    title: 'Polanco Arena Mainstage Anthem',
    genre: 'Electro House & EDM',
    bpm: 128,
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
    plays: '42,001',
    durationString: '7:08',
    description: 'Stadium orchestration, neon laser filters and heavy drop arrangements representing central CDMX festival warmups.'
  }
];

const parseDuration = (durStr: string): number => {
  const parts = durStr.split(':');
  if (parts.length === 2) {
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  }
  return 360; // 6 mins default
};

export default function MixesApp() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [trackLiked, setTrackLiked] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // HTML5 audio ref
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activeTrack = PLAYLIST[currentTrackIndex];

  // Equalizer visual columns (20 elements)
  const defaultHeights = [15, 25, 45, 65, 30, 80, 50, 40, 60, 95, 80, 35, 70, 45, 20, 55, 65, 40, 25, 15];
  const [eqHeights, setEqHeights] = useState<number[]>(defaultHeights);

  // Single dynamic loader of new track
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      setDuration(0);
      
      try {
        audioRef.current.load();
      } catch (err) {
        console.warn('Native audio load failed:', err);
      }

      if (isPlaying) {
        audioRef.current.play().catch(err => {
          console.warn('Playback deferred until interaction or preview sandbox active:', err);
        });
      }
    }
  }, [currentTrackIndex]);

  // Handle Play/Pause triggers
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          // Playback might be blocked by autoplay rules. That is completely normal!
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Adjust native volume and mute states
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Active progress runner: uses native track time if playing, otherwise runs simulation
  useEffect(() => {
    let playTimer: NodeJS.Timeout | null = null;
    if (isPlaying) {
      playTimer = setInterval(() => {
        if (audioRef.current) {
          const nativeAudio = audioRef.current;
          const isNativePlaying = !nativeAudio.paused && nativeAudio.currentTime > 0;

          if (isNativePlaying) {
            // Native is playing successfully, sync state
            setCurrentTime(nativeAudio.currentTime);
            if (nativeAudio.duration) {
              setDuration(nativeAudio.duration);
            }
          } else {
            // Simulated player fallback: advance 0.25 seconds
            setCurrentTime(prevTime => {
              const limit = duration > 0 ? duration : parseDuration(activeTrack.durationString);
              const nextTime = prevTime + 0.25;
              if (nextTime >= limit) {
                // Handle end of track safely inside setTime or queue microtask
                setTimeout(() => {
                  if (loopEnabled) {
                    setCurrentTime(0);
                    if (audioRef.current) {
                      audioRef.current.currentTime = 0;
                      audioRef.current.play().catch(() => {});
                    }
                  } else {
                    handleNextTrack();
                  }
                }, 0);
                return 0;
              }
              return nextTime;
            });
          }
        }
      }, 250);
    }
    return () => {
      if (playTimer) clearInterval(playTimer);
    };
  }, [isPlaying, duration, currentTrackIndex, loopEnabled]);

  // Simulate active graphic equalizer wave updates when music plays
  useEffect(() => {
    let eqTimer: NodeJS.Timeout | null = null;
    if (isPlaying) {
      eqTimer = setInterval(() => {
        setEqHeights(PLAYLIST.map(() => Math.floor(Math.random() * 85) + 15));
      }, 120);
    } else {
      setEqHeights(defaultHeights);
    }
    return () => {
      if (eqTimer) clearInterval(eqTimer);
    };
  }, [isPlaying]);

  // Update track time as audio progresses (native callbacks)
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  // Capture total duration info
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  // Automatically transition on end
  const handleTrackEnded = () => {
    if (loopEnabled) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    } else {
      handleNextTrack();
    }
  };

  // Navigations forward and backward
  const handleNextTrack = () => {
    if (shuffleEnabled) {
      const randomIndex = Math.floor(Math.random() * PLAYLIST.length);
      setCurrentTrackIndex(randomIndex);
    } else {
      setCurrentTrackIndex((prevIndex) => (prevIndex + 1) % PLAYLIST.length);
    }
    setCurrentTime(0);
  };

  const handlePrevTrack = () => {
    setCurrentTrackIndex((prevIndex) => (prevIndex - 1 + PLAYLIST.length) % PLAYLIST.length);
    setCurrentTime(0);
  };

  // Convert time units back to human readable mm:ss format
  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '0:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Scrub progress handler
  const handleScrubChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setCurrentTime(value);
    if (audioRef.current) {
      try {
        audioRef.current.currentTime = value;
      } catch (err) {
        console.warn('Seek failed on native audio:', err);
      }
    }
  };

  // Toggle track like
  const toggleLikeTrack = (trackId: string) => {
    setTrackLiked(prev => ({
      ...prev,
      [trackId]: !prev[trackId]
    }));
  };

  // Filter tracklist for search query
  const filteredPlaylist = PLAYLIST.filter(track => 
    track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    track.genre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-[#0D0D0D] text-white min-h-screen font-sans overflow-x-hidden antialiased selection:bg-neon-pink selection:text-white pb-16">
      
      {/* Immersive background coloring filters */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-neon-purple/10 rounded-full filter blur-[150px] pointer-events-none animate-subtle-float" />
      <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-neon-pink/15 rounded-full filter blur-[130px] pointer-events-none animate-subtle-float" style={{ animationDelay: '3s' }} />

      {/* HTML5 Audio Node */}
      <audio 
        ref={audioRef}
        src={activeTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleTrackEnded}
      />

      {/* Same Nav Header matching index styles */}
      <nav id="navbar-top" className="fixed top-0 left-0 w-full z-50 bg-[#0D0D0D]/80 backdrop-blur-xl border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center transition-all duration-300">
        <a 
          href="index.html" 
          className="flex items-center gap-3 group"
          id="nav-brand-logo"
        >
          <div className="relative w-8 h-8 rounded-full border border-neon-purple flex items-center justify-center overflow-hidden">
            <div className="absolute w-4 h-4 bg-neon-pink rounded-full opacity-70 animate-ping" />
            <Disc className="w-5 h-5 text-neon-purple group-hover:rotate-180 transition-transform duration-1000" />
          </div>
          <span className="font-display font-black tracking-[0.2em] text-lg text-white dramatic-neon-glow transition-all duration-300">
            DJ CARLOS
          </span>
        </a>

        {/* Desktop Links - connects seamlessly to main anchors */}
        <div className="hidden md:flex items-center gap-8 text-neutral-400 font-medium tracking-wide">
          <a 
            id="nav-link-home"
            href="index.html"
            className="px-3 py-1.5 rounded-lg transition-all duration-300 text-sm hover:text-white hover:bg-white/5 cursor-pointer"
          >
            Home
          </a>
          <a 
            id="nav-link-mixes"
            href="mixes.html"
            className="px-3 py-1.5 rounded-lg transition-all duration-300 text-sm text-white font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-neon-purple" />
            Mixes
          </a>
          
          <a
            id="nav-cta-header"
            href="index.html#booking-portal"
            className="px-5 py-2 bg-gradient-to-r from-neon-purple to-neon-pink text-xs font-bold uppercase tracking-wider rounded-md hover:scale-105 active:scale-95 text-white shadow-lg shadow-neon-purple/20 transition-all cursor-pointer text-center"
          >
            Book Now
          </a>
        </div>

        {/* Mobile menu trigger button */}
        <button 
          id="btn-mobile-menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-white/80 hover:text-white p-2"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            id="mobile-drawer-overlay"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-[69px] left-0 w-full z-40 bg-[#0D0D0D]/95 border-b border-white/10 backdrop-blur-2xl flex flex-col py-8 px-6 gap-6 md:hidden"
          >
            <a 
              id="mobile-link-home"
              href="index.html"
              className="text-left py-2 border-b border-white/5 text-lg font-medium text-neutral-300 flex items-center justify-between"
            >
              <span>Home</span>
              <ChevronRight className="w-5 h-5 opacity-45" />
            </a>
            <a 
              id="mobile-link-mixes"
              href="mixes.html"
              className="text-left py-2 border-b border-white/5 text-lg font-semibold text-neon-purple flex items-center justify-between"
            >
              <span>Audio Mixes</span>
              <ChevronRight className="w-5 h-5 opacity-45" />
            </a>
            
            <a
              id="mobile-cta-book"
              href="index.html#booking-portal"
              className="mt-4 w-full text-center py-4 bg-gradient-to-r from-neon-purple to-neon-pink rounded-xl text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-neon-purple/20 transition-all cursor-pointer"
            >
              Book Now
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Music Application Board container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-28 sm:pt-32 relative z-10">
        
        {/* Header Title section */}
        <div className="mb-12 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-neon-purple/20 border border-neon-purple/30 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold text-neon-purple tracking-widest mb-3 uppercase animate-pulse">
            <Radio className="w-3.5 h-3.5 animate-bounce shrink-0 text-neon-pink" />
            Live HQ Streaming Center
          </div>
          <h1 id="page-display-title" className="font-display font-black text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight text-white mb-2 leading-none">
            Carlos <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-purple to-neon-pink drop-shadow-[0_0_12px_rgba(236,72,153,0.3)] select-all font-black">Digital Sessions</span>
          </h1>
          <p className="text-neutral-400 text-sm sm:text-base max-w-2xl leading-normal">
            Interact with our premium custom deck controller. Play official pre-releases, scrub waveforms, adjust dynamic volume sliders, and explore exclusive technoid tracks natively below.
          </p>
        </div>

        {/* CORE INTERACTIVE MUSIC INTERFACES: Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 7 COLS: The Ultimate CDJ Digital Deck Console */}
          <div className="lg:col-span-7 bg-neutral-900/60 border border-white/5 hover:border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden transition-all duration-500">
            {/* Ambient hot pink glass glow behind player */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-neon-pink/5 rounded-full filter blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-36 h-36 bg-neon-purple/5 rounded-full filter blur-2xl pointer-events-none" />

            {/* Deck Header: Active Status orbs */}
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                <Sliders className="w-4 h-4 text-neon-purple shrink-0" />
                <span className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-widest">
                  Active Virtual Channel
                </span>
              </div>
              
              <div className="flex items-center gap-2 bg-neutral-950/80 border border-white/5 px-3 py-1 rounded-lg text-[10px] font-mono text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <span>DECK ONLINE • 320 KBPS</span>
              </div>
            </div>

            {/* Virtual Vinyl Turntable Display & Cover Detail */}
            <div className="flex flex-col sm:flex-row items-center gap-8 mb-8">
              
              {/* Spinning Vinyl Plate */}
              <div className="relative shrink-0 select-none">
                {/* Vinyl Ring Shadow Plate */}
                <div 
                  className={`relative w-40 h-40 rounded-full bg-[#111] border-[5px] border-neutral-800 shadow-[0_0_35px_rgba(139,92,246,0.15)] flex items-center justify-center transition-transform ${
                    isPlaying ? 'animate-[spin_6s_linear_infinite]' : ''
                  }`}
                >
                  {/* Vinyl Groves line details */}
                  <div className="absolute inset-2 rounded-full border border-neutral-800/80 pointer-events-none" />
                  <div className="absolute inset-4 rounded-full border border-neutral-800/60 pointer-events-none" />
                  <div className="absolute inset-8 rounded-full border border-neutral-800/40 pointer-events-none" />
                  <div className="absolute inset-12 rounded-full border border-neutral-800/30 pointer-events-none" />
                  <div className="absolute inset-16 rounded-full border border-neutral-800/20 pointer-events-none" />

                  {/* Album Cover Central Vinyl Sticker */}
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-neon-purple to-neon-pink p-1 flex items-center justify-center border border-white/10 relative">
                    <div className="w-full h-full rounded-full bg-neutral-950 flex items-center justify-center border border-white/5">
                      <Disc className="w-6 h-6 text-neon-pink opacity-85" />
                    </div>
                  </div>
                </div>

                {/* CDJ Tone Arm Needle overlay */}
                <div className={`absolute top-2 -right-4 w-8 h-16 border-t-2 border-r-2 border-neutral-500 rounded-tr-lg origin-top-left transition-transform duration-500 pointer-events-none ${
                  isPlaying ? 'rotate-12' : '-rotate-6'
                }`} />
              </div>

              {/* Active Track Title & Details Metadata */}
              <div className="text-center sm:text-left w-full overflow-hidden">
                <div className="inline-flex items-center gap-1.5 bg-neon-pink/15 text-neon-pink font-mono text-[10px] font-semibold px-2.5 py-1 rounded-md mb-3">
                  <span className="w-1 h-1 bg-neon-pink rounded-full animate-pulse" />
                  <span>TRACK {currentTrackIndex + 1} OF {PLAYLIST.length}</span>
                </div>

                <h2 id="controller-track-title" className="font-display font-black text-2xl text-white mb-1 tracking-tight leading-tight truncate">
                  {activeTrack.title}
                </h2>
                
                <p id="controller-track-genre" className="text-neon-purple text-xs font-mono font-medium tracking-wide mb-3">
                  {activeTrack.genre} • <span className="text-neutral-300">{activeTrack.bpm} BPM</span>
                </p>

                <p id="controller-track-description" className="text-neutral-400 text-xs sm:text-sm leading-relaxed line-clamp-2 max-w-sm">
                  {activeTrack.description}
                </p>
              </div>
            </div>

            {/* Premium Audio Waves & Time Display Block */}
            <div className="bg-[#121212] border border-white/10 rounded-2xl p-5 mb-8">
              
              {/* Timing Display */}
              <div className="mb-4 flex justify-between items-baseline font-mono text-xs">
                <div>
                  <span className="text-neutral-500 mr-1 text-[10px]">TIME ELAPSED:</span>
                  <span id="timing-elapsed" className="text-white font-bold tracking-widest text-sm text-[13px]">
                    {formatTime(currentTime)}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-neutral-500 mr-1 text-[10px]">TOTAL LENGTH:</span>
                  <span id="timing-total" className="text-neutral-400 font-bold tracking-widest text-[13px]">
                    {formatTime(duration > 0 ? duration : parseDuration(activeTrack.durationString))}
                  </span>
                </div>
              </div>

              {/* Graphical equalizer visualization */}
              <div className="h-10 flex items-end justify-between gap-[2px] mb-3 select-none py-1">
                {eqHeights.map((h, i) => {
                  // highlight bars that are behind current playhead position
                  const activeDuration = duration > 0 ? duration : parseDuration(activeTrack.durationString);
                  const percentageFilled = activeDuration > 0 ? (currentTime / activeDuration) * 100 : 0;
                  const ratioDone = (i / eqHeights.length) * 100;
                  const isFilled = ratioDone < percentageFilled;

                  return (
                    <div
                      key={`eq-column-${i}`}
                      className={`w-full rounded-t-sm transition-all duration-100 ${
                        isFilled 
                          ? 'bg-gradient-to-t from-neon-purple to-neon-pink' 
                          : 'bg-neutral-800'
                      }`}
                      style={{ 
                        height: isPlaying ? `${h}%` : '15%',
                        opacity: isPlaying ? (isFilled ? 1 : 0.4) : 0.2
                      }}
                    />
                  );
                })}
              </div>

              {/* PROGRESS BAR WITH INTERACTIVE SCRUBBING */}
              <div className="relative group/bar flex items-center">
                <input
                  id="seek-progress-input"
                  type="range"
                  min="0"
                  max={duration > 0 ? duration : parseDuration(activeTrack.durationString)}
                  value={currentTime}
                  onChange={handleScrubChange}
                  className="w-full accent-neon-pink bg-neutral-800 rounded-lg appearance-none h-1.5 cursor-pointer focus:outline-none"
                  aria-label="Seek progress bar"
                />
                
                {/* Visual hovering playhead status marker on scrubber */}
                <div 
                  className="absolute pointer-events-none h-2.5 w-2.5 rounded-full bg-white border border-neon-pink shadow-md opacity-0 group-hover/bar:opacity-100 transition-opacity -translate-x-1"
                  style={{ 
                    left: `${Math.min(100, Math.max(0, ((currentTime / (duration > 0 ? duration : parseDuration(activeTrack.durationString))) * 100)))}%` 
                  }}
                />
              </div>

              <div className="mt-2 flex justify-between text-[9px] font-mono text-neutral-500">
                <span>0:00</span>
                <span>DRAG RANGE DOT TO SCRUB TRACK</span>
                <span>{formatTime(duration > 0 ? duration : parseDuration(activeTrack.durationString))}</span>
              </div>
            </div>

            {/* DECK OPERATING CONTROLS: Play, Pause, Skips, Mute, Volume Sliders */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              
              {/* Media Controller buttons */}
              <div className="flex items-center gap-4">
                {/* Back button */}
                <button
                  id="media-prev-btn"
                  onClick={handlePrevTrack}
                  className="w-11 h-11 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-white/5 hover:border-white/1 w-11 h-11 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                  title="Previous Track"
                  aria-label="Previous track"
                >
                  <SkipBack className="w-5 h-5 fill-current" />
                </button>

                {/* Primary dynamic Play Trigger button */}
                <button
                  id="media-play-btn"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-16 h-16 rounded-full bg-gradient-to-r from-neon-purple to-neon-pink text-white flex items-center justify-center font-bold shadow-xl shadow-neon-purple/20 hover:scale-105 active:scale-95 transition-all cursor-pointer relative group"
                  title={isPlaying ? "Pause" : "Play"}
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  <span className="absolute inset-0 rounded-full bg-gradient-to-r from-neon-purple to-neon-pink opacity-30 group-hover:blur-md transition-all pointer-events-none" />
                  {isPlaying ? (
                    <Pause className="w-7 h-7 fill-current z-10" />
                  ) : (
                    <Play className="w-7 h-7 fill-current pl-1 z-10" />
                  )}
                </button>

                {/* Forward button */}
                <button
                  id="media-next-btn"
                  onClick={handleNextTrack}
                  className="w-11 h-11 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-white/5 hover:border-white/1 w-11 h-11 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                  title="Next Track"
                  aria-label="Next track"
                >
                  <SkipForward className="w-5 h-5 fill-current" />
                </button>
              </div>

              {/* Volume Slider Section */}
              <div className="w-full sm:w-auto flex items-center gap-3 bg-neutral-950/80 border border-white/5 px-4 py-3 rounded-2xl max-w-xs justify-center">
                <button
                  id="volume-mute-btn"
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0"
                  title={isMuted ? "Unmute" : "Mute"}
                  aria-label={isMuted ? "Unmute" : "Mute"}
                >
                  {isMuted ? (
                    <VolumeX className="w-5 h-5 text-neon-pink" />
                  ) : (
                    <Volume2 className="w-5 h-5 text-neon-purple" />
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <input
                    id="volume-slider-input"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => {
                      setVolume(parseFloat(e.target.value));
                      setIsMuted(false);
                    }}
                    className="w-24 sm:w-28 accent-neon-purple bg-neutral-800 rounded-lg appearance-none h-1 cursor-pointer"
                    aria-label="Volume slider"
                  />
                  <span id="volume-percentage" className="font-mono text-xs text-neutral-400 w-8 text-right font-semibold select-none">
                    {isMuted ? 'Muted' : `${Math.round(volume * 100)}%`}
                  </span>
                </div>
              </div>

            </div>

            {/* Extra FX controls (Aux Buttons, Deck details) */}
            <div className="mt-8 pt-6 border-t border-white/5 flex flex-wrap justify-between items-center gap-4 text-xs font-mono text-neutral-500 select-none">
              
              <div className="flex items-center gap-4">
                {/* Loop trigger */}
                <button
                  id="fx-btn-loop"
                  onClick={() => setLoopEnabled(!loopEnabled)}
                  className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    loopEnabled 
                      ? 'border-neon-pink text-neon-pink bg-neon-pink/5 font-bold' 
                      : 'border-white/5 text-neutral-500 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>LOOP ONE</span>
                  {loopEnabled && <span className="w-1.5 h-1.5 bg-neon-pink rounded-full" />}
                </button>

                {/* Shuffle trigger */}
                <button
                  id="fx-btn-shuffle"
                  onClick={() => setShuffleEnabled(!shuffleEnabled)}
                  className={`px-3 py-1.5 rounded-lg border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    shuffleEnabled 
                      ? 'border-neon-purple text-neon-purple bg-neon-purple/5 font-bold' 
                      : 'border-white/5 text-neutral-500 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>SHUFFLE</span>
                  {shuffleEnabled && <span className="w-1.5 h-1.5 bg-neon-purple rounded-full" />}
                </button>
              </div>

              {/* Favorite selector */}
              <button
                id="fx-btn-like"
                onClick={() => toggleLikeTrack(activeTrack.id)}
                className={`flex items-center gap-2 transition-colors cursor-pointer font-medium ${
                  trackLiked[activeTrack.id] ? 'text-neon-pink font-bold' : 'text-neutral-500 hover:text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${trackLiked[activeTrack.id] ? 'fill-current' : ''}`} />
                <span>{trackLiked[activeTrack.id] ? 'ADDED TO CRATE' : 'FAVORITE'}</span>
              </button>
            </div>

          </div>

          {/* RIGHT 5 COLS: Playlist Track Explorer */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Search Filter Header */}
            <div className="bg-neutral-900/40 border border-white/5 rounded-2xl p-4 flex items-center gap-3">
              <Music className="w-5 h-5 text-neon-purple shrink-0" />
              <input 
                id="track-search-input"
                type="text"
                placeholder="Search set name, genre, BPM..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-neutral-200 placeholder-neutral-500 font-mono focus:outline-none"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-neutral-500 hover:text-white"
                  title="Clear search"
                  aria-label="Clear search text"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Complete Playlist List */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-mono text-neutral-500 px-1 select-none">
                <span>SECTIONS ({filteredPlaylist.length} UNLOCKED TRACKS)</span>
                <span>SORT BY PLAYS</span>
              </div>

              {filteredPlaylist.length > 0 ? (
                filteredPlaylist.map((track, i) => {
                  const globalIndex = PLAYLIST.findIndex(t => t.id === track.id);
                  const isCurrent = globalIndex === currentTrackIndex;

                  return (
                    <div
                      key={track.id}
                      id={`playlist-item-${track.id}`}
                      onClick={() => {
                        setCurrentTrackIndex(globalIndex);
                        setIsPlaying(true);
                      }}
                      className={`group w-full p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between cursor-pointer ${
                        isCurrent 
                          ? 'bg-neutral-900 border-neon-purple shadow-xl shadow-neon-purple/5' 
                          : 'bg-neutral-900/30 border-white/5 hover:border-white/10 hover:bg-neutral-900/50'
                      }`}
                    >
                      <div className="flex items-center gap-4 overflow-hidden pr-2">
                        {/* Interactive Play icon behavior */}
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isCurrent 
                            ? 'bg-gradient-to-tr from-neon-purple to-neon-pink text-white font-black' 
                            : 'bg-neutral-800 text-neutral-400 group-hover:bg-neutral-700 group-hover:text-white'
                        }`}>
                          {isCurrent && isPlaying ? (
                            <span className="flex items-center gap-[2.5px] h-3.5">
                              <span className="w-1 bg-white rounded-full animate-bounce h-full" />
                              <span className="w-1 bg-white rounded-full animate-bounce h-1/2" style={{ animationDelay: '0.12s' }} />
                              <span className="w-1 bg-white rounded-full animate-bounce h-3/4" style={{ animationDelay: '0.24s' }} />
                            </span>
                          ) : (
                            <Play className="w-4 h-4 fill-current pl-0.5 shrink-0" />
                          )}
                        </div>

                        {/* Title & Metadata */}
                        <div className="overflow-hidden">
                          <h3 className={`font-display font-medium text-sm sm:text-base leading-tight truncate transition-colors ${
                            isCurrent ? 'text-neon-pink font-extrabold' : 'text-neutral-200'
                          }`}>
                            {track.title}
                          </h3>
                          
                          <div className="flex items-center gap-2 text-xs text-neutral-400 mt-1 flex-wrap">
                            <span className="font-mono font-bold text-neon-purple text-[10px] uppercase">
                              {track.genre.split(' & ')[0]}
                            </span>
                            <span>•</span>
                            <span className="font-mono">{track.bpm} BPM</span>
                          </div>
                        </div>
                      </div>

                      {/* Right-sided visual feedback (like heart / duration) */}
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right hidden sm:block font-mono text-[9px] text-neutral-500">
                          <p>PLAYS: <strong className="text-neutral-400 font-semibold">{track.plays}</strong></p>
                          <p>LENGTH: <strong className="text-neutral-400 font-semibold">{track.durationString}</strong></p>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Mini like toggler */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLikeTrack(track.id);
                            }}
                            className={`p-1 text-neutral-500 hover:text-neon-pink transition-colors cursor-pointer ${
                              trackLiked[track.id] ? 'text-neon-pink' : ''
                            }`}
                            aria-label="Favorite track"
                          >
                            <Heart className={`w-3.5 h-3.5 ${trackLiked[track.id] ? 'fill-current' : ''}`} />
                          </button>
                          
                          <span className="font-mono text-xs text-neutral-400">
                            {track.durationString}
                          </span>
                        </div>
                      </div>

                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 bg-neutral-950/40 rounded-2xl border border-white/5">
                  <Music className="w-8 h-8 text-neutral-600 mx-auto mb-3 opacity-50" />
                  <p className="text-neutral-400 text-sm font-mono">No matching track found.</p>
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-neon-purple font-mono underline mt-2"
                  >
                    Reset Filter
                  </button>
                </div>
              )}
            </div>

            {/* Premium Radio Sound Info Card */}
            <div className="bg-[#12111d] border border-neon-purple/20 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#EC4899]/5 rounded-full filter blur-md" />
              
              <div className="flex items-start gap-4">
                <Radio className="w-6 h-6 text-neon-pink animate-pulse mt-0.5 shrink-0" />
                <div className="space-y-2">
                  <h4 className="font-display font-semibold text-sm text-neutral-200 uppercase tracking-widest">
                    Live Booking System Link
                  </h4>
                  <p className="text-neutral-400 text-xs leading-relaxed">
                    Have an event or a venue looking for this pristine level of audio curation? Secure a gig booking slot using DJ Carlos&apos; interactive price calculator.
                  </p>
                  
                  <div className="pt-2">
                    <a 
                      href="index.html#booking-portal"
                      className="inline-flex items-center gap-1.5 text-xs text-neon-pink font-mono font-bold hover:underline"
                    >
                      <span>Go to Booking Portal</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Footer info branding block */}
        <footer className="mt-28 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono text-neutral-500 select-none pb-8 text-center sm:text-left">
          <p>© 2026 DJ CARLOS. Bringing the Beat to Mexico City &amp; Beyond.</p>
          
          <div className="flex gap-6">
            <a href="index.html" className="hover:text-white transition-colors">Home Portal</a>
            <a href="index.html#booking-portal" className="hover:text-white transition-colors">Instant Booking</a>
          </div>
        </footer>

      </main>

    </div>
  );
}
