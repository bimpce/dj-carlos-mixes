/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { 
  Play, 
  Pause, 
  Calendar, 
  MapPin, 
  Clock, 
  ArrowRight, 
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
  DollarSign,
  Heart,
  Share2,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FormState {
  name: string;
  email: string;
  eventDate: string;
  eventType: string;
  venueName: string;
  budgetRange: string;
  additionalDetails: string;
}

export default function BookingApp() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Form submission tracking
  const [formData, setFormData] = useState<FormState>({
    name: '',
    email: '',
    eventDate: '',
    eventType: 'Club Night',
    venueName: '',
    budgetRange: '$1,000–$2,500',
    additionalDetails: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Submit form data helper (connecting directly to Formspree endpoint)
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch('https://formspree.io/f/xdajbkqd', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          eventDate: formData.eventDate,
          eventType: formData.eventType,
          venueName: formData.venueName,
          budgetRange: formData.budgetRange,
          additionalDetails: formData.additionalDetails
        })
      });

      if (response.ok) {
        setSubmitSuccess(true);
        // Reset form inputs
        setFormData({
          name: '',
          email: '',
          eventDate: '',
          eventType: 'Club Night',
          venueName: '',
          budgetRange: '$1,000–$2,500',
          additionalDetails: ''
        });
      } else {
        const errorData = await response.json();
        setSubmitError(errorData.error || 'Server rejected submission. Please check inputs.');
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetFormStatus = () => {
    setSubmitSuccess(false);
    setSubmitError(null);
  };

  return (
    <div className="bg-[#0D0D0D] text-white min-h-screen font-sans overflow-x-hidden antialiased selection:bg-neon-pink selection:text-white pb-16">
      
      {/* Background radial effects */}
      <div className="absolute top-0 left-1/4 w-[550px] h-[550px] bg-neon-purple/10 rounded-full filter blur-[140px] pointer-events-none animate-subtle-float" />
      <div className="absolute top-1/2 right-1/4 w-[500px] h-[500px] bg-neon-pink/10 rounded-full filter blur-[120px] pointer-events-none animate-subtle-float" style={{ animationDelay: '2.5s' }} />

      {/* Identical Header Top Navigation Bar */}
      <nav id="navbar-top" className="fixed top-0 left-0 w-full z-50 bg-[#0D0D0D]/80 backdrop-blur-xl border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center transition-all duration-300">
        <a 
          href="index.html" 
          className="flex items-center gap-3 group animate-subtle-float"
          id="nav-brand-logo"
        >
          <div className="relative w-8 h-8 rounded-full border border-neon-purple flex items-center justify-center overflow-hidden">
            <div className="absolute w-4 h-4 bg-neon-pink rounded-full opacity-70 animate-ping" />
            <Disc className="w-5 h-5 text-neon-purple group-hover:rotate-180 transition-transform duration-1000" />
          </div>
          <span className="font-display font-black tracking-[0.2em] text-lg bg-gradient-to-r from-neon-purple to-neon-pink text-transparent bg-clip-text group-hover:brightness-125 transition-all">
            DJ CARLOS
          </span>
        </a>

        {/* Desktop Links */}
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
            className="px-3 py-1.5 rounded-lg transition-all duration-300 text-sm hover:text-white hover:bg-white/5 cursor-pointer"
          >
            Mixes
          </a>
          <a 
            id="nav-link-book"
            href="booking.html"
            className="px-3 py-1.5 rounded-lg transition-all duration-300 text-sm text-white font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-neon-pink animate-pulse" />
            Book DJ
          </a>
          
          <a
            id="nav-cta-header"
            href="booking.html"
            className="px-5 py-2 bg-gradient-to-r from-neon-purple to-neon-pink text-xs font-bold uppercase tracking-wider rounded-md hover:scale-105 active:scale-95 text-white shadow-lg shadow-neon-purple/20 transition-all cursor-pointer text-center"
          >
            Book Now
          </a>
        </div>

        {/* Mobile trigger */}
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
              className="text-left py-2 border-b border-white/5 text-lg font-medium text-neutral-300 flex items-center justify-between"
            >
              <span>Audio Mixes</span>
              <ChevronRight className="w-5 h-5 opacity-45" />
            </a>
            <a 
              id="mobile-link-book"
              href="booking.html"
              className="text-left py-2 border-b border-white/5 text-lg font-semibold text-neon-pink flex items-center justify-between"
            >
              <span>Book DJ Carlos</span>
              <ChevronRight className="w-5 h-5 opacity-45" />
            </a>
            
            <a
              id="mobile-cta-book"
              href="booking.html"
              className="mt-4 w-full text-center py-4 bg-gradient-to-r from-neon-purple to-neon-pink rounded-xl text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-neon-purple/20 transition-all cursor-pointer"
            >
              Book Now
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-28 sm:pt-32 relative z-10">
        
        {/* Title area */}
        <div className="mb-12 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-neon-pink/15 border border-neon-pink/30 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold text-neon-pink tracking-widest mb-3 uppercase">
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-neon-purple shrink-0" />
            Secure Your Booking Date Today
          </div>
          
          <h1 id="page-display-title" className="font-display font-black text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight text-white mb-2 leading-none">
            Secure <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-purple to-neon-pink drop-shadow-[0_0_12px_rgba(139,92,246,0.3)] font-black">DJ Carlos</span>
          </h1>
          
          <p className="text-neutral-400 text-sm sm:text-base max-w-2xl leading-normal">
            Fill out the official request form connected directly to secure performance schedules. Live event coordination starts here.
          </p>
        </div>

        {/* Grid panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* LEFT 5 COLS: Booking Info Sidebar & Testimonials */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-neutral-900/40 border border-white/5 rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden backdrop-blur-xl">
              <div className="absolute top-0 right-0 w-24 h-24 bg-neon-purple/5 rounded-full filter blur-xl" />
              
              <h3 className="font-display font-black text-xl text-white uppercase tracking-wider border-b border-white/5 pb-3">
                Booking Guidelines
              </h3>
              
              <div className="space-y-4 text-xs font-mono text-neutral-300">
                <div className="flex gap-3 leading-relaxed">
                  <div className="w-5 h-5 bg-neon-purple/20 border border-neon-purple/30 rounded-md flex items-center justify-center shrink-0 font-bold text-neon-purple">
                    1
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1 uppercase tracking-wide">Submit Your Details</h4>
                    <p className="text-neutral-400 leading-normal">Tell us about the venue location, event configuration, schedule duration and your specific target sound style.</p>
                  </div>
                </div>

                <div className="flex gap-3 leading-relaxed">
                  <div className="w-5 h-5 bg-neon-pink/20 border border-neon-pink/30 rounded-md flex items-center justify-center shrink-0 font-bold text-neon-pink">
                    2
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1 uppercase tracking-wide">Review & Quote</h4>
                    <p className="text-neutral-400 leading-normal">We look into travel logistics from Mexico City and issue custom contractual pricing within 24–48 hours.</p>
                  </div>
                </div>

                <div className="flex gap-3 leading-relaxed">
                  <div className="w-5 h-5 bg-neutral-800 border border-neutral-700 rounded-md flex items-center justify-center shrink-0 font-bold text-neutral-400">
                    3
                  </div>
                  <div>
                    <h4 className="text-white font-bold mb-1 uppercase tracking-wide">Secure Deposit</h4>
                    <p className="text-neutral-400 leading-normal">Confirm set details via standard rider and proceed with 50% technical deposit payment to hold the date on the official track lists calendar.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Testimonial Quote */}
            <div className="bg-gradient-to-r from-neon-purple/10 to-neon-pink/10 border border-white/5 rounded-2xl p-6 relative">
              <span className="absolute top-2 right-4 text-5xl font-display font-black text-white/5 cursor-default leading-none">&quot;</span>
              <p className="text-neutral-300 text-sm italic leading-relaxed mb-4">
                &quot;The energy Carlos brought to our club night in Roma Norte was unforgettable. Dynamic transitions, incredible percussive builds, and perfect crowd pacing from beginning to end.&quot;
              </p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-neutral-800 border border-white/10 flex items-center justify-center shrink-0">
                  <Disc className="w-4 h-4 text-neon-pink" />
                </div>
                <div>
                  <h5 className="font-display font-bold text-xs text-white">Rodrigo S.</h5>
                  <p className="text-[10px] font-mono text-neutral-400">Club Director, MNROY CDMX</p>
                </div>
              </div>
            </div>

            {/* Support Box */}
            <div className="bg-neutral-900/25 border border-white/5 rounded-xl p-5 text-center">
              <p className="text-xs font-mono text-neutral-500">
                Direct inquiries or specific travel rider requests can be sent directly to:{' '}
                <a href="mailto:pintar80@gmail.com" className="text-neon-purple hover:underline hover:text-white transition-colors">
                  pintar80@gmail.com
                </a>
              </p>
            </div>
          </div>

          {/* RIGHT 7 COLS: The Formspree Submission Form Panel */}
          <div className="lg:col-span-7 bg-[#111111] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden transition-all">
            
            <AnimatePresence mode="wait">
              {!submitSuccess ? (
                <motion.form 
                  key="formspree-booking-form"
                  id="formspree-booking-form"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center border-b border-white/5 pb-4">
                    <h3 className="font-display font-black text-xl uppercase tracking-wider text-white">
                      Event Proposal Form
                    </h3>
                    <span className="text-[10px] font-mono text-neutral-500">* Required fields</span>
                  </div>

                  {/* Submit Error message display */}
                  {submitError && (
                    <div id="booking-submit-error" className="bg-red-950/40 border border-red-500/30 text-red-100 rounded-xl p-4 flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-mono font-bold uppercase mb-0.5 text-red-400">Submission Error</h4>
                        <p className="text-xs">{submitError}</p>
                      </div>
                    </div>
                  )}

                  {/* Name and email inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-name">
                        YOUR NAME / PROMOTER *
                      </label>
                      <input
                        id="booking-name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="e.g. MNROY Lead Promoter"
                        className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-purple rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-purple transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-email">
                        EMAIL ADDRESS *
                      </label>
                      <input
                        id="booking-email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="your-email@venue.com"
                        className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-pink rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-pink transition-all"
                      />
                    </div>
                  </div>

                  {/* Date picker and event type picker */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-date">
                        EVENT DATE *
                      </label>
                      <input
                        id="booking-date"
                        name="eventDate"
                        type="date"
                        required
                        value={formData.eventDate}
                        onChange={(e) => setFormData({...formData, eventDate: e.target.value})}
                        className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-purple rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-purple transition-all text-neutral-300 select-none cursor-pointer"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-event-type">
                        EVENT TYPE *
                      </label>
                      <select
                        id="booking-event-type"
                        name="eventType"
                        required
                        value={formData.eventType}
                        onChange={(e) => setFormData({...formData, eventType: e.target.value})}
                        className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-pink rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-pink transition-all"
                      >
                        <option value="Wedding">Wedding</option>
                        <option value="Corporate">Corporate</option>
                        <option value="Club Night">Club Night</option>
                        <option value="Private Party">Private Party</option>
                      </select>
                    </div>
                  </div>

                  {/* Venue and budget inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-venue">
                        VENUE NAME *
                      </label>
                      <input
                        id="booking-venue"
                        name="venueName"
                        type="text"
                        required
                        value={formData.venueName}
                        onChange={(e) => setFormData({...formData, venueName: e.target.value})}
                        placeholder="e.g. MNROY Club / Looloo"
                        className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-purple rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-purple transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-budget">
                        BUDGET RANGE *
                      </label>
                      <select
                        id="booking-budget"
                        name="budgetRange"
                        required
                        value={formData.budgetRange}
                        onChange={(e) => setFormData({...formData, budgetRange: e.target.value})}
                        className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-pink rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-pink transition-all"
                      >
                        <option value="Under $500">Under $500</option>
                        <option value="$500–$1,000">$500–$1,000</option>
                        <option value="$1,000–$2,500">$1,000–$2,500</option>
                        <option value="$2,500+">$2,500+</option>
                      </select>
                    </div>
                  </div>

                  {/* Additional description */}
                  <div className="space-y-2">
                    <label className="block text-xs font-mono font-medium text-neutral-400" htmlFor="booking-details">
                      ADDITIONAL DETAILS &amp; LOGISTICS
                    </label>
                    <textarea
                      id="booking-details"
                      name="additionalDetails"
                      rows={5}
                      value={formData.additionalDetails}
                      onChange={(e) => setFormData({...formData, additionalDetails: e.target.value})}
                      placeholder="Please note scheduled hours, sound systems required, or specific techno/house styles you expect."
                      className="w-full bg-[#0D0D0D] border border-white/10 focus:border-neon-purple rounded-xl px-4 py-3 text-sm text-white focus:ring-1 focus:ring-neon-purple transition-all resize-y min-h-[120px]"
                    />
                  </div>

                  {/* Submission triggers */}
                  <div className="pt-4">
                    <button
                      id="booking-submit-btn"
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 bg-gradient-to-r from-neon-purple to-neon-pink text-white rounded-xl text-sm font-bold uppercase tracking-widest hover:brightness-110 active:scale-98 shadow-xl shadow-neon-purple/20 border border-white/10 flex items-center justify-center gap-2.5 transition-all cursor-pointer group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span>{isSubmitting ? 'Sending inquiry...' : 'Submit Booking Inquiry'}</span>
                      <Send className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${
                        isSubmitting ? 'animate-pulse' : ''
                      }`} />
                    </button>
                  </div>

                  <div className="text-[10px] font-mono text-neutral-500 text-center select-none leading-normal">
                    This inquiry utilizes Formspree server security systems to deliver instant digital previews straight to DJ Carlos. No data tracking or secondary databases are employed.
                  </div>

                </motion.form>
              ) : (
                <motion.div
                  key="form-success-message"
                  id="booking-success-container"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-12 text-center space-y-6"
                >
                  <div className="w-16 h-16 bg-gradient-to-tr from-neon-purple to-neon-pink rounded-full p-1 mx-auto flex items-center justify-center shadow-lg shadow-neon-purple/20">
                    <div className="w-full h-full rounded-full bg-neutral-950 flex items-center justify-center">
                      <CheckCircle className="w-7 h-7 text-neon-pink animate-bounce" />
                    </div>
                  </div>

                  <div className="space-y-2 max-w-md mx-auto">
                    <h3 className="font-display font-black text-2xl uppercase tracking-wider text-white">
                      Inquiry Sent!
                    </h3>
                    
                    <p className="text-sm font-mono text-neon-purple">
                      Thank you for contacting DJ Carlos.
                    </p>
                    
                    <p className="text-neutral-400 text-xs leading-relaxed leading-normal px-4">
                      Your event booking details have been successfully locked into our Formspree stream. DJ Carlos or our booking coordinator will review your custom logistic needs and respond via email within 24 to 48 hours.
                    </p>
                  </div>

                  <div className="pt-6 flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <button
                      id="reset-form-btn"
                      onClick={resetFormStatus}
                      className="px-6 py-3 bg-neutral-900 hover:bg-neutral-800 text-xs font-bold uppercase tracking-wider rounded-xl border border-white/10 hover:border-white/20 transition-all cursor-pointer"
                    >
                      Send Another Inquiry
                    </button>

                    <a
                      id="success-back-home"
                      href="index.html"
                      className="px-6 py-3 bg-gradient-to-r from-neon-purple to-neon-pink text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center"
                    >
                      Return to Homepage
                    </a>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>

          </div>

        </div>

        {/* Footer info branding block */}
        <footer className="mt-28 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono text-neutral-500 select-none pb-8 text-center sm:text-left">
          <p>© 2026 DJ CARLOS. Bringing the Beat to Mexico City &amp; Beyond.</p>
          
          <div className="flex gap-6">
            <a href="index.html" className="hover:text-white transition-colors">Home Portal</a>
            <a href="mixes.html" className="hover:text-white transition-colors">Listen Live Mixes</a>
          </div>
        </footer>

      </main>

    </div>
  );
}
