import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Shield, Star, CreditCard, Lock, Sparkles, X, ExternalLink, Flame } from 'lucide-react';

const Paywall = ({ onUnlock, onClose }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSimulateUnlock = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onUnlock();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
      <div className="absolute inset-0 bg-midnight/90 backdrop-blur-md" onClick={onClose} />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-4xl bg-parchment dark:bg-midnight rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row border border-gold/20"
      >
        {/* Left Side: Features & Branding */}
        <div className="flex-1 p-8 md:p-12 bg-deep-navy text-white space-y-8">
          <div className="space-y-4">
            <div className="w-12 h-12 bg-gold rounded-2xl flex items-center justify-center shadow-lg shadow-gold/20">
              <Sparkles className="text-white" size={24} />
            </div>
            <h2 className="font-serif text-3xl font-bold">The Premium Pass</h2>
            <p className="opacity-60 text-sm leading-relaxed">
              Deepen your scripture exploration with premium features, scholarly resources, and immersive cinematic blockbusters.
            </p>
          </div>

          <ul className="space-y-4">
            {[
              "ESV, NIV, NLT & more translations",
              "Advanced Side-by-Side comparison views",
              "Expanded Non-Canonical & Deuterocanonical library",
              "Interactive Historical & Archaeological map dashboard",
              "Full access to the 7-Day interactive Devotional Center",
              "All high-octane, action-movie Vertical Stories",
              "Unlimited scholar notes & PDF exports"
            ].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 text-sm opacity-80">
                <div className="w-5 h-5 rounded-full bg-gold/20 flex items-center justify-center text-gold">
                  <Check size={12} />
                </div>
                {feature}
              </li>
            ))}
          </ul>

          <div className="pt-8 border-t border-white/10 flex items-center gap-4">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-deep-navy bg-taupe/40" />
              ))}
            </div>
            <p className="text-[10px] uppercase tracking-widest opacity-50 font-bold">Joined by thousands of students & scholars</p>
          </div>
        </div>

        {/* Right Side: Lifetime Premium Purchase & Live Checkout */}
        <div className="flex-1 p-8 md:p-12 flex flex-col justify-between relative bg-parchment dark:bg-midnight">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-taupe/10 rounded-full transition-colors"
          >
            <X size={20} />
          </button>

          <div className="space-y-8 my-auto">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold/10 text-gold rounded-full text-xs font-bold uppercase tracking-widest mb-4">
                <Flame size={12} fill="currentColor" /> Lifetime Access
              </div>
              <h3 className="font-serif text-3xl font-bold mb-2">Lifetime Premium Pass</h3>
              <p className="text-sm opacity-60">Complete one-time purchase. No subscription or recurring fees ever.</p>
            </div>

            {/* Price Box */}
            <div className="p-6 rounded-2xl border-2 border-gold bg-gold/5 flex justify-between items-center relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-gold/10 to-transparent pointer-events-none" />
              <div>
                <h4 className="font-bold text-lg text-gold-dark dark:text-gold-bright">Lifetime Access</h4>
                <p className="text-xs opacity-50 italic">Full scholarly & cinematic suite</p>
              </div>
              <div className="text-right z-10">
                <div className="text-4xl font-serif font-bold text-gold-dark dark:text-gold-bright">$49.99</div>
                <div className="text-[10px] uppercase font-bold opacity-50">One-time payment</div>
              </div>
            </div>

            <div className="space-y-3">
              {/* Real Stripe Checkout Button */}
              <a 
                href="https://buy.stripe.com/3cI00i9zwe025sq0Go5ZC00"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 bg-gold hover:bg-gold-bright text-white rounded-xl font-bold uppercase tracking-widest text-xs shadow-xl shadow-gold/20 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <CreditCard size={16} /> Secure Checkout on Stripe <ExternalLink size={14} />
              </a>

              {/* simulated checkout bypass button for sandbox testing / developer mode */}
              <button 
                disabled={isProcessing}
                onClick={handleSimulateUnlock}
                className="w-full py-3 bg-taupe/10 hover:bg-taupe/20 dark:bg-white/5 dark:hover:bg-white/10 text-taupe dark:text-soft-white rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isProcessing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-taupe/30 dark:border-white/30 border-t-taupe dark:border-t-white rounded-full animate-spin" />
                    Simulating...
                  </>
                ) : (
                  <>
                    <Lock size={12} /> Simulate Instant Access (Dev Mode)
                  </>
                )}
              </button>
            </div>

            <p className="text-[9px] text-center opacity-40 leading-relaxed uppercase tracking-widest flex items-center justify-center gap-1">
              Secure processing via Stripe <Shield size={10} className="text-gold" />
            </p>
          </div>

          <div className="p-4 mt-6 rounded-xl bg-gold/5 border border-gold/10 text-[10px] text-center opacity-80 leading-relaxed italic">
            "Truly, I say to you, today you will be with me in paradise." — Luke 23:43
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Paywall;
