import React from 'react';
import { Proposition, SyllogismProblem, TermRole } from '../logic/syllogism';
import { CheckCircle2, XCircle, Shuffle } from 'lucide-react';

interface PremiseDisplayProps {
  problem: SyllogismProblem;
  /** Whether the student has revealed/completed term role identification (Step 1A) */
  showTermRoles: boolean;
  /** Whether the student has revealed/completed term distribution marking (Step 1B) */
  showDistributions: boolean;
  /** Whether the entire problem has been solved */
  isProblemSolved: boolean;
  onNewProblem: () => void;
}

const ROLE_STYLES: Record<
  TermRole,
  { badge: string; highlight: string; label: string; short: string }
> = {
  major: {
    badge: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    highlight: 'bg-indigo-50/90 border-b-2 border-indigo-400 text-indigo-950',
    label: 'Major Term (P)',
    short: 'Major',
  },
  minor: {
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    highlight: 'bg-emerald-50/90 border-b-2 border-emerald-400 text-emerald-950',
    label: 'Minor Term (S)',
    short: 'Minor',
  },
  middle: {
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    highlight: 'bg-amber-50/90 border-b-2 border-amber-400 text-amber-950',
    label: 'Middle Term (M)',
    short: 'Middle',
  },
};

export const PremiseDisplay: React.FC<PremiseDisplayProps> = ({
  problem,
  showTermRoles,
  showDistributions,
  isProblemSolved,
  onNewProblem,
}) => {
  const renderPropositionLine = (prop: Proposition, label: string, isConclusion = false) => {
    const quantWord =
      prop.type === 'A'
        ? 'All'
        : prop.type === 'E'
        ? 'No'
        : 'Some';
    const copula = prop.type === 'O' ? 'are not' : 'are';

    const subjStyle = ROLE_STYLES[prop.subjectRole];
    const predStyle = ROLE_STYLES[prop.predicateRole];

    return (
      <div
        className={`rounded-xl p-4 transition-all ${
          isConclusion
            ? 'bg-emerald-50/70 border-2 border-emerald-300 shadow-xs'
            : 'bg-stone-50/90 border border-stone-200/90'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            {label}
          </span>
          {(showDistributions || isProblemSolved) && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-200/75 text-stone-700">
              Type {prop.type} ({prop.quantity}, {prop.quality})
            </span>
          )}
        </div>

        <div className="font-serif-academic text-xl sm:text-2xl text-stone-900 leading-relaxed flex flex-wrap items-baseline gap-x-2 gap-y-2">
          {isConclusion && (
            <span className="font-bold text-emerald-800 mr-1" title="Therefore">
              ∴
            </span>
          )}
          <span className="font-bold text-stone-800 underline decoration-stone-300 underline-offset-4">
            {quantWord}
          </span>

          {/* Subject Term */}
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span
              className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                showTermRoles || isProblemSolved
                  ? subjStyle.highlight
                  : 'bg-white border border-stone-200 text-stone-900'
              }`}
            >
              {prop.subject}
            </span>
            {(showTermRoles || isProblemSolved) && (
              <span
                className={`font-sans text-[11px] font-semibold px-1.5 py-0.5 rounded border ${subjStyle.badge}`}
              >
                {subjStyle.short}
              </span>
            )}
            {(showDistributions || isProblemSolved) && (
              <span
                className={`font-sans text-[11px] font-bold px-1.5 py-0.5 rounded ${
                  prop.subjectDistributed
                    ? 'bg-rose-100 text-rose-900 border border-rose-300'
                    : 'bg-stone-200/80 text-stone-700 border border-stone-300'
                }`}
              >
                {prop.subjectDistributed ? 'Distributed' : 'Undistributed'}
              </span>
            )}
          </span>

          <span className="font-bold text-stone-800 underline decoration-stone-300 underline-offset-4">
            {copula}
          </span>

          {/* Predicate Term */}
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span
              className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                showTermRoles || isProblemSolved
                  ? predStyle.highlight
                  : 'bg-white border border-stone-200 text-stone-900'
              }`}
            >
              {prop.predicate}
            </span>
            {(showTermRoles || isProblemSolved) && (
              <span
                className={`font-sans text-[11px] font-semibold px-1.5 py-0.5 rounded border ${predStyle.badge}`}
              >
                {predStyle.short}
              </span>
            )}
            {(showDistributions || isProblemSolved) && (
              <span
                className={`font-sans text-[11px] font-bold px-1.5 py-0.5 rounded ${
                  prop.predicateDistributed
                    ? 'bg-rose-100 text-rose-900 border border-rose-300'
                    : 'bg-stone-200/80 text-stone-700 border border-stone-300'
                }`}
              >
                {prop.predicateDistributed ? 'Distributed' : 'Undistributed'}
              </span>
            )}
          </span>
          <span>.</span>
        </div>
      </div>
    );
  };

  return (
    <section className="bg-white rounded-2xl border border-stone-200 shadow-xs p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-100/80 text-amber-900 border border-amber-200">
            Domain: {problem.terms.category}
          </span>
          <span className="text-xs text-stone-500">
            (By convention: Premise 1 = Major Premise, Premise 2 = Minor Premise)
          </span>
        </div>

        <button
          type="button"
          onClick={onNewProblem}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200 transition-colors cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          New Random Syllogism
        </button>
      </div>

      {/* Premises Stack */}
      <div className="space-y-3">
        {renderPropositionLine(problem.majorPremise, 'Premise 1 (Major Premise)')}
        {renderPropositionLine(problem.minorPremise, 'Premise 2 (Minor Premise)')}

        {/* Conclusion Line (revealed when solved) */}
        {isProblemSolved && (
          <div className="pt-2">
            {problem.validity.isValid && problem.conclusion ? (
              <div className="space-y-2">
                {renderPropositionLine(problem.conclusion, 'Valid Conclusion', true)}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    Genuine Aristotelian Syllogism — Classical Mood:{' '}
                    <span className="underline font-bold">{problem.medievalName}</span> (Figure{' '}
                    {problem.figure}: {problem.majorPremise.type}
                    {problem.minorPremise.type}
                    {problem.conclusion.type}-{problem.figure})
                  </span>
                  {problem.switchingTermsStillValid && problem.switchedConclusion && (
                    <span className="text-emerald-800">
                      Note: Switching major &amp; minor terms also yields a valid conclusion (
                      <em>{problem.switchedConclusion.text}</em> — {problem.switchedMedievalName}).
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl p-4 bg-rose-50/80 border-2 border-rose-300 flex items-start gap-3">
                <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-rose-700">
                    Spurious Syllogism (Trap)
                  </div>
                  <div className="font-serif-academic text-xl font-bold text-rose-950 mt-0.5">
                    ∴ No valid conclusion follows from these two premises.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
