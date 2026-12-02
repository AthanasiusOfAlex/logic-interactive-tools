import React, { useState, useEffect } from 'react';
import {
  SyllogismProblem,
  PropType,
  formatPropositionText,
  getFailedConditionExplanations,
} from '../logic/syllogism';
import { CheckCircle2, XCircle, HelpCircle, ArrowRight, Sparkles } from 'lucide-react';

interface AdvancedChallengeProps {
  problem: SyllogismProblem;
  onSolved: () => void;
  onTriggerWalkthrough: () => void;
  onNextProblem: () => void;
}

type AnswerOption = PropType | 'INVALID';

export const AdvancedChallenge: React.FC<AdvancedChallengeProps> = ({
  problem,
  onSolved,
  onTriggerWalkthrough,
  onNextProblem,
}) => {
  const [selected, setSelected] = useState<AnswerOption | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => {
    setSelected(null);
    setSubmitted(false);
    setIsCorrect(false);
  }, [problem.id]);

  const options: { value: AnswerOption; label: string; badge: string }[] = [
    {
      value: 'A',
      badge: 'A (Universal Affirmative)',
      label: formatPropositionText('A', problem.terms.minor, problem.terms.major),
    },
    {
      value: 'E',
      badge: 'E (Universal Negative)',
      label: formatPropositionText('E', problem.terms.minor, problem.terms.major),
    },
    {
      value: 'I',
      badge: 'I (Particular Affirmative)',
      label: formatPropositionText('I', problem.terms.minor, problem.terms.major),
    },
    {
      value: 'O',
      badge: 'O (Particular Negative)',
      label: formatPropositionText('O', problem.terms.minor, problem.terms.major),
    },
    {
      value: 'INVALID',
      badge: 'Spurious / Fallacy',
      label: 'No valid conclusion follows from these two premises.',
    },
  ];

  const handleSubmit = () => {
    if (!selected || submitted) return;
    const expected: AnswerOption = problem.validity.isValid && problem.conclusion
      ? problem.conclusion.type
      : 'INVALID';
    const correct = selected === expected;
    setSubmitted(true);
    setIsCorrect(correct);
    if (correct) {
      onSolved();
    }
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between border-b border-stone-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
            <Sparkles className="h-3.5 w-3.5" />
            Advanced Challenge Mode
          </span>
          <h2 className="mt-1.5 font-serif text-lg font-bold text-stone-900">
            What conclusion follows from these premises?
          </h2>
          <p className="text-xs text-stone-600">
            By convention, Premise 1 is the Major premise (predicate = <strong>{problem.terms.major}</strong>) and Premise 2 is the Minor premise (subject = <strong>{problem.terms.minor}</strong>).
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {options.map((opt) => {
          const active = selected === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={submitted && isCorrect}
              onClick={() => {
                setSelected(opt.value);
                if (submitted && !isCorrect) setSubmitted(false);
              }}
              className={`w-full rounded-xl border p-3.5 text-left transition ${
                active
                  ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-500/20'
                  : 'border-stone-200 bg-stone-50/50 hover:border-stone-300 hover:bg-stone-100/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-serif text-base font-semibold text-stone-900">
                  {opt.label}
                </span>
                <span className="rounded-md bg-stone-200/80 px-2 py-0.5 text-xs font-medium text-stone-700">
                  {opt.badge}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {!submitted && (
        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={onTriggerWalkthrough}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-amber-800"
          >
            <HelpCircle className="h-4 w-4" />
            Not sure? Switch to Guided 4-Step Walkthrough
          </button>
          <button
            type="button"
            disabled={!selected}
            onClick={handleSubmit}
            className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Submit Answer
          </button>
        </div>
      )}

      {submitted && isCorrect && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-serif text-base font-bold text-emerald-950">
                Correct!
                {problem.medievalName ? ` (${problem.medievalName} — Figure ${problem.figure})` : ''}
              </h3>
              <p className="mt-1 text-sm text-emerald-900">
                {problem.validity.isValid && problem.conclusion
                  ? `Therefore, ${problem.conclusion.text}`
                  : `This premise pair is invalid: ${getFailedConditionExplanations(problem).join(' ')}`}
              </p>
              {problem.switchingTermsStillValid && problem.switchedConclusion && (
                <p className="mt-2 rounded-lg bg-emerald-100/80 p-2.5 text-xs text-emerald-950">
                  <strong>Note on switching terms:</strong> In this special case, switching the major and minor terms also yields a valid conclusion: <em>&ldquo;{problem.switchedConclusion.text}&rdquo;</em>
                  {problem.switchedMedievalName ? ` (${problem.switchedMedievalName})` : ''}.
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onNextProblem}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
                >
                  Next Syllogism
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onTriggerWalkthrough}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                >
                  Review 4-Step Proof
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {submitted && !isCorrect && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4">
          <div className="flex items-start gap-3">
            <XCircle className="h-5 w-5 shrink-0 text-rose-700 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-serif text-base font-bold text-rose-950">
                Not quite right! Let&apos;s solve it with the 4-Step Method.
              </h3>
              <p className="mt-1 text-sm text-rose-900">
                Walk through the 4 steps below to identify the terms, check the 4 validity rules, and derive the exact conclusion.
              </p>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={onTriggerWalkthrough}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-800 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-900"
                >
                  Launch 4-Step Guided Help
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
