import React, { useState, useCallback } from 'react';
import {
  SyllogismProblem,
  generateRandomProblem,
} from './logic/syllogism';
import { Header, AppMode } from './components/Header';
import { PremiseDisplay } from './components/PremiseDisplay';
import { GuidedWalkthrough } from './components/GuidedWalkthrough';
import { AdvancedChallenge } from './components/AdvancedChallenge';
import { ReferenceModal } from './components/ReferenceModal';
import { Filter } from 'lucide-react';

export const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>('guided');
  const [filter, setFilter] = useState<'all' | 'valid-only' | 'traps-only'>('all');
  const [problem, setProblem] = useState<SyllogismProblem>(() =>
    generateRandomProblem(undefined, 'all')
  );
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isProblemSolved, setIsProblemSolved] = useState(false);
  const [showTermRoles, setShowTermRoles] = useState(false);
  const [showDistributions, setShowDistributions] = useState(false);
  const [showFallbackGuided, setShowFallbackGuided] = useState(false);
  const [isReferenceOpen, setIsReferenceOpen] = useState(false);

  const handleNewProblem = useCallback(
    (nextFilter: 'all' | 'valid-only' | 'traps-only' = filter) => {
      const next = generateRandomProblem(problem.terms.category, nextFilter);
      setProblem(next);
      setIsProblemSolved(false);
      setShowTermRoles(false);
      setShowDistributions(false);
      setShowFallbackGuided(false);
    },
    [filter, problem.terms.category]
  );

  const handleSolved = useCallback(() => {
    if (!isProblemSolved) {
      setIsProblemSolved(true);
      setShowTermRoles(true);
      setShowDistributions(true);
      setSolvedCount((c) => c + 1);
      setStreak((s) => s + 1);
    }
  }, [isProblemSolved]);

  const handleTriggerWalkthrough = useCallback(() => {
    setStreak(0);
    setShowFallbackGuided(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-stone-900 flex flex-col">
      <Header
        mode={mode}
        onModeChange={(newMode) => {
          setMode(newMode);
          setShowFallbackGuided(false);
        }}
        solvedCount={solvedCount}
        streak={streak}
        onOpenReference={() => setIsReferenceOpen(true)}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 space-y-6">
        {/* Generator Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-white/80 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-stone-600">
            <Filter className="h-3.5 w-3.5 text-amber-700" />
            <span className="font-medium">Problem Generator Mix:</span>
          </div>
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Mixed (Valid + Traps)' },
                { id: 'valid-only', label: 'Valid Only' },
                { id: 'traps-only', label: 'Spurious Traps Only' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFilter(item.id);
                  handleNewProblem(item.id);
                }}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  filter === item.id
                    ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Premise Card */}
        <PremiseDisplay
          problem={problem}
          showTermRoles={showTermRoles}
          showDistributions={showDistributions}
          isProblemSolved={isProblemSolved}
          onNewProblem={() => handleNewProblem(filter)}
        />

        {/* Active Workspace: Guided vs Advanced */}
        {mode === 'advanced' && !showFallbackGuided ? (
          <AdvancedChallenge
            problem={problem}
            onSolved={handleSolved}
            onTriggerWalkthrough={handleTriggerWalkthrough}
            onNextProblem={() => handleNewProblem(filter)}
          />
        ) : (
          <GuidedWalkthrough
            problem={problem}
            isRemediation={mode === 'advanced' && showFallbackGuided}
            onStep1TermsCompleted={() => setShowTermRoles(true)}
            onStep1DistCompleted={() => setShowDistributions(true)}
            onSolved={handleSolved}
            onNextProblem={() => handleNewProblem(filter)}
          />
        )}
      </main>

      <ReferenceModal
        isOpen={isReferenceOpen}
        onClose={() => setIsReferenceOpen(false)}
      />
    </div>
  );
};

export default App;
