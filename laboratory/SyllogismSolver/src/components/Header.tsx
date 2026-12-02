import React from 'react';
import { BookOpen, GraduationCap, Sparkles, Trophy, Flame } from 'lucide-react';

export type AppMode = 'guided' | 'advanced';

interface HeaderProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  solvedCount: number;
  streak: number;
  onOpenReference: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  solvedCount,
  streak,
  onOpenReference,
}) => {
  return (
    <header className="border-b border-stone-200 bg-white/90 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Brand Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-900 text-amber-50 flex items-center justify-center shadow-sm shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif-academic text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 leading-none">
              Aristotelian Syllogism Tutor
            </h1>
            <p className="text-xs text-stone-500 mt-0.5">
              Solve any categorical syllogism in 4 steps — no mood or figure memorization required
            </p>
          </div>
        </div>

        {/* Controls & Stats */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Switcher */}
          <div
            className="inline-flex rounded-lg bg-stone-100 p-1 border border-stone-200"
            role="group"
            aria-label="Learning Mode"
          >
            <button
              type="button"
              onClick={() => onModeChange('guided')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                mode === 'guided'
                  ? 'bg-white text-amber-950 shadow-xs border border-stone-200/80'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-700" />
              Guided (4 Steps)
            </button>
            <button
              type="button"
              onClick={() => onModeChange('advanced')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                mode === 'advanced'
                  ? 'bg-white text-amber-950 shadow-xs border border-stone-200/80'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              Advanced Mode
            </button>
          </div>

          {/* Stats Pills */}
          <div className="flex items-center gap-2 text-xs font-medium text-stone-700 bg-stone-100/80 border border-stone-200 px-2.5 py-1.5 rounded-lg">
            <span className="flex items-center gap-1" title="Problems Solved">
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span>{solvedCount}</span>
            </span>
            <span className="text-stone-300">|</span>
            <span className="flex items-center gap-1" title="Current Streak">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              <span>{streak}</span>
            </span>
          </div>

          {/* Reference Guide Button */}
          <button
            type="button"
            onClick={onOpenReference}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            4-Step Cheat Sheet
          </button>
        </div>
      </div>
    </header>
  );
};
