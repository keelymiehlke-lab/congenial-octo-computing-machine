import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Book, 
  Search, 
  History, 
  Sun, 
  Moon, 
  ChevronRight, 
  ChevronLeft,
  Cross,
  Scroll,
  Globe,
  GraduationCap,
  Sparkles
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const STEPS = [
  {
    id: 'denomination',
    title: 'Select your denomination',
    subtitle: 'This helps us tailor the library and historical context to your tradition.',
    options: [
      { id: 'catholic', label: 'Catholic', icon: Cross, desc: 'Includes the Deuterocanon' },
      { id: 'orthodox', label: 'Orthodox', icon: Globe, desc: 'Includes the full Orthodox canon' },
      { id: 'protestant', label: 'Protestant', icon: Book, desc: 'Focus on the 66-book canon' },
      { id: 'non-denominational', label: 'Non-Denominational', icon: Scroll, desc: 'Biblical focus' },
      { id: 'other', label: 'Other / Curious', icon: Search, desc: 'Exploring all texts' },
    ]
  },
  {
    id: 'goals',
    title: 'What are your primary goals?',
    subtitle: 'Choose what you want to achieve with The Living Scroll.',
    options: [
      { id: 'spiritual', label: 'Spiritual Growth', icon: Sun, desc: 'Daily devotional and prayer' },
      { id: 'academic', label: 'Academic Research', icon: GraduationCap, desc: 'Scholarly tools and history' },
      { id: 'historical', label: 'Historical Context', icon: History, desc: 'Archeology and timelines' },
      { id: 'storytelling', label: 'Narrative Storytelling', icon: Sparkles, desc: 'Immersive book retellings' },
    ]
  },
  {
    id: 'level',
    title: 'Your Bible reading level',
    subtitle: 'This adjusts the depth of scholarly introductions.',
    options: [
      { id: 'beginner', label: 'Beginner', desc: 'New to serious study' },
      { id: 'intermediate', label: 'Intermediate', desc: 'Familiar with most narratives' },
      { id: 'advanced', label: 'Advanced / Scholar', desc: 'Seeking deep linguistic and historical data' },
    ]
  },
  {
    id: 'translation',
    title: 'Preferred translation',
    subtitle: 'Select your default version. You can compare others later.',
    options: [
      { id: 'kjv', label: 'King James Version (KJV)', desc: 'Poetic, classical' },
      { id: 'niv', label: 'New International Version (NIV)', desc: 'Modern, balanced' },
      { id: 'esv', label: 'English Standard Version (ESV)', desc: 'Literal, scholarly' },
      { id: 'nlt', label: 'New Living Translation (NLT)', desc: 'Easy to read, narrative' },
      { id: 'web', label: 'World English Bible (WEB)', desc: 'Public domain modern' },
    ]
  }
];

const Onboarding = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [selections, setSelections] = useState({});

  const handleSelect = (optionId) => {
    setSelections({ ...selections, [STEPS[currentStep].id]: optionId });
  };

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(selections);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = STEPS[currentStep];
  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center"
          >
            <Book className="w-12 h-12 text-gold" />
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 text-3xl font-extrabold tracking-tight text-charcoal dark:text-soft-white sm:text-4xl font-serif"
          >
            The Living Scroll
          </motion.h2>
          <p className="mt-2 text-gold font-serif italic">
            Unfold the Story of God’s Word
          </p>
          <p className="mt-4 text-sm text-charcoal-muted dark:text-soft-silver">
            Step {currentStep + 1} of {STEPS.length}
          </p>
          <div className="w-full h-1 mt-4 bg-parchment-aged dark:bg-midnight-rich rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gold"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        <div className="mt-8 bg-white dark:bg-midnight-rich rounded-xl shadow-lg p-8 border border-parchment-aged dark:border-midnight/50">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-xl font-semibold text-charcoal dark:text-soft-white">{step.title}</h3>
                <p className="text-sm text-charcoal-muted dark:text-soft-silver">{step.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {step.options.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleSelect(option.id)}
                    className={cn(
                      "flex items-start p-4 text-left border rounded-lg transition-all duration-200 group hover:border-gold",
                      selections[step.id] === option.id 
                        ? "border-gold bg-gold/5 dark:bg-gold/10" 
                        : "border-parchment-aged dark:border-midnight bg-parchment dark:bg-midnight"
                    )}
                  >
                    {option.icon && (
                      <div className={cn(
                        "flex-shrink-0 p-2 rounded-md mr-4",
                        selections[step.id] === option.id 
                          ? "bg-gold text-white" 
                          : "bg-parchment-aged dark:bg-midnight-rich text-charcoal-muted dark:text-soft-silver group-hover:text-gold"
                      )}>
                        <option.icon className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-charcoal dark:text-soft-white">{option.label}</p>
                      <p className="text-xs text-charcoal-muted dark:text-soft-silver">{option.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between mt-10 pt-6 border-t border-parchment-aged dark:border-midnight">
            <button
              onClick={prevStep}
              disabled={currentStep === 0}
              className={cn(
                "flex items-center px-4 py-2 text-sm font-medium transition-colors",
                currentStep === 0 
                  ? "text-gray-300 cursor-not-allowed" 
                  : "text-charcoal-muted dark:text-soft-silver hover:text-gold"
              )}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back
            </button>
            <button
              onClick={nextStep}
              disabled={!selections[step.id]}
              className={cn(
                "flex items-center px-6 py-2 text-sm font-medium text-white rounded-lg transition-all",
                selections[step.id] 
                  ? "bg-gold hover:bg-gold/90 shadow-md" 
                  : "bg-gray-400 cursor-not-allowed"
              )}
            >
              {currentStep === STEPS.length - 1 ? 'Get Started' : 'Next'}
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
