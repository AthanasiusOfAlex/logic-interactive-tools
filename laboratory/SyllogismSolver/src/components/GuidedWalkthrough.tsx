import React, { useState, useEffect, useMemo } from 'react';
import {
  SyllogismProblem,
  TermRole,
  Quantity,
  Quality,
  getFailedConditionExplanations,
} from '../logic/syllogism';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  Award,
  Sparkles,
} from 'lucide-react';

interface GuidedWalkthroughProps {
  problem: SyllogismProblem;
  isRemediation?: boolean;
  onStep1TermsCompleted: () => void;
  onStep1DistCompleted: () => void;
  onSolved: () => void;
  onNextProblem: () => void;
}

export const GuidedWalkthrough: React.FC<GuidedWalkthroughProps> = ({
  problem,
  isRemediation = false,
  onStep1TermsCompleted,
  onStep1DistCompleted,
  onSolved,
  onNextProblem,
}) => {
  // Shuffle the 3 terms once per problem so the student identifies their roles
  const shuffledTerms = useMemo(() => {
    const list = [
      { name: problem.terms.major, actualRole: 'major' as TermRole },
      { name: problem.terms.minor, actualRole: 'minor' as TermRole },
      { name: problem.terms.middle, actualRole: 'middle' as TermRole },
    ];
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [problem.id, problem.terms]);

  // Step 1A state: role selection per term name
  const [termGuesses, setTermGuesses] = useState<Record<string, TermRole | ''>>({});
  const [step1ADone, setStep1ADone] = useState(false);
  const [step1AError, setStep1AError] = useState<string | null>(null);

  // Step 1B state: distribution of MajSubj, MajPred, MinSubj, MinPred
  const [distGuesses, setDistGuesses] = useState<{
    majSubj: boolean | null;
    majPred: boolean | null;
    minSubj: boolean | null;
    minPred: boolean | null;
  }>({ majSubj: null, majPred: null, minSubj: null, minPred: null });
  const [step1BDone, setStep1BDone] = useState(false);
  const [step1BError, setStep1BError] = useState<string | null>(null);

  // Step 2 state: 4 conditions (true = Passes, false = Violated)
  const [condGuesses, setCondGuesses] = useState<{
    c1: boolean | null;
    c2: boolean | null;
    c3: boolean | null;
    c4: boolean | null;
  }>({ c1: null, c2: null, c3: null, c4: null });
  const [step2Done, setStep2Done] = useState(false);
  const [step2Error, setStep2Error] = useState<string | null>(null);

  // Step 3 state: Quantity
  const [quantityGuess, setQuantityGuess] = useState<Quantity | null>(null);
  const [step3Done, setStep3Done] = useState(false);
  const [step3Error, setStep3Error] = useState<string | null>(null);

  // Step 4 state: Quality
  const [qualityGuess, setQualityGuess] = useState<Quality | null>(null);
  const [step4Done, setStep4Done] = useState(false);
  const [step4Error, setStep4Error] = useState<string | null>(null);

  useEffect(() => {
    setTermGuesses({});
    setStep1ADone(false);
    setStep1AError(null);
    setDistGuesses({ majSubj: null, majPred: null, minSubj: null, minPred: null });
    setStep1BDone(false);
    setStep1BError(null);
    setCondGuesses({ c1: null, c2: null, c3: null, c4: null });
    setStep2Done(false);
    setStep2Error(null);
    setQuantityGuess(null);
    setStep3Done(false);
    setStep3Error(null);
    setQualityGuess(null);
    setStep4Done(false);
    setStep4Error(null);
  }, [problem.id]);

  // Verify Step 1A
  const verifyStep1A = () => {
    for (const item of shuffledTerms) {
      if (termGuesses[item.name] !== item.actualRole) {
        setStep1AError(
          `Check "${item.name}": Remember that the Middle term appears in both premises, the Major term appears in Premise 1, and the Minor term appears in Premise 2.`
        );
        return;
      }
    }
    setStep1AError(null);
    setStep1ADone(true);
    onStep1TermsCompleted();
  };

  // Verify Step 1B
  const verifyStep1B = () => {
    const { majorPremise, minorPremise } = problem;
    if (
      distGuesses.majSubj !== majorPremise.subjectDistributed ||
      distGuesses.majPred !== majorPremise.predicateDistributed ||
      distGuesses.minSubj !== minorPremise.subjectDistributed ||
      distGuesses.minPred !== minorPremise.predicateDistributed
    ) {
      setStep1BError(
        'One or more distribution markings are inaccurate. Remember: Universal subjects (All/No) and Negative predicates (No/Some...not) are Distributed. Universal Affirmative ("All S are P") has an UNDISTRIBUTED predicate!'
      );
      return;
    }
    setStep1BError(null);
    setStep1BDone(true);
    onStep1DistCompleted();
  };

  // Verify Step 2
  const verifyStep2 = () => {
    const v = problem.validity;
    if (condGuesses.c1 !== v.atMostOneNegative) {
      setStep2Error(
        'Check Condition 1: At most one negative premise. Count how many premises are negative (E or O)!'
      );
      return;
    }
    if (condGuesses.c2 !== v.atMostOneParticular) {
      setStep2Error(
        'Check Condition 2: At most one particular premise. Count how many premises are particular (I or O)!'
      );
      return;
    }
    if (condGuesses.c3 !== v.middleDistributed) {
      setStep2Error(
        `Check Condition 3: The middle term ("${problem.terms.middle}") must be distributed at least once. Recheck your distribution markings above!`
      );
      return;
    }
    if (condGuesses.c4 !== v.noIllicitExtreme) {
      setStep2Error(
        `Check Condition 4: Use the shortcut! Check the Major term ("${problem.terms.major}"): if it is undistributed in Premise 1 AND there is a negative premise, Condition 4 is Violated (Illicit Major). Otherwise, it Passes! (Illicit Minor is impossible because Step 3 sets conclusion quantity directly from the minor term.)`
      );
      return;
    }
    setStep2Error(null);
    setStep2Done(true);
    if (!v.isValid) {
      onSolved();
    }
  };

  // Verify Step 3
  const verifyStep3 = () => {
    if (!problem.conclusion) return;
    if (quantityGuess !== problem.conclusion.quantity) {
      setStep3Error(
        problem.conclusion.quantity === 'particular'
          ? 'The conclusion must be Particular! Either the minor term is undistributed in the minor premise, or a particular premise forces the conclusion to be particular.'
          : 'Because both premises are universal and the minor term is distributed, the conclusion is Universal.'
      );
      return;
    }
    setStep3Error(null);
    setStep3Done(true);
  };

  // Verify Step 4
  const verifyStep4 = () => {
    if (!problem.conclusion) return;
    if (qualityGuess !== problem.conclusion.quality) {
      setStep4Error(
        problem.conclusion.quality === 'negative'
          ? 'One of the premises is negative, so the conclusion must be Negative.'
          : 'Neither premise is negative, so the conclusion must be Affirmative.'
      );
      return;
    }
    setStep4Error(null);
    setStep4Done(true);
    onSolved();
  };

  return (
    <div className="space-y-5">
      {isRemediation && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-center gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            <strong>Guided Walkthrough Activated:</strong> Let&apos;s break this syllogism down step by step using the 4-Step Method.
          </span>
        </div>
      )}

      {/* STEP 1: IDENTIFY TERMS & DISTRIBUTION */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-base font-bold text-stone-900">
            Step 1: Identify the Three Terms &amp; Their Distribution
          </h3>
          {step1BDone && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Complete
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-stone-600">
          Find the <strong>Middle</strong> term (in both premises), the <strong>Major</strong> term (in Premise 1), and the <strong>Minor</strong> term (in Premise 2).
        </p>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {shuffledTerms.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-stone-200 bg-stone-50 p-3"
            >
              <div className="font-serif text-sm font-bold text-stone-900">
                &ldquo;{item.name}&rdquo;
              </div>
              <select
                disabled={step1ADone}
                value={termGuesses[item.name] || ''}
                onChange={(e) =>
                  setTermGuesses((prev) => ({
                    ...prev,
                    [item.name]: e.target.value as TermRole,
                  }))
                }
                className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-800"
              >
                <option value="">Select role...</option>
                <option value="middle">Middle Term (M)</option>
                <option value="major">Major Term (P — Premise 1)</option>
                <option value="minor">Minor Term (S — Premise 2)</option>
              </select>
            </div>
          ))}
        </div>

        {step1AError && (
          <p className="mt-2.5 text-xs font-medium text-rose-700">{step1AError}</p>
        )}

        {!step1ADone && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={verifyStep1A}
              className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
            >
              Check Terms
            </button>
          </div>
        )}

        {/* Step 1B: Term Distribution */}
        {step1ADone && (
          <div className="mt-5 border-t border-stone-200 pt-4">
            <h4 className="font-serif text-sm font-bold text-stone-900">
              Step 1B: Mark Term Distribution in Each Premise
            </h4>
            <p className="mt-0.5 text-xs text-stone-600">
              Careful with Universal Affirmative (<strong>All X are Y</strong>) premises: their subject is <em>Distributed</em>, but their predicate is <strong>Undistributed</strong>!
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                {
                  title: `Premise 1 (${problem.majorPremise.type}): ${problem.majorPremise.text}`,
                  subjLabel: `Subject (${problem.majorPremise.subject})`,
                  predLabel: `Predicate (${problem.majorPremise.predicate})`,
                  subjKey: 'majSubj' as const,
                  predKey: 'majPred' as const,
                },
                {
                  title: `Premise 2 (${problem.minorPremise.type}): ${problem.minorPremise.text}`,
                  subjLabel: `Subject (${problem.minorPremise.subject})`,
                  predLabel: `Predicate (${problem.minorPremise.predicate})`,
                  subjKey: 'minSubj' as const,
                  predKey: 'minPred' as const,
                },
              ].map((p) => (
                <div
                  key={p.title}
                  className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-2"
                >
                  <div className="font-serif text-xs font-bold text-stone-800">
                    {p.title}
                  </div>
                  {[
                    { label: p.subjLabel, key: p.subjKey },
                    { label: p.predLabel, key: p.predKey },
                  ].map((slot) => (
                    <div
                      key={slot.key}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-stone-700 font-medium">{slot.label}:</span>
                      <div className="flex gap-1">
                        {[
                          { val: true, text: 'Distributed' },
                          { val: false, text: 'Undistributed' },
                        ].map((btn) => (
                          <button
                            key={btn.text}
                            type="button"
                            disabled={step1BDone}
                            onClick={() =>
                              setDistGuesses((prev) => ({
                                ...prev,
                                [slot.key]: btn.val,
                              }))
                            }
                            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                              distGuesses[slot.key] === btn.val
                                ? 'bg-amber-700 text-white'
                                : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                            }`}
                          >
                            {btn.text}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {step1BError && (
              <p className="mt-2.5 text-xs font-medium text-rose-700">{step1BError}</p>
            )}

            {!step1BDone && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={verifyStep1B}
                  className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
                >
                  Check Distributions
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* STEP 2: THE 4 VALIDITY CONDITIONS */}
      {step1BDone && (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-stone-900">
              Step 2: Test the 4 Validity Conditions
            </h3>
            {step2Done && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Complete
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-stone-600">
            Verify whether the two premises satisfy all four rules required for a genuine syllogism.
          </p>

          <div className="mt-3 space-y-2">
            {[
              {
                key: 'c1' as const,
                title: '1. At most one negative premise',
                sub: 'No Exclusive Premises: at least one premise must be affirmative.',
                isShortcut: false,
              },
              {
                key: 'c2' as const,
                title: '2. At most one particular premise',
                sub: 'No Particular Premises fallacy: at least one premise must be universal.',
                isShortcut: false,
              },
              {
                key: 'c3' as const,
                title: '3. Middle term distributed at least once',
                sub: 'No Undistributed Middle: the middle term must be distributed in Premise 1 or Premise 2.',
                isShortcut: false,
              },
              {
                key: 'c4' as const,
                title: '4. Shortcut: No Illicit Major',
                sub: 'Undistributed Major + Negative premise = Violated (Illicit Major)! Otherwise passes. (Illicit Minor is impossible because Step 3 sets conclusion quantity directly from the minor term.)',
                isShortcut: true,
              },
            ].map((rule) => (
              <div
                key={rule.key}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-xs transition ${
                  rule.isShortcut
                    ? 'border-amber-200 bg-amber-50/50'
                    : 'border-stone-200 bg-stone-50'
                }`}
              >
                <div className="flex-1 min-w-[240px]">
                  <div className="flex items-center gap-1.5 font-semibold text-stone-900">
                    {rule.title}
                    {rule.isShortcut && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-200/80 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 uppercase tracking-wide">
                        <Sparkles className="h-3 w-3" />
                        Shortcut
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-stone-600 leading-snug">
                    {rule.sub}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {[
                    { val: true, text: 'Passes' },
                    { val: false, text: 'Violated' },
                  ].map((opt) => (
                    <button
                      key={opt.text}
                      type="button"
                      disabled={step2Done}
                      onClick={() =>
                        setCondGuesses((prev) => ({ ...prev, [rule.key]: opt.val }))
                      }
                      className={`rounded-lg px-3 py-1 font-semibold transition ${
                        condGuesses[rule.key] === opt.val
                          ? opt.val
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'bg-rose-700 text-white shadow-xs'
                          : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {step2Error && (
            <p className="mt-2.5 text-xs font-medium text-rose-700">{step2Error}</p>
          )}

          {!step2Done && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={verifyStep2}
                className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
              >
                Verify 4 Conditions
              </button>
            </div>
          )}

          {/* Spurious Syllogism Caught Banner */}
          {step2Done && !problem.validity.isValid && (
            <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 shrink-0 text-amber-800 mt-0.5" />
                <div>
                  <h4 className="font-serif text-sm font-bold text-amber-950">
                    Spurious Syllogism Identified! No Valid Conclusion Follows.
                  </h4>
                  <ul className="mt-1.5 list-disc pl-4 text-xs text-amber-900 space-y-1">
                    {getFailedConditionExplanations(problem).map((explanation, i) => (
                      <li key={i}>{explanation}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={onNextProblem}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-800 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-900"
                  >
                    Next Syllogism
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* STEP 3: QUANTITY OF THE CONCLUSION */}
      {step2Done && problem.validity.isValid && (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-stone-900">
              Step 3: Determine the Quantity of the Conclusion
            </h3>
            {step3Done && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Complete
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-stone-600">
            The quantity follows the <strong>Minor term ({problem.terms.minor})</strong>: if the minor term is distributed in the minor premise, the conclusion is <strong>Universal</strong>; if undistributed, it is <strong>Particular</strong>. <em>(This rule is why Illicit Minor is impossible in this method!)</em>
          </p>

          <div className="mt-3 flex gap-2.5">
            {(['universal', 'particular'] as Quantity[]).map((q) => (
              <button
                key={q}
                type="button"
                disabled={step3Done}
                onClick={() => setQuantityGuess(q)}
                className={`flex-1 rounded-xl border p-3 text-xs font-bold capitalize transition ${
                  quantityGuess === q
                    ? 'border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-500/20'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                {q} ({q === 'universal' ? 'All / No' : 'Some'})
              </button>
            ))}
          </div>

          {step3Error && (
            <p className="mt-2.5 text-xs font-medium text-rose-700">{step3Error}</p>
          )}

          {!step3Done && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                disabled={!quantityGuess}
                onClick={verifyStep3}
                className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-40"
              >
                Confirm Quantity
              </button>
            </div>
          )}
        </section>
      )}

      {/* STEP 4: QUALITY OF THE CONCLUSION */}
      {step3Done && problem.validity.isValid && problem.conclusion && (
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-stone-900">
              Step 4: Determine the Quality of the Conclusion
            </h3>
            {step4Done && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Complete
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-stone-600">
            The syllogism has at most one negative premise: if there is one, the conclusion is <strong>Negative</strong>; if not, it is <strong>Affirmative</strong>. <em>(A negative conclusion distributes the Major predicate, which is why an undistributed Major term cannot tolerate a negative premise!)</em>
          </p>

          <div className="mt-3 flex gap-2.5">
            {(['affirmative', 'negative'] as Quality[]).map((qual) => (
              <button
                key={qual}
                type="button"
                disabled={step4Done}
                onClick={() => setQualityGuess(qual)}
                className={`flex-1 rounded-xl border p-3 text-xs font-bold capitalize transition ${
                  qualityGuess === qual
                    ? 'border-amber-600 bg-amber-50 text-amber-950 ring-2 ring-amber-500/20'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                {qual}
              </button>
            ))}
          </div>

          {step4Error && (
            <p className="mt-2.5 text-xs font-medium text-rose-700">{step4Error}</p>
          )}

          {!step4Done && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                disabled={!qualityGuess}
                onClick={verifyStep4}
                className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-40"
              >
                Confirm Quality &amp; Complete
              </button>
            </div>
          )}

          {step4Done && (
            <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4">
              <div className="flex items-start gap-3">
                <Award className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" />
                <div>
                  <h4 className="font-serif text-base font-bold text-emerald-950">
                    Therefore: &ldquo;{problem.conclusion.text}&rdquo;
                  </h4>
                  <p className="mt-1 text-xs text-emerald-900">
                    Type <strong>{problem.conclusion.type}</strong> ({problem.conclusion.quantity}{' '}
                    {problem.conclusion.quality}) — Figure {problem.figure}
                    {problem.medievalName ? `, classical mood ${problem.medievalName}` : ''}.
                  </p>
                  {problem.switchingTermsStillValid && problem.switchedConclusion && (
                    <p className="mt-2 rounded-lg bg-emerald-100/80 p-2.5 text-xs text-emerald-950">
                      <strong>Bonus Insight:</strong> In this syllogism, switching the major and minor terms also yields a valid conclusion: <em>&ldquo;{problem.switchedConclusion.text}&rdquo;</em>
                      {problem.switchedMedievalName ? ` (${problem.switchedMedievalName})` : ''}.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={onNextProblem}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
                  >
                    Next Syllogism
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
