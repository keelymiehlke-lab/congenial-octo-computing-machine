import React from 'react';
import { 
  Compass, 
  BookOpen, 
  Search, 
  MessageCircle, 
  PenTool,
  Film,
  StickyNote,
  User
} from 'lucide-react';
import { cn } from '../utils';

export const COMPANIONS = [
  { id: 'world', icon: Compass, title: 'Biblical World', question: 'Where and when did this happen?' },
  { id: 'story', icon: BookOpen, title: 'Story', question: 'What happened?' },
  { id: 'people', icon: User, title: 'Characters', question: 'Who is in this story?' },
  { id: 'cinematic', icon: Film, title: 'Cinematic', question: 'What might this have looked like?' },
  { id: 'search', icon: Search, title: 'Discovery', question: 'What else connects to this?' },
  { id: 'community', icon: MessageCircle, title: 'Community', question: 'How has God spoken to others?' },
  { id: 'notes', icon: StickyNote, title: 'Notes & Highlights', question: 'What am I learning?' },
  { id: 'journey', icon: PenTool, title: 'Personal Journey', question: 'How is God speaking to me?' },
];

const CompanionDock = ({ activeCompanion, onSelect }) => {
  return (
    <div className="w-16 flex flex-col items-center py-8 gap-8 border-l border-taupe/20 dark:border-soft-white/10 bg-parchment/50 dark:bg-midnight/50 backdrop-blur-sm z-20">
      {COMPANIONS.map((companion) => {
        const Icon = companion.icon;
        const isActive = activeCompanion === companion.id;
        
        return (
          <button
            key={companion.id}
            onClick={() => onSelect(isActive ? null : companion.id)}
            className="group relative flex items-center justify-center"
            title={companion.title}
          >
            <div className={cn(
              "absolute -left-1 w-1 h-8 bg-gold rounded-r-full transition-all duration-300",
              isActive ? "opacity-100 scale-y-100" : "opacity-0 scale-y-0"
            )} />
            <Icon 
              size={24} 
              className={cn(
                "transition-all duration-300",
                isActive 
                  ? "text-gold opacity-100 scale-110" 
                  : "text-charcoal/40 dark:text-soft-white/40 group-hover:text-gold group-hover:opacity-100"
              )} 
            />
            
            {/* Tooltip on hover */}
            <div className="absolute right-full mr-4 px-3 py-1.5 bg-midnight text-soft-white text-[10px] uppercase tracking-widest font-bold rounded shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              {companion.title}
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default CompanionDock;
