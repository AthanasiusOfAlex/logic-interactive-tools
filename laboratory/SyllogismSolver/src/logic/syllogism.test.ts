import { describe, it, expect } from 'vitest';
import {
  createSyllogismProblem,
  getAll64Specs,
  MEDIEVAL_MOOD_NAMES,
  PropType,
  Figure,
  getConditionDetails,
  getFailedConditionExplanations,
} from './syllogism';

describe('Classical Aristotelian 4-Step Syllogism Engine', () => {
  it('identifies the exact 19 valid Aristotelian moods out of all 64 premise-figure pairs', () => {
    const { validSpecs } = getAll64Specs();
    expect(validSpecs).toHaveLength(19);

    const foundMoodKeys = validSpecs.map((spec) => {
      const problem = createSyllogismProblem(spec.majorType, spec.minorType, spec.figure);
      expect(problem.validity.isValid).toBe(true);
      expect(problem.conclusion).not.toBeNull();
      expect(problem.medievalName).not.toBeNull();
      return `${spec.majorType}${spec.minorType}${problem.conclusion!.type}-${spec.figure}`;
    });

    const expectedMoodKeys = Object.keys(MEDIEVAL_MOOD_NAMES);
    expect(foundMoodKeys.sort()).toEqual(expectedMoodKeys.sort());
  });

  it('catches all 45 invalid premise-figure pairs with at least one failed condition in Step 2', () => {
    const types: PropType[] = ['A', 'E', 'I', 'O'];
    const figures: Figure[] = [1, 2, 3, 4];
    let invalidCount = 0;

    for (const major of types) {
      for (const minor of types) {
        for (const fig of figures) {
          const problem = createSyllogismProblem(major, minor, fig);
          if (!problem.validity.isValid) {
            invalidCount++;
            expect(problem.validity.failedConditions.length).toBeGreaterThan(0);
            expect(problem.conclusion).toBeNull();
          }
        }
      }
    }

    expect(invalidCount).toBe(45);
  });

  it('correctly derives particular conclusions for universal-premise moods (Darapti, Felapton, Bramantip, Fesapo) via minor term distribution', () => {
    // Darapti: AA in Figure 3 -> AAI-3
    const darapti = createSyllogismProblem('A', 'A', 3);
    expect(darapti.medievalName).toBe('Darapti');
    expect(darapti.conclusion?.type).toBe('I');

    // Felapton: EA in Figure 3 -> EAO-3
    const felapton = createSyllogismProblem('E', 'A', 3);
    expect(felapton.medievalName).toBe('Felapton');
    expect(felapton.conclusion?.type).toBe('O');

    // Bramantip: AA in Figure 4 -> AAI-4
    const bramantip = createSyllogismProblem('A', 'A', 4);
    expect(bramantip.medievalName).toBe('Bramantip');
    expect(bramantip.conclusion?.type).toBe('I');

    // Fesapo: EA in Figure 4 -> EAO-4
    const fesapo = createSyllogismProblem('E', 'A', 4);
    expect(fesapo.medievalName).toBe('Fesapo');
    expect(fesapo.conclusion?.type).toBe('O');
  });

  it('detects when switching major and minor terms still yields a valid conclusion', () => {
    // Barbara (AAA-1): if major & minor are switched, becomes Bramantip (AAI-4) -> still valid!
    const barbara = createSyllogismProblem('A', 'A', 1);
    expect(barbara.medievalName).toBe('Barbara');
    expect(barbara.switchingTermsStillValid).toBe(true);
    expect(barbara.switchedMedievalName).toBe('Bramantip');

    // Celarent (EAE-1): if major & minor are switched, major premise becomes A (S a M -> P' a M)
    // and minor premise becomes E (M e P -> M e S'), which is Camenes (AEE-4) -> still valid!
    const celarent = createSyllogismProblem('E', 'A', 1);
    expect(celarent.medievalName).toBe('Celarent');
    expect(celarent.switchingTermsStillValid).toBe(true);
    expect(celarent.switchedMedievalName).toBe('Camenes');

    // Ferio (EIO-1): if major & minor are switched, major premise becomes I -> Illicit Major!
    const ferio = createSyllogismProblem('E', 'I', 1);
    expect(ferio.medievalName).toBe('Ferio');
    expect(ferio.switchingTermsStillValid).toBe(false);
    expect(ferio.switchedConclusion).toBeNull();
  });

  it('validates the Condition 4 shortcut: Undistributed Major + Negative premise => Illicit Major failure', () => {
    // Example: AEE in Figure 1
    // Premise 1 (A): All M are P. (P is predicate of A -> UNDISTRIBUTED)
    // Premise 2 (E): No S are M. (Negative premise!)
    // Negative premise forces negative conclusion (Step 4), which would distribute P.
    // Major term P is undistributed in Premise 1 -> Illicit Major!
    const fig1_A_E = createSyllogismProblem('A', 'E', 1);
    expect(fig1_A_E.validity.noIllicitExtreme).toBe(false);
    expect(fig1_A_E.validity.failedConditions).toContain('noIllicitExtreme');

    const explanations = getFailedConditionExplanations(fig1_A_E);
    expect(explanations.some((e) => e.includes('Illicit Major'))).toBe(true);

    const details = getConditionDetails(fig1_A_E);
    const cond4 = details.find((d) => d.number === 4);
    expect(cond4?.passed).toBe(false);
    expect(cond4?.ruleShortcut).toContain('Undistributed Major term + Negative premise');

    // Conversely: In Figure 2, AEE (Camestres) has Major Premise = P a M (P is subject of A -> DISTRIBUTED!).
    // Even though Premise 2 is negative (S e M), Major term P IS distributed in Premise 1.
    // Thus Condition 4 PASSES!
    const camestres = createSyllogismProblem('A', 'E', 2);
    expect(camestres.medievalName).toBe('Camestres');
    expect(camestres.validity.noIllicitExtreme).toBe(true);
    expect(camestres.validity.isValid).toBe(true);

    // Also: If premises are affirmative (e.g. Barbara AAA-1 or Darii AII-1),
    // conclusion is affirmative, so Major term is undistributed in conclusion.
    // Condition 4 MUST pass regardless of Major term distribution in Premise 1.
    const barbara = createSyllogismProblem('A', 'A', 1);
    expect(barbara.validity.noIllicitExtreme).toBe(true);
    const darii = createSyllogismProblem('A', 'I', 1);
    expect(darii.validity.noIllicitExtreme).toBe(true);
  });

  it('demonstrates that Illicit Minor is impossible by construction across all 64 premise-figure pairs', () => {
    const types: PropType[] = ['A', 'E', 'I', 'O'];
    const figures: Figure[] = [1, 2, 3, 4];

    for (const major of types) {
      for (const minor of types) {
        for (const fig of figures) {
          const problem = createSyllogismProblem(major, minor, fig);
          if (problem.conclusion) {
            // Check if minor term is distributed in conclusion:
            // The minor term is the subject of the conclusion.
            // The subject is distributed iff conclusion is universal (A or E).
            const minorDistInConclusion = problem.conclusion.subjectDistributed;
            const minorDistInPremise =
              problem.minorPremise.subjectRole === 'minor'
                ? problem.minorPremise.subjectDistributed
                : problem.minorPremise.predicateDistributed;

            // Illicit minor would mean: distributed in conclusion BUT undistributed in premise.
            const isIllicitMinor = minorDistInConclusion && !minorDistInPremise;
            expect(isIllicitMinor).toBe(false);
          }
        }
      }
    }
  });
});
