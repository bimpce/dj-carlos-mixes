/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, FormEvent } from 'react';
import { 
  Play, 
  Pause, 
  Calendar, 
  MapPin, 
  Clock, 
  ArrowRight, 
  ArrowLeft, 
  Volume2, 
  VolumeX, 
  Send, 
  CheckCircle, 
  Music, 
  Menu, 
  X, 
  ChevronRight,
  Disc,
  Sliders,
  Sparkles,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GIGS_DATA, MIXES_DATA } from './data';
import { Gig, Mix, BookingForm } from './types';

export default function App() {
  // Navigation & Mobile menu state
  const [activeTab, setActiveTab] = useState<'home' | 'mixes' | 'book'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Gig scrolling ref & scroll buttons
  const gigsScrollContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollLeft, setShowScrollLeft] = useState(false);
  const [showScrollRight, setShowScrollRight] = useState(true);

  // Sound Mix Player state
  const [activeMix, setActiveMix] = useState<Mix>(MIXES_DATA[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerProgress, setPlayerProgress] = useState(30); // 30% default start
  const [isMuted, setIsMuted] = useState(false);
  const [simulatedTime, setSimulatedTime] = useState('14:32');
  const [waveHeightMultiplier, setWaveHeightMultiplier] = useState(1);
  const [trackSeconds, setTrackSeconds] = useState(872); // start near 14:32

  // Interactive Quote & Booking Form states
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [formData, setFormData] = useState<BookingForm>({
    name: '',
    email: '',
    phone: '',
    eventDate: '',
    venueName: '',
    city: 'Mexico City, MX',
    eventType: 'club-headline',
    message: '',
    expectedGuests: '300-500',
  });
  const [durationHours, setDurationHours] = useState(3);
  const [requiresSoundEquipment, setRequiresSoundEquipment] = useState(false);
  const [priceQuote, setPriceQuote] = useState(18500); // base value MXN

  // Track coordinates and stats
  const [cityBeatIndex, setCityBeatIndex] = useState(128); // 128 BPM
  const [pulseScale, setPulseScale] = useState(1);

  // Monitor Gigs horizontal scroll position to show/hide indicator arrows
  const checkScrollPosition = () => {
    if (gigsScrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = gigsScrollContainerRef.current;
      setShowScrollLeft(scrollLeft > 10);
      setShowScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    const el = gigsScrollContainerRef.current;
    if (el) {
      el.addEventListener('scroll', checkScrollPosition);
      // Run once initially
      checkScrollPosition();
    }
    return () => {
      if (el) el.removeEventListener('scroll', checkScrollPosition);
    };
  }, []);

  // Smooth scroll helper
  const scrollGigs = (direction: 'left' | 'right') => {
    if (gigsScrollContainerRef.current) {
      const { clientWidth } = gigsScrollContainerRef.current;
      const scrollOffset = direction === 'left' ? -clientWidth * 0.7 : clientWidth * 0.7;
      gigsScrollContainerRef.current.scrollBy({
        left: scrollOffset,
        behavior: 'smooth'
      });
    }
  };

  // Pulse effect simulation on BPM beat
  useEffect(() => {
    const pulseInterval = setInterval(() => {
      setPulseScale(1.05);
      setTimeout(() => setPulseScale(1), 150);
    }, (60 / 128) * 1000); // 128 BPM
    return () => clearInterval(pulseInterval);
  }, []);

  // Sound player progress simulation
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setTrackSeconds(prev => {
          const next = prev + 1;
          const mins = Math.floor(next / 60);
          const secs = next % 60;
          setSimulatedTime(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
          
          // Increment percentage progress
          const percentage = (next / 2900) * 100; // mock max is ~48 mins (2900s)
          if (percentage >= 100) {
            setIsPlaying(false);
            return 0;
          }
          setPlayerProgress(percentage);
          return next;
        });

        // Bouncing wave heights simulation
        setWaveHeightMultiplier(Math.random() * 0.6 + 0.7);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying]);

  // Handle mix selection change
  const selectAndPlayMix = (mix: Mix) => {
    setActiveMix(mix);
    setIsPlaying(true);
    // Parse duration to set matching initial seconds or start over
    const durationParts = mix.duration.split(':');
    let totalSecs = 0;
    if (durationParts.length === 3) {
      totalSecs = parseInt(durationParts[0]) * 3600 + parseInt(durationParts[1]) * 60 + parseInt(durationParts[2]);
    } else {
      totalSecs = parseInt(durationParts[0]) * 60 + parseInt(durationParts[1]);
    }
    setTrackSeconds(Math.floor(totalSecs * 0.1)); // start at 10% through
    setPlayerProgress(10);
  };

  // Recalculate estimated performance fee quote based on inputs
  useEffect(() => {
    let baseRate = 12000; // MXN flat fee for local performance
    
    // Event multiplier
    if (formData.eventType === 'club-headline') baseRate = 16000;
    if (formData.eventType === 'festival') baseRate = 28000;
    if (formData.eventType === 'private-exclusive') baseRate = 22000;
    if (formData.eventType === 'villa-set') baseRate = 18000;

    // Scale by duration hours
    let hourlyCost = 2500;
    if (formData.eventType === 'festival') hourlyCost = 4000;
    
    let subtotal = baseRate + (durationHours * hourlyCost);

    // Equipment rental addition
    if (requiresSoundEquipment) {
      subtotal += 8500; // MXN premium sound setup
    }

    // Expected guest tier adjustment
    if (formData.expectedGuests === '500-1000') subtotal += 3500;
    if (formData.expectedGuests === '1000+') subtotal += 7000;

    setPriceQuote(subtotal);
  }, [formData.eventType, durationHours, requiresSoundEquipment, formData.expectedGuests]);

  // Handle scroll navigation safely
  const scrollToSection = (id: string, sectionTab: 'home' | 'mixes' | 'book') => {
    setActiveTab(sectionTab);
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert('Please compile your name and email address to proceed.');
      return;
    }
    setBookingSubmitted(true);
  };

  const resetBookingForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      eventDate: '',
      venueName: '',
      city: 'Mexico City, MX',
      eventType: 'club-headline',
      message: '',
      expectedGuests: '300-500',
    });
    setBookingSubmitted(false);
    setRequiresSoundEquipment(false);
    setDurationHours(3);
  };

  // Generating styled sequence heights for mock waveform visualizer (25 columns)
  const pulseWaveHeights = [
    12, 24, 48, 36, 18, 54, 72, 90, 60, 42, 30, 64, 84, 96, 70, 50, 40, 68, 88, 56, 30, 24, 46, 32, 16
  ];

  return (
    <div className="bg-[#0D0D0D] text-white min-h-screen font-sans overflow-x-hidden antialiased selection:bg-neon-pink selection:text-white">
      
      {/* Dynamic Background Glow meshes */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-neon-purple/10 rounded-full filter blur-[120px] pointer-events-none animate-subtle-float" />
      <div className="absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-neon-pink/10 rounded-full filter blur-[140px] pointer-events-none animate-subtle-float" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-10 left-10 w-[350px] h-[350px] bg-neon-purple/5 rounded-full filter blur-[100px] pointer-events-none" />

      {/* Navigation Bar */}
      <nav id="navbar-top" className="fixed top-0 left-0 w-full z-50 bg-[#0D0D0D]/80 backdrop-blur-xl border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center transition-all duration-300">
        <div 
          onClick={() => scrollToSection('home-hero', 'home')} 
          className="cursor-pointer flex items-center gap-3 group"
          id="nav-brand-logo"
        >
          {/* Logo element representing rotating vinyl/soundwave */}
          <div className="relative w-8 h-8 rounded-full border border-neon-purple flex items-center justify-center overflow-hidden">
            <div className="absolute w-4 h-4 bg-neon-pink rounded-full opacity-70 animate-ping" />
            <Disc className="w-5 h-5 text-neon-purple group-hover:rotate-180 transition-transform duration-1000" />
          </div>
          <span className="font-display font-black tracking-[0.2em] text-lg bg-gradient-to-r from-neon-purple to-neon-pink text-transparent bg-clip-text group-hover:brightness-125 transition-all">
            DJ CARLOS
          </span>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8 text-neutral-400 font-medium tracking-wide">
          <button 
            id="nav-link-home"
            onClick={() => scrollToSection('home-hero', 'home')}
            className={`px-3 py-1.5 rounded-lg transition-all duration-300 text-sm cursor-pointer ${
              activeTab === 'home' 
                ? 'text-white font-semibold flex items-center gap-1.5' 
                : 'hover:text-white hover:bg-white/5'
            }`}
          >
            {activeTab === 'home' && <span className="w-1.5 h-1.5 rounded-full bg-neon-purple" />}
            Home
          </button>
          <button 
            id="nav-link-mixes"
            onClick={() => scrollToSection('audio-mixes', 'mixes')}
            className={`px-3 py-1.5 rounded-lg transition-all duration-300 text-sm cursor-pointer ${
              activeTab === 'mixes' 
                ? 'text-white font-semibold flex items-center gap-1.5' 
                : 'hover:text-white hover:bg-white/5'
            }`}
          >
            {activeTab === 'mixes' && <span className="w-1.5 h-1.5 rounded-full bg-neon-purple" />}
            Mixes
          </button>
          <button 
            id="nav-link-book"
            onClick={() => scrollToSection('booking-portal', 'book')}
            className={`px-3 py-1.5 rounded-lg transition-all duration-300 text-sm cursor-pointer ${
              activeTab === 'book' 
                ? 'text-white font-semibold flex items-center gap-1.5' 
                : 'hover:text-white hover:bg-white/5'
            }`}
          >
            {activeTab === 'book' && <span className="w-1.5 h-1.5 rounded-full bg-neon-pink" />}
            Book DJ
          </button>
          
          <button
            id="nav-cta-header"
            onClick={() => scrollToSection('booking-portal', 'book')}
            className="px-5 py-2 bg-gradient-to-r from-neon-purple to-neon-pink text-xs font-bold uppercase tracking-wider rounded-md hover:scale-105 active:scale-95 text-white shadow-lg shadow-neon-purple/20 transition-all cursor-pointer"
          >
            Book Now
          </button>
        </div>

        {/* Mobile Navigation Trigger */}
        <button 
          id="btn-mobile-menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-white/80 hover:text-white p-2"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile Drawer menu */}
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
            <button 
              id="mobile-link-home"
              onClick={() => scrollToSection('home-hero', 'home')}
              className={`text-left py-2 border-b border-white/5 text-lg font-medium flex items-center justify-between ${
                activeTab === 'home' ? 'text-neon-purple font-bold' : 'text-neutral-300'
              }`}
            >
              <span>Home</span>
              <ChevronRight className="w-5 h-5 opacity-45" />
            </button>
            <button 
              id="mobile-link-mixes"
              onClick={() => scrollToSection('audio-mixes', 'mixes')}
              className={`text-left py-2 border-b border-white/5 text-lg font-medium flex items-center justify-between ${
                activeTab === 'mixes' ? 'text-neon-purple font-bold' : 'text-neutral-300'
              }`}
            >
              <span>Audio Mixes</span>
              <ChevronRight className="w-5 h-5 opacity-45" />
            </button>
            <button 
              id="mobile-link-book"
              onClick={() => scrollToSection('booking-portal', 'book')}
              className={`text-left py-2 border-b border-white/5 text-lg font-medium flex items-center justify-between ${
                activeTab === 'book' ? 'text-neon-pink font-bold' : 'text-neutral-300'
              }`}
            >
              <span>Book DJ Carlos</span>
              <ChevronRight className="w-5 h-5 opacity-45" />
            </button>
            
            <button
              id="mobile-cta-book"
              onClick={() => scrollToSection('booking-portal', 'book')}
              className="mt-4 w-full text-center py-4 bg-gradient-to-r from-neon-purple to-neon-pink rounded-xl text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-neon-purple/20 transition-all cursor-pointer"
            >
              Book Now
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section 
        id="home-hero" 
        className="relative min-h-screen pt-28 flex flex-col justify-center items-center overflow-hidden px-6"
      >
        {/* Underlay Animated Mesh per specification */}
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#0D0D0D] to-[#0D0D0D] z-10 pointers-events-none" />
        
        {/* Animated fluid mesh color layer */}
        <div className="absolute inset-0 z-0 opacity-50 select-none pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full animate-gradient-flow bg-gradient-to-tr from-[#8B5CF6]/25 to-[#EC4899]/25 blur-[130px]" />
          <div className="absolute bottom-1/4 left-1/3 w-[500px] h-[500px] rounded-full animate-gradient-flow bg-gradient-to-br from-[#EC4899]/15 to-transparent blur-[110px]" style={{ animationDuration: '18s' }} />
        </div>

        {/* Human Interactive Utility Badging: Anti-AI-slop rule respected: Minimal system coords, authentic badge */}
        <div className="z-20 mb-6 flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full backdrop-blur-sm text-xs text-neutral-300 font-mono tracking-wider">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span>CURRENT BPM: 128</span>
          <span className="text-white/30">|</span>
          <span>CDMX RESIDENT</span>
        </div>

        {/* Gigantic Glowing Name Section */}
        <div className="z-20 text-center max-w-4xl mx-auto flex flex-col items-center">
          <h1 
            id="hero-artist-name"
            className="font-display font-black text-6xl sm:text-7xl md:text-8xl lg:text-9xl tracking-tight leading-none uppercase leading-tight text-white mb-6 select-none cursor-default drop-shadow-[0_0_15px_rgba(139,92,246,0.3)] animate-neon-pulse"
          >
            DJ CARLOS
          </h1>

          {/* Tagline */}
          <p 
            id="hero-tagline"
            className="text-lg sm:text-xl md:text-2xl text-neutral-300/95 font-medium tracking-wide max-w-2xl mx-auto mb-10 leading-relaxed font-sans px-4"
          >
            Bringing the Beat to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-purple to-neon-pink font-semibold border-b border-neon-pink/30 pb-0.5">
              Mexico City & Beyond.
            </span>
          </p>

          {/* Primary Call to Action buttons */}
          <div className="z-20 flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-4 justify-center items-center">
            <button
              id="hero-cta-book-primary"
              onClick={() => scrollToSection('booking-portal', 'book')}
              className="w-full sm:w-[180px] px-8 py-4 bg-gradient-to-r from-neon-purple to-neon-pink text-white rounded-xl text-sm font-bold uppercase tracking-wider hover:brightness-110 active:scale-98 shadow-xl shadow-neon-purple/20 border border-white/10 flex items-center justify-center gap-2 transition-all cursor-pointer group"
            >
              <span>Book Now</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
            </button>

            <button
              id="hero-cta-listen"
              onClick={() => scrollToSection('audio-mixes', 'mixes')}
              className="w-full sm:w-[180px] px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-neutral-200 rounded-xl text-sm font-bold uppercase tracking-wider backdrop-blur-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Music className="w-4 h-4 text-neon-pink animate-subtle-float" />
              <span>Hear Mixes</span>
            </button>
          </div>
        </div>

        {/* Live EQ Audio visualization bars acting as interactive slider button */}
        <div id="ambient-equalizer" className="z-20 mt-16 flex items-center justify-center gap-1 opacity-70 w-full max-w-xs h-10 select-none pb-4">
          {pulseWaveHeights.map((h, i) => (
            <div 
              key={`pulse-${i}`}
              className="bg-gradient-to-t from-neon-purple to-neon-pink rounded-full w-1 transition-all duration-300"
              style={{ 
                height: `${h * (isPlaying ? waveHeightMultiplier : 0.25)}%`,
                opacity: isPlaying ? '1' : '0.5'
              }}
            />
          ))}
        </div>

        {/* Downward indicator */}
        <div 
          onClick={() => scrollToSection('gigs-section', 'home')}
          className="z-20 absolute bottom-6 cursor-pointer text-neutral-500 hover:text-white flex flex-col items-center gap-1.5 transition-colors group"
        >
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#8B5CF6]">Scroll to explore</span>
          <div className="w-5 h-8 rounded-full border border-neutral-600 flex justify-center p-1 group-hover:border-neon-purple transition-colors">
            <div className="w-1.5 h-1.5 bg-neon-pink rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* Marquee ticker banner - Pure responsive branding separator */}
      <section className="bg-gradient-to-r from-neon-purple/20 to-neon-pink/20 border-y border-white/5 py-3 overflow-hidden select-none">
        <div className="flex whitespace-nowrap overflow-hidden">
          <div className="flex animate-marquee-slow gap-12 font-display text-xs font-black uppercase tracking-[0.3em] text-neutral-300/80 shrink-0">
            <span>• CDMX Tech-House Sessions • Looloo Resident • MNROY Special Guest • Electric Forest • Tulúm sunset loops • EDC Mexico Warmup Stage</span>
            <span>• CDMX Tech-House Sessions • Looloo Resident • MNROY Special Guest • Electric Forest • Tulúm sunset loops • EDC Mexico Warmup Stage</span>
          </div>
        </div>
      </section>

      {/* Gigs Section */}
      <section id="gigs-section" className="py-24 px-6 md:px-12 max-w-7xl mx-auto scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-neon-purple font-mono text-xs uppercase tracking-widest font-semibold mb-2">
              <Calendar className="w-4 h-4 text-neon-pink" />
              <span>UPCOMING CLUB SETS & EVENTS</span>
            </div>
            
            <h2 id="gigs-heading" className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white">
              Schedules <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#8B5CF6] to-[#EC4899]">&amp; Residencies</span>
            </h2>
          </div>

          {/* Custom Slider Navigation buttons for horizontal cards */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-neutral-500 pr-2 hidden sm:inline">SWIPE or USE CONTROLS</span>
            <button
              id="gigs-scroll-left"
              onClick={() => scrollGigs('left')}
              className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                showScrollLeft 
                  ? 'border-neon-purple text-neon-purple hover:bg-neon-purple/10' 
                  : 'border-white/10 text-neutral-600 cursor-not-allowed'
              }`}
              disabled={!showScrollLeft}
              aria-label="Scroll left"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              id="gigs-scroll-right"
              onClick={() => scrollGigs('right')}
              className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                showScrollRight 
                  ? 'border-neon-pink text-neon-pink hover:bg-neon-pink/10' 
                  : 'border-white/10 text-neutral-600 cursor-not-allowed'
              }`}
              disabled={!showScrollRight}
              aria-label="Scroll right"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* GIGS HORIZONTAL CARDS GALLERY - per specification */}
        <div 
          id="gigs-scroll-track"
          ref={gigsScrollContainerRef}
          className="flex gap-6 overflow-x-auto no-scrollbar py-4 px-2 snap-x snap-mandatory scroll-smooth relative"
        >
          {GIGS_DATA.map((gig: Gig) => {
            const isSoldOut = gig.status === 'sold-out';
            const isLimited = gig.status === 'limited-tickets';

            return (
              <div
                key={gig.id}
                id={`gig-card-${gig.id}`}
                className="min-w-[280px] sm:min-w-[340px] max-w-[360px] flex-shrink-0 snap-start bg-neutral-900/60 border border-white/5 hover:border-white/20 hover:bg-neutral-900/90 rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden backdrop-blur-sm cursor-default"
              >
                {/* Visual styling orbs behind the cards */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-neon-purple/5 group-hover:bg-neon-purple/10 rounded-full filter blur-xl transition-all" />

                <div>
                  {/* Status Indicator */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex flex-col items-center justify-center bg-white/5 border border-white/10 px-3.5 py-1.5 rounded-xl text-center">
                      <span className="font-mono text-[10px] text-neutral-400 font-semibold tracking-wider leading-none mb-0.5">{gig.month}</span>
                      <span className="font-display font-black text-2xl text-white leading-none tracking-tighter">{gig.day}</span>
                    </div>

                    <div>
                      {isSoldOut ? (
                        <span className="px-2.5 py-1 bg-neutral-800 text-neutral-500 font-mono text-[9px] uppercase tracking-wider font-bold rounded-full border border-neutral-700">
                          SOLD OUT
                        </span>
                      ) : isLimited ? (
                        <span className="px-2.5 py-1 bg-neon-pink/20 text-neon-pink font-mono text-[9px] uppercase tracking-wider font-bold rounded-full border border-neon-pink/30 animate-pulse">
                          LIMITED ENTRY
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-neon-purple/20 text-neon-purple font-mono text-[9px] uppercase tracking-wider font-bold rounded-full border border-neon-purple/30">
                          UPCOMING
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="font-display font-black text-lg text-white mb-1 group-hover:text-neon-pink transition-colors line-clamp-1">
                    {gig.eventName}
                  </h3>

                  <div className="flex items-center gap-1 text-xs text-neutral-400 font-mono font-medium mb-4">
                    <span>{gig.eventType}</span>
                  </div>

                  {/* Gig Venue parameters */}
                  <div className="space-y-2 mb-6 text-sm text-neutral-300 font-medium">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-neon-purple shrink-0" />
                      <span className="text-white font-semibold truncate">{gig.venue}</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-400/90 text-xs">
                      <span className="pl-6">{gig.city}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-neutral-400 pt-0.5">
                      <Clock className="w-4 h-4 text-neutral-500 shrink-0" />
                      <span>{gig.time}</span>
                    </div>
                  </div>
                </div>

                {/* Card Button */}
                <button
                  id={`gig-btn-${gig.id}`}
                  onClick={() => scrollToSection('booking-portal', 'book')}
                  disabled={isSoldOut}
                  className={`w-full py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isSoldOut 
                      ? 'bg-neutral-800 text-neutral-600 border border-neutral-700 cursor-not-allowed' 
                      : isLimited
                      ? 'bg-neon-pink hover:bg-neon-pink/90 text-white shadow-md shadow-neon-pink/10'
                      : 'bg-[#0d0d0d] hover:bg-neon-purple hover:text-white text-white border border-white/10 hover:border-transparent'
                  }`}
                >
                  <span>{isSoldOut ? 'Full Capacity' : isLimited ? 'Grab Ticket' : 'RSVP & Book'}</span>
                  {!isSoldOut && <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Audio Mixes / Audio Soundboard Section */}
      <section id="audio-mixes" className="bg-neutral-950/60 border-y border-white/5 py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* LEFT COLUMN: Mix Player Display - behaves like virtual physical equipment */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-neon-pink font-mono text-xs uppercase tracking-widest font-semibold mb-2">
                <Music className="w-4 h-4 text-neon-purple" />
                <span>EXCLUSIVES TRACK player</span>
              </div>
              
              <h2 id="mixes-heading" className="font-display font-black text-3xl sm:text-4xl uppercase tracking-tight text-white mb-4">
                Listen <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-purple to-neon-pink font-extrabold pb-0.5">to DJ Carlos</span>
              </h2>

              <p className="text-neutral-400 text-sm max-w-lg mb-8 leading-relaxed">
                Stream authentic recorded bootlegs, live house sessions, and technical techno transitions recorded straight from central CDMX decks. Select a mix to boot up the interactive media dashboard.
              </p>
            </div>

            {/* Virtual physical DJ Deck interface */}
            <div 
              id="virtual-dj-deck"
              className="mt-4 bg-[#121212] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden"
            >
              {/* Highlight bezel bars */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-purple to-neon-pink" />
              
              {/* Spinning Disc visualizer simulation */}
              <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
                <div className="relative shrink-0 select-none">
                  {/* Outer vinyl ring */}
                  <div 
                    className={`w-32 h-32 rounded-full bg-neutral-900 border-4 border-neutral-800 flex items-center justify-center p-2 relative shadow-inner ${
                      isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''
                    }`}
                  >
                    {/* Vinyl ridges pattern */}
                    <div className="absolute inset-2 rounded-full border border-neutral-800/80 pointer-events-none" />
                    <div className="absolute inset-4 rounded-full border border-neutral-800/60 pointer-events-none" />
                    <div className="absolute inset-8 rounded-full border border-neutral-800/40 pointer-events-none" />
                    
                    {/* Center records card logo */}
                    <div className="w-10 h-10 rounded-full bg-[#121212] flex items-center justify-center border border-white/10">
                      <div className="w-3.5 h-3.5 bg-neon-purple rounded-full shrink-0 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 bg-white rounded-full" />
                      </div>
                    </div>
                  </div>
                  {/* Laser arm visual */}
                  <div className="absolute top-2 -right-1 w-6 h-12 border-t-2 border-r-2 border-neutral-600 rounded-tr-md origin-top-left p-0.5 pointer-events-none" />
                </div>

                <div className="text-center sm:text-left overflow-hidden w-full">
                  <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-neon-purple/20 text-neon-purple rounded font-mono text-[9px] font-bold uppercase">
                      MP3 HQ STREAM
                    </span>
                    <span className="text-neutral-500 font-mono text-[10px]">
                      Elapsed: {simulatedTime}
                    </span>
                  </div>
                  <h3 id="player-track-title" className="font-display font-black text-xl text-white truncate mb-1">
                    {activeMix.title}
                  </h3>
                  <p id="player-track-genre" className="text-neutral-400 text-xs font-mono font-medium mb-3">
                    {activeMix.genre} • {activeMix.duration}
                  </p>
                  <p id="player-track-desc" className="text-neutral-400 text-xs line-clamp-2 leading-relaxed">
                    {activeMix.description}
                  </p>
                </div>
              </div>

              {/* Bouncing audio wave slider display */}
              <div className="bg-neutral-950/80 border border-white/5 rounded-xl p-4 mb-6">
                <div className="flex justify-between text-[10px] font-mono text-neutral-500 mb-2">
                  <span>LIVE MIX STATUSING</span>
                  <span className="text-neon-pink animate-pulse">● PLAYING STATE</span>
                </div>
                
                <div className="h-14 flex items-end justify-between gap-0.5 mb-2 select-none">
                  {[24, 38, 52, 28, 64, 90, 48, 76, 54, 32, 20, 42, 80, 100, 68, 50, 42, 60, 84, 52, 38, 22, 45, 60, 30].map((v, i) => (
                    <div 
                      key={`deck-bar-${i}`}
                      className="w-full rounded-t-sm transition-all bg-gradient-to-t from-neon-purple to-neon-pink"
                      style={{ 
                        height: isPlaying ? `${v * waveHeightMultiplier}%` : '20%',
                        opacity: isPlaying ? 0.95 : 0.35,
                        transitionDuration: '100ms'
                      }}
                    />
                  ))}
                </div>

                {/* Progress bar slider mockup */}
                <div className="relative w-full h-1 bg-neutral-800 rounded-full overflow-hidden">
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-neon-purple to-neon-pink transition-all"
                    style={{ width: `${playerProgress}%` }}
                  />
                </div>
              </div>

              {/* CDJ controls buttons */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button 
                    id="player-play-btn"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-12 h-12 rounded-full bg-gradient-to-r from-neon-purple to-neon-pink text-white flex items-center justify-center font-bold shadow-lg shadow-neon-purple/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current pl-0.5" />}
                  </button>

                  <div className="text-xs font-mono ml-1">
                    <span className="text-neutral-500">FORMAT:</span>{' '}
                    <span className="text-emerald-400 font-bold font-mono">320kbps</span>
                  </div>
                </div>

                {/* Sound Controls */}
                <div className="flex items-center gap-3">
                  <button 
                    id="player-mute-btn"
                    onClick={() => setIsMuted(!isMuted)}
                    className="p-2.5 rounded-xl border border-white/5 bg-neutral-900 text-neutral-400 hover:text-white hover:border-white/10 transition-colors cursor-pointer"
                    aria-label="Mute"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 text-neon-pink" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  <div className="hidden sm:flex flex-col text-right font-mono text-[10px] text-neutral-500">
                    <span>PLAYS: <strong className="text-neutral-300 font-semibold">{activeMix.plays}</strong></span>
                    <span>RELEASED: <strong className="text-neutral-300 font-semibold">{activeMix.releaseDate}</strong></span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* RIGHT COLUMN: Playlists list mapping */}
          <div className="lg:col-span-6 space-y-4">
            <h3 className="font-display font-black text-lg text-white uppercase tracking-wider mb-2">
              Select A Track Set
            </h3>
            
            <div className="space-y-3">
              {MIXES_DATA.map((mix: Mix) => {
                const isActive = mix.id === activeMix.id;
                
                return (
                  <div
                    key={mix.id}
                    id={`mix-item-${mix.id}`}
                    onClick={() => selectAndPlayMix(mix)}
                    className={`group w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between cursor-pointer ${
                      isActive 
                        ? 'bg-neutral-900 border-neon-purple shadow-xl shadow-neon-purple/5' 
                        : 'bg-neutral-900/30 border-white/5 hover:border-white/20 hover:bg-neutral-900/50'
                    }`}
                  >
                    <div className="flex items-center gap-4 overflow-hidden pr-2">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isActive 
                          ? 'bg-neon-purple text-white animate-spin-slow' 
                          : 'bg-neutral-800 text-neutral-400 group-hover:bg-neutral-700 group-hover:text-white'
                      }`}>
                        {isActive && isPlaying ? (
                          <span className="flex items-center gap-[2px] h-3">
                            <span className="w-1 bg-white rounded-full animate-bounce h-full" />
                            <span className="w-1 bg-white rounded-full animate-bounce h-1/2" style={{ animationDelay: '0.1s' }} />
                            <span className="w-1 bg-white rounded-full animate-bounce h-3/4" style={{ animationDelay: '0.2s' }} />
                          </span>
                        ) : (
                          <Music className="w-5 h-5 shrink-0" />
                        )}
                      </div>

                      <div className="overflow-hidden">
                        <h4 className={`font-display font-bold text-sm sm:text-base leading-tight truncate transition-colors ${
                          isActive ? 'text-neon-pink' : 'text-white'
                        }`}>
                          {mix.title}
                        </h4>
                        
                        <div className="flex gap-2 text-xs text-neutral-400 truncate mt-1">
                          <span className="font-mono font-medium text-neon-purple">{mix.genre}</span>
                          <span>•</span>
                          <span>{mix.duration}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right hidden sm:block font-mono text-[10px] text-neutral-500">
                        <div>Plays: {mix.plays}</div>
                        <div>Date: {mix.releaseDate}</div>
                      </div>
                      
                      <div className="w-8 h-8 rounded-full bg-neutral-900 border border-white/10 flex items-center justify-center text-neutral-400 group-hover:text-white group-hover:border-white/30 transition-all">
                        {isActive && isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current pl-0.5" />}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Simulated Live Broadcast panel */}
            <div className="bg-[#12111d] border border-neon-purple/20 rounded-2xl p-5 flex items-center gap-4">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-ping shrink-0" />
              <div className="text-xs">
                <span className="font-mono font-bold text-red-400 mr-2 uppercase">BROADCAST SIGNAL:</span>
                <span className="text-neutral-300">Next livestream set on Interradio CDMX scheduled for Friday midnight.</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Booking Portal & Pricing Calculator Section */}
      <section id="booking-portal" className="py-24 px-6 md:px-12 max-w-7xl mx-auto scroll-mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* COLUMN 1: Visual copy text & interactive price query summary */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#EC4899] font-mono text-xs uppercase tracking-widest font-semibold mb-2">
                <Sparkles className="w-4 h-4 text-neon-purple" />
                <span>WORLDWIDE OR LOCAL OFFERS</span>
              </div>

              <h2 id="booking-heading" className="font-display font-black text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-white mb-6">
                Let&apos;s Launch <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-purple to-neon-pink font-black">Your Next Event</span>
              </h2>

              <p className="text-neutral-300 text-sm sm:text-base leading-relaxed mb-8">
                Ready to bring pristine soundscapes and incredible CDMX club energy to your venue, warehouse, private lounge, or international festival? Secure your date now. Custom rates computed instantly on selection!
              </p>

              {/* Dynamic Quote Calculator Block */}
              <div className="bg-[#111111] border border-white/10 rounded-2xl p-6 relative overflow-hidden space-y-5">
                <div className="absolute top-0 right-0 w-20 h-20 bg-neon-pink/5 rounded-full filter blur-xl" />
                
                <h3 className="font-display font-bold text-sm text-neutral-300 uppercase tracking-widest flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-neon-purple" />
                  Insta-Quote Calculator
                </h3>

                {/* Duration Slider range */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-neutral-400">Duration (Hours)</span>
                    <span className="text-white font-bold">{durationHours} Hours Set</span>
                  </div>
                  <input 
                    type="range" 
                    min="2" 
                    max="8" 
                    value={durationHours}
                    onChange={(e) => setDurationHours(parseInt(e.target.value))}
                    className="w-full accent-neon-pink bg-neutral-800 rounded-lg appearance-none h-1.5 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                    <span>2 hrs</span>
                    <span>8 hrs max</span>
                  </div>
                </div>

                {/* Sound equipment check toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-950/60 border border-white/5">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-neutral-300 font-bold">Include Sound System Equipment?</span>
                    <span className="text-[10px] text-neutral-500">Required if venue lacks active CDJs &amp; subs.</span>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={() => setRequiresSoundEquipment(!requiresSoundEquipment)}
                    className={`w-12 h-6 rounded-full p-1 transition-all duration-300 ${
                      requiresSoundEquipment ? 'bg-neon-pink' : 'bg-neutral-800'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-all duration-300 ${
                      requiresSoundEquipment ? 'translate-x-6' : 'translate-x-0'
                    }`} />
                  </button>
                </div>

                {/* Dynamic Estimated Pricing Output Display */}
                <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                  <div>
                    <span className="block text-[10px] font-mono text-neutral-500 uppercase">Estimated DJ Fee:</span>
                    <span className="font-mono text-xs text-neutral-400">MXN Approx.</span>
                  </div>
                  <div className="text-right">
                    <span className="block font-display font-black text-2xl text-neon-purple drop-shadow-[0_0_8px_rgba(139,92,246,0.3)] select-all">
                      ${priceQuote.toLocaleString('en-US')} MXN
                    </span>
                    <span className="block text-[10px] font-mono text-neutral-400">
                      ~${Math.round(priceQuote / 18).toLocaleString('en-US')} USD
                    </span>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-neutral-500 text-center leading-normal">
                  *Approximations subject to venue capacity and required logistics travel outside CDMX.
                </div>
              </div>
            </div>

            {/* Simple styling trust factors */}
            <div className="mt-8 pt-8 border-t border-white/5 hidden lg:flex flex-col gap-2 font-mono text-xs text-neutral-500">
              <div>• Professional high-performance vinyl & CDJ hybrid setup</div>
              <div>• Full logistics management & safety protocol conformant</div>
              <div>• Instant digital invoices for CDMX / MX venues</div>
            </div>
          </div>

          {/* COLUMN 2: Booking Inquiry Submission Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#111111] border border-white/10 rounded-3xl p-8 shadow-2xl relative">
              
              <AnimatePresence mode="wait">
                {!bookingSubmitted ? (
                  <motion.form 
                    key="booking-form"
                    id="booking-form"
                    onSubmit={handleBookingSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    <h3 className="font-display font-black text-xl uppercase tracking-wider text-white border-b border-white/5 pb-4">
                      Inquiry Form
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name input */}
                      <div className="space-y-2">
                        <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-name">
                          NAME / PROMOTER *
                        </label>
                        <input
                          id="booking-name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          placeholder="e.g. MNROY Lead Promoter"
                          className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-purple rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-purple transition-all"
                        />
                      </div>

                      {/* Email input */}
                      <div className="space-y-2">
                        <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-email">
                          EMAIL ADDRESS *
                        </label>
                        <input
                          id="booking-email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          placeholder="your-email@venue.com"
                          className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-pink rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-pink transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Date selection input */}
                      <div className="space-y-2">
                        <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-date">
                          PREFFERED EVENT DATE
                        </label>
                        <input
                          id="booking-date"
                          type="date"
                          value={formData.eventDate}
                          onChange={(e) => setFormData({...formData, eventDate: e.target.value})}
                          className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-purple rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-purple transition-all"
                        />
                      </div>

                      {/* Venue selection input */}
                      <div className="space-y-2">
                        <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-venue">
                          VENUE NAME & CITY
                        </label>
                        <input
                          id="booking-venue"
                          type="text"
                          value={formData.venueName}
                          onChange={(e) => setFormData({...formData, venueName: e.target.value})}
                          placeholder="e.g. Looloo, Roma CDMX"
                          className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-pink rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-pink transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Event category type */}
                      <div className="space-y-2">
                        <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-type">
                          EVENT SET CLASS
                        </label>
                        <select
                          id="booking-type"
                          value={formData.eventType}
                          onChange={(e) => setFormData({...formData, eventType: e.target.value})}
                          className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-purple rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-purple transition-all"
                        >
                          <option value="club-headline">Club Highlight Headliner</option>
                          <option value="festival">Festival Stage Performance</option>
                          <option value="private-exclusive">Exclusive Private Rave</option>
                          <option value="villa-set">Intimate Outdoor Villa Mix</option>
                          <option value="other-session">Other Special Session</option>
                        </select>
                      </div>

                      {/* Expected number of guests selection */}
                      <div className="space-y-2">
                        <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-guests">
                          EXPECTED CAPACITY
                        </label>
                        <select
                          id="booking-guests"
                          value={formData.expectedGuests}
                          onChange={(e) => setFormData({...formData, expectedGuests: e.target.value})}
                          className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-pink rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-pink transition-all"
                        >
                          <option value="under-300">Intimate Show (Under 300)</option>
                          <option value="300-500">Standard Club (300 - 500)</option>
                          <option value="500-1000">Large Hall (500 - 1000)</option>
                          <option value="1000+">Mega Stage / Festival (1000+)</option>
                        </select>
                      </div>
                    </div>

                    {/* Messages text */}
                    <div className="space-y-2">
                      <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-message">
                        LOGISTICS / EXTRA REQUISITIONS
                      </label>
                      <textarea
                        id="booking-message"
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        placeholder="State any specific requests, visual lighting configurations, or sound restrictions..."
                        className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-purple rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-purple transition-all resize-none"
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      id="booking-submit-btn"
                      type="submit"
                      className="w-full py-4 bg-gradient-to-r from-neon-purple to-neon-pink text-white rounded-xl text-sm font-bold uppercase tracking-widest hover:brightness-110 active:scale-98 shadow-xl shadow-neon-purple/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>Submit Inquiry Proposal</span>
                    </button>
                    
                    <div className="text-center text-[11px] text-neutral-500 font-mono">
                      *By submitting, you agree to receive logistical pricing replies via email within 24 hours.
                    </div>
                  </motion.form>
                ) : (
                  <motion.div 
                    key="booking-success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="py-12 text-center space-y-6"
                  >
                    <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 mx-auto rounded-full flex items-center justify-center border border-emerald-500/30">
                      <CheckCircle className="w-8 h-8" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display font-black text-2xl text-white uppercase tracking-tight">
                        Proposal Received!
                      </h3>
                      <p className="text-neutral-400 text-sm max-w-md mx-auto">
                        Inquiry submitted successfully for <strong className="text-white font-semibold">{formData.name}</strong>. DJ Carlos&apos;s logistics manager will email you shortly structure dates.
                      </p>
                    </div>

                    <div className="bg-[#0D0D0D] border border-white/5 rounded-2xl p-5 max-w-md mx-auto text-left space-y-2 font-mono text-xs text-neutral-400">
                      <div className="text-neon-pink font-semibold border-b border-white/5 pb-1 uppercase text-[10px]">
                        Booking Summary Details:
                      </div>
                      <div>• Estimated Rate Quote: <strong className="text-white">${priceQuote.toLocaleString('en-US')} MXN</strong></div>
                      {formData.eventDate && <div>• Proposed Date: <strong className="text-white">{formData.eventDate}</strong></div>}
                      <div>• Session Category: <strong className="text-white">{formData.eventType}</strong></div>
                      <div>• Equipment Provision: <strong className="text-white">{requiresSoundEquipment ? 'Yes, Premium Rental Included' : 'No, Venue Setup Provided'}</strong></div>
                    </div>

                    <button
                      id="booking-reset-btn"
                      onClick={resetBookingForm}
                      className="px-6 py-2.5 bg-neutral-900 border border-white/10 rounded-xl text-xs font-mono tracking-wider hover:bg-neutral-800 text-neutral-300 transition-colors cursor-pointer"
                    >
                      Submit Another Booking
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </div>

        </div>
      </section>

      {/* Styled Human Footer - Adheres purely to guidelines, no larping credits */}
      <footer className="bg-black py-16 px-6 border-t border-white/5 select-none text-neutral-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          
          <div className="text-center md:text-left">
            <div className="font-display font-black tracking-widest text-[#8B5CF6] text-sm uppercase mb-1">
              DJ Carlos
            </div>
            <div className="text-xs font-mono">
              © 2026 Carlos CDMX. All warehouse records protected.
            </div>
          </div>

          {/* Social icons & bottom links */}
          <div className="flex flex-wrap gap-6 text-xs font-mono justify-center">
            <button onClick={() => scrollToSection('home-hero', 'home')} className="hover:text-white transition-colors cursor-pointer">HOME</button>
            <button onClick={() => scrollToSection('audio-mixes', 'mixes')} className="hover:text-white transition-colors cursor-pointer">MIXES</button>
            <button onClick={() => scrollToSection('booking-portal', 'book')} className="hover:text-white transition-colors cursor-pointer">BOOKING</button>
            <span className="text-white/10">|</span>
            <span className="text-neutral-600">SOUNDCLOUD</span>
            <span className="text-neutral-600">INSTAGRAM</span>
          </div>

        </div>
      </footer>

    </div>
  );
}
