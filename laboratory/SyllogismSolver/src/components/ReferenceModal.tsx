import React from 'react';
import { X, BookOpen, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReferenceModal: React.FC<ReferenceModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-6 w-6 text-amber-700" />
            <h2 className="font-serif text-xl font-bold text-stone-900">
              The 4-Step Method Reference Guide
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800"
            aria-label="Close reference guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6 text-sm text-stone-700">
          {/* Distribution Cheat Sheet */}
          <section>
            <h3 className="font-serif text-base font-bold text-stone-900">
              Term Distribution in the 4 Categorical Propositions
            </h3>
            <p className="mt-1 text-stone-600">
              A term is <strong>distributed (D)</strong> if the proposition refers to <em>all</em> members of that class, and <strong>undistributed (U)</strong> if it refers only to <em>some</em>.
            </p>
            <div className="mt-3 overflow-hidden rounded-xl border border-stone-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-stone-100 text-stone-800">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Type</th>
                    <th className="px-3 py-2 font-semibold">Form</th>
                    <th className="px-3 py-2 font-semibold">Subject</th>
                    <th className="px-3 py-2 font-semibold">Predicate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  <tr>
                    <td className="px-3 py-2 font-bold text-amber-800">A (Universal Aff.)</td>
                    <td className="px-3 py-2">All S are P</td>
                    <td className="px-3 py-2 font-semibold text-emerald-700">Distributed</td>
                    <td className="px-3 py-2 font-semibold text-rose-700">Undistributed *</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-bold text-amber-800">E (Universal Neg.)</td>
                    <td className="px-3 py-2">No S are P</td>
                    <td className="px-3 py-2 font-semibold text-emerald-700">Distributed</td>
                    <td className="px-3 py-2 font-semibold text-emerald-700">Distributed</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-bold text-amber-800">I (Particular Aff.)</td>
                    <td className="px-3 py-2">Some S are P</td>
                    <td className="px-3 py-2 text-stone-600">Undistributed</td>
                    <td className="px-3 py-2 text-stone-600">Undistributed</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-bold text-amber-800">O (Particular Neg.)</td>
                    <td className="px-3 py-2">Some S are not P</td>
                    <td className="px-3 py-2 text-stone-600">Undistributed</td>
                    <td className="px-3 py-2 font-semibold text-emerald-700">Distributed</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="mt-2 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900 border border-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
              <span>
                <strong>* Watch out for Universal Affirmative (A) predicates!</strong> In &ldquo;All dogs are mammals,&rdquo; we only refer to <em>some</em> mammals. Universal subjects and negative predicates are distributed; everything else is undistributed.
              </span>
            </div>
          </section>

          {/* The 4 Steps */}
          <section className="space-y-3">
            <h3 className="font-serif text-base font-bold text-stone-900">
              Solving Any Syllogism in 4 Steps
            </h3>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-2.5">
              <div>
                <span className="font-bold text-stone-900">Step 1: Identify the Three Terms.</span>{' '}
                The <strong>Middle term (M)</strong> appears in both premises. By convention, the first premise is the <strong>Major Premise</strong> (containing the <strong>Major term, P</strong>, which becomes the predicate of the conclusion) and the second is the <strong>Minor Premise</strong> (containing the <strong>Minor term, S</strong>, which becomes the subject of the conclusion).
              </div>
              <div>
                <span className="font-bold text-stone-900">Step 2: Check the 4 Validity Conditions.</span>
                <ul className="mt-1 ml-5 list-disc space-y-1.5 text-stone-700">
                  <li><strong>1. At most one negative premise</strong> (no Exclusive Premises).</li>
                  <li><strong>2. At most one particular premise</strong> (no Particular Premises fallacy).</li>
                  <li><strong>3. Middle term distributed at least once</strong> (no Undistributed Middle).</li>
                  <li>
                    <strong>4. Shortcut: No Illicit Major:</strong>
                    <div className="mt-1 rounded-lg border border-amber-200 bg-amber-50/70 p-2 text-xs text-stone-800 space-y-1">
                      <p>
                        <strong>Why Illicit Minor is impossible:</strong> In this 4-step method, Step 3 derives the conclusion&apos;s quantity directly from the Minor term&apos;s distribution. If the Minor term is undistributed, the conclusion is made particular, meaning its subject remains undistributed. Thus, an Illicit Minor can never happen!
                      </p>
                      <p>
                        <strong>The Shortcut for the Major term:</strong> The Major term is the predicate of the conclusion. A predicate is distributed <em>only</em> in negative propositions (Step 4). Therefore, an Illicit Major happens <em>if and only if</em> the Major term is undistributed in Premise 1 AND there is a negative premise!
                      </p>
                      <div className="rounded bg-white p-1.5 font-mono text-[11px] font-semibold text-amber-950 border border-amber-300">
                        Undistributed Major + Negative premise &rarr; Invalid (Illicit Major)
                        <br />
                        Otherwise &rarr; Condition 4 Passes!
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
              <div>
                <span className="font-bold text-stone-900">Step 3: Determine the Quantity of the Conclusion.</span>{' '}
                The quantity follows the <strong>Minor term</strong> in the minor premise: if the Minor term is <em>distributed</em>, the conclusion is <strong>Universal</strong>; if <em>undistributed</em>, the conclusion must be <strong>Particular</strong>. <em>(By doing this, Illicit Minor is impossible by construction.)</em>
              </div>
              <div>
                <span className="font-bold text-stone-900">Step 4: Determine the Quality of the Conclusion.</span>{' '}
                If there is one negative premise, the conclusion is <strong>Negative</strong>; if both premises are affirmative, the conclusion is <strong>Affirmative</strong>. <em>(Because a negative conclusion distributes the Major predicate, an undistributed Major term cannot tolerate a negative premise.)</em>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-6 flex justify-end border-t border-stone-200 pt-4">
          <button
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
          >
            <CheckCircle2 className="h-4 w-4" />
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
