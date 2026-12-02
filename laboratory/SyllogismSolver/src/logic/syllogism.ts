import { TERM_BANK, TermTriple } from './termBank';

export type PropType = 'A' | 'E' | 'I' | 'O';
export type Quantity = 'universal' | 'particular';
export type Quality = 'affirmative' | 'negative';
export type Figure = 1 | 2 | 3 | 4;
export type TermRole = 'major' | 'minor' | 'middle';

export interface Proposition {
  type: PropType;
  quantity: Quantity;
  quality: Quality;
  subject: string;
  predicate: string;
  subjectRole: TermRole;
  predicateRole: TermRole;
  subjectDistributed: boolean;
  predicateDistributed: boolean;
  text: string;
}

export interface ValidityCheck {
  /** Condition 1: At most one negative premise (no Exclusive Premises) */
  atMostOneNegative: boolean;
  /** Condition 2: At most one particular premise (no Particular Premises fallacy) */
  atMostOneParticular: boolean;
  /** Condition 3: Middle term must be distributed at least once (no Undistributed Middle) */
  middleDistributed: boolean;
  /**
   * Condition 4: No extreme term may be distributed in the conclusion if it was
   * undistributed in its premise (no Illicit Major / Illicit Minor).
   *
   * KEY INSIGHT & SHORTCUT:
   * 1. Illicit Minor is impossible by construction in this 4-step method:
   *    Step 3 derives the conclusion's quantity directly from the minor term's
   *    distribution. If the minor term is undistributed in the premise, the conclusion
   *    is particular, ensuring its subject is never distributed in the conclusion.
   * 2. Illicit Major can only occur if the conclusion is negative (which distributes
   *    its predicate, the Major term). By Step 4, the conclusion is negative iff there
   *    is a negative premise.
   *
   * SHORTCUT RULE:
   * Undistributed Major term + Presence of a negative premise => INVALID (Illicit Major).
   * Otherwise, Condition 4 passes!
   */
  noIllicitExtreme: boolean;
  isValid: boolean;
  failedConditions: ('atMostOneNegative' | 'atMostOneParticular' | 'middleDistributed' | 'noIllicitExtreme')[];
}

export interface SyllogismProblem {
  id: string;
  figure: Figure;
  majorPremise: Proposition;
  minorPremise: Proposition;
  terms: {
    major: string;
    minor: string;
    middle: string;
    category: string;
  };
  validity: ValidityCheck;
  /** Present if and only if validity.isValid is true */
  conclusion: Proposition | null;
  /** Classical medieval mood name, e.g., "Barbara", "Celarent", "Bocardo" */
  medievalName: string | null;
  /**
   * Whether switching the major and minor terms (treating Premise 2's extreme as Major
   * and Premise 1's extreme as Minor) ALSO yields a valid Aristotelian conclusion.
   */
  switchingTermsStillValid: boolean;
  switchedConclusion: Proposition | null;
  switchedMedievalName: string | null;
}

export const PROP_META: Record<
  PropType,
  {
    quantity: Quantity;
    quality: Quality;
    subjectDistributed: boolean;
    predicateDistributed: boolean;
    label: string;
  }
> = {
  A: {
    quantity: 'universal',
    quality: 'affirmative',
    subjectDistributed: true,
    predicateDistributed: false,
    label: 'Universal Affirmative (A)',
  },
  E: {
    quantity: 'universal',
    quality: 'negative',
    subjectDistributed: true,
    predicateDistributed: true,
    label: 'Universal Negative (E)',
  },
  I: {
    quantity: 'particular',
    quality: 'affirmative',
    subjectDistributed: false,
    predicateDistributed: false,
    label: 'Particular Affirmative (I)',
  },
  O: {
    quantity: 'particular',
    quality: 'negative',
    subjectDistributed: false,
    predicateDistributed: true,
    label: 'Particular Negative (O)',
  },
};

export const MEDIEVAL_MOOD_NAMES: Record<string, string> = {
  // 1st Figure
  'AAA-1': 'Barbara',
  'EAE-1': 'Celarent',
  'AII-1': 'Darii',
  'EIO-1': 'Ferio',
  // 2nd Figure
  'EAE-2': 'Cesare',
  'AEE-2': 'Camestres',
  'EIO-2': 'Festino',
  'AOO-2': 'Baroco',
  // 3rd Figure
  'AAI-3': 'Darapti',
  'IAI-3': 'Disamis',
  'AII-3': 'Datisi',
  'EAO-3': 'Felapton',
  'OAO-3': 'Bocardo',
  'EIO-3': 'Ferison',
  // 4th Figure
  'AAI-4': 'Bramantip',
  'AEE-4': 'Camenes',
  'IAI-4': 'Dimaris',
  'EAO-4': 'Fesapo',
  'EIO-4': 'Fresison',
};

export function getPropTypeFromQuantityQuality(quantity: Quantity, quality: Quality): PropType {
  if (quantity === 'universal' && quality === 'affirmative') return 'A';
  if (quantity === 'universal' && quality === 'negative') return 'E';
  if (quantity === 'particular' && quality === 'affirmative') return 'I';
  return 'O';
}

export function formatPropositionText(type: PropType, subject: string, predicate: string): string {
  switch (type) {
    case 'A':
      return `All ${subject} are ${predicate}.`;
    case 'E':
      return `No ${subject} are ${predicate}.`;
    case 'I':
      return `Some ${subject} are ${predicate}.`;
    case 'O':
      return `Some ${subject} are not ${predicate}.`;
  }
}

export function buildProposition(
  type: PropType,
  subject: string,
  predicate: string,
  subjectRole: TermRole,
  predicateRole: TermRole
): Proposition {
  const meta = PROP_META[type];
  return {
    type,
    quantity: meta.quantity,
    quality: meta.quality,
    subject,
    predicate,
    subjectRole,
    predicateRole,
    subjectDistributed: meta.subjectDistributed,
    predicateDistributed: meta.predicateDistributed,
    text: formatPropositionText(type, subject, predicate),
  };
}

/**
 * Given the Figure (1, 2, 3, or 4), returns the subject/predicate roles
 * for the Major Premise (Premise 1) and Minor Premise (Premise 2).
 *
 * Classical Figure definitions:
 * - Figure 1: Major = M - P, Minor = S - M
 * - Figure 2: Major = P - M, Minor = S - M
 * - Figure 3: Major = M - P, Minor = M - S
 * - Figure 4: Major = P - M, Minor = M - S
 */
export function getFigureRoles(figure: Figure): {
  majorSubject: TermRole;
  majorPredicate: TermRole;
  minorSubject: TermRole;
  minorPredicate: TermRole;
} {
  switch (figure) {
    case 1:
      return {
        majorSubject: 'middle',
        majorPredicate: 'major',
        minorSubject: 'minor',
        minorPredicate: 'middle',
      };
    case 2:
      return {
        majorSubject: 'major',
        majorPredicate: 'middle',
        minorSubject: 'minor',
        minorPredicate: 'middle',
      };
    case 3:
      return {
        majorSubject: 'middle',
        majorPredicate: 'major',
        minorSubject: 'middle',
        minorPredicate: 'minor',
      };
    case 4:
      return {
        majorSubject: 'major',
        majorPredicate: 'middle',
        minorSubject: 'middle',
        minorPredicate: 'minor',
      };
  }
}

/**
 * Evaluates two premises according to the user's 4-step method.
 */
export function evaluatePremises(
  majorPremise: Proposition,
  minorPremise: Proposition,
  figure: Figure,
  terms: { major: string; minor: string; middle: string }
): {
  validity: ValidityCheck;
  conclusion: Proposition | null;
  medievalName: string | null;
} {
  const negativeCount =
    (majorPremise.quality === 'negative' ? 1 : 0) +
    (minorPremise.quality === 'negative' ? 1 : 0);
  const particularCount =
    (majorPremise.quantity === 'particular' ? 1 : 0) +
    (minorPremise.quantity === 'particular' ? 1 : 0);

  const atMostOneNegative = negativeCount <= 1;
  const atMostOneParticular = particularCount <= 1;

  // Check if Middle term is distributed in Major or Minor premise
  const middleDistInMajor =
    majorPremise.subjectRole === 'middle'
      ? majorPremise.subjectDistributed
      : majorPremise.predicateDistributed;
  const middleDistInMinor =
    minorPremise.subjectRole === 'middle'
      ? minorPremise.subjectDistributed
      : minorPremise.predicateDistributed;
  const middleDistributed = middleDistInMajor || middleDistInMinor;

  // Check distribution of Major term in Major premise and Minor term in Minor premise
  const majorTermDistInPremise =
    majorPremise.subjectRole === 'major'
      ? majorPremise.subjectDistributed
      : majorPremise.predicateDistributed;
  const minorTermDistInPremise =
    minorPremise.subjectRole === 'minor'
      ? minorPremise.subjectDistributed
      : minorPremise.predicateDistributed;

  // Step 4 determines quality: negative if there is a negative premise, otherwise affirmative.
  // A negative conclusion distributes its predicate (the Major term).
  // Step 3 determines quantity from the Minor term's distribution, so Illicit Minor is never committed.
  // Therefore, an extreme term is illicitly distributed iff a negative premise forces a negative conclusion
  // while the Major term was undistributed in the Major premise (Illicit Major).
  const hasNegativePremise = negativeCount >= 1;
  const noIllicitExtreme = !(hasNegativePremise && !majorTermDistInPremise);

  const failedConditions: ValidityCheck['failedConditions'] = [];
  if (!atMostOneNegative) failedConditions.push('atMostOneNegative');
  if (!atMostOneParticular) failedConditions.push('atMostOneParticular');
  if (!middleDistributed) failedConditions.push('middleDistributed');
  if (!noIllicitExtreme) failedConditions.push('noIllicitExtreme');

  const isValid = failedConditions.length === 0;

  let conclusion: Proposition | null = null;
  let medievalName: string | null = null;

  if (isValid) {
    // Step 3: Quantity of the conclusion follows the distribution of the Minor term
    const conclusionQuantity: Quantity = minorTermDistInPremise ? 'universal' : 'particular';
    // Step 4: Quality of the conclusion is negative if there is 1 negative premise, else affirmative
    const conclusionQuality: Quality = negativeCount === 1 ? 'negative' : 'affirmative';
    const conclusionType = getPropTypeFromQuantityQuality(conclusionQuantity, conclusionQuality);

    conclusion = buildProposition(
      conclusionType,
      terms.minor,
      terms.major,
      'minor',
      'major'
    );

    const moodKey = `${majorPremise.type}${minorPremise.type}${conclusionType}-${figure}`;
    medievalName = MEDIEVAL_MOOD_NAMES[moodKey] ?? null;
  }

  return {
    validity: {
      atMostOneNegative,
      atMostOneParticular,
      middleDistributed,
      noIllicitExtreme,
      isValid,
      failedConditions,
    },
    conclusion,
    medievalName,
  };
}

export interface ConditionDetail {
  id: 'atMostOneNegative' | 'atMostOneParticular' | 'middleDistributed' | 'noIllicitExtreme';
  number: 1 | 2 | 3 | 4;
  title: string;
  ruleShortcut: string;
  passed: boolean;
  explanation: string;
}

/**
 * Returns detailed diagnostics and educational explanations for each of the 4 conditions.
 * Highlights the shortcut for Condition 4 (No Illicit Major):
 * - Illicit Minor is impossible because Step 3 derives quantity from the minor term.
 * - Major term undistributed + negative premise => Illicit Major (fails Condition 4).
 */
export function getConditionDetails(
  problem: Pick<SyllogismProblem, 'majorPremise' | 'minorPremise' | 'terms' | 'validity'>
): ConditionDetail[] {
  const { majorPremise, minorPremise, terms, validity } = problem;

  const negativeCount =
    (majorPremise.quality === 'negative' ? 1 : 0) +
    (minorPremise.quality === 'negative' ? 1 : 0);
  const particularCount =
    (majorPremise.quantity === 'particular' ? 1 : 0) +
    (minorPremise.quantity === 'particular' ? 1 : 0);

  const middleDistInMajor =
    majorPremise.subjectRole === 'middle'
      ? majorPremise.subjectDistributed
      : majorPremise.predicateDistributed;
  const middleDistInMinor =
    minorPremise.subjectRole === 'middle'
      ? minorPremise.subjectDistributed
      : minorPremise.predicateDistributed;

  const hasNegativePremise = negativeCount >= 1;

  return [
    {
      id: 'atMostOneNegative',
      number: 1,
      title: 'At most one negative premise',
      ruleShortcut: 'At least one premise must be affirmative (no Exclusive Premises).',
      passed: validity.atMostOneNegative,
      explanation: validity.atMostOneNegative
        ? negativeCount === 0
          ? 'Both premises are affirmative.'
          : 'There is only 1 negative premise.'
        : 'Both premises are negative (fallacy of Exclusive Premises). No valid conclusion can be drawn.',
    },
    {
      id: 'atMostOneParticular',
      number: 2,
      title: 'At most one particular premise',
      ruleShortcut: 'At least one premise must be universal (no Particular Premises fallacy).',
      passed: validity.atMostOneParticular,
      explanation: validity.atMostOneParticular
        ? particularCount === 0
          ? 'Both premises are universal.'
          : 'There is only 1 particular premise.'
        : 'Both premises are particular (fallacy of Particular Premises). No valid conclusion can be drawn.',
    },
    {
      id: 'middleDistributed',
      number: 3,
      title: 'Middle term distributed at least once',
      ruleShortcut: 'The middle term must be distributed in at least one premise (no Undistributed Middle).',
      passed: validity.middleDistributed,
      explanation: validity.middleDistributed
        ? `The middle term ("${terms.middle}") is distributed in ${
            middleDistInMajor && middleDistInMinor
              ? 'both premises.'
              : middleDistInMajor
              ? 'the major premise (Premise 1).'
              : 'the minor premise (Premise 2).'
          }`
        : `The middle term ("${terms.middle}") is undistributed in both premises (fallacy of Undistributed Middle).`,
    },
    {
      id: 'noIllicitExtreme',
      number: 4,
      title: 'No Illicit Major (Shortcut Rule)',
      ruleShortcut:
        'Undistributed Major term + Negative premise = Invalid. Otherwise passes! (Illicit Minor is impossible because Step 3 derives conclusion quantity from the minor term.)',
      passed: validity.noIllicitExtreme,
      explanation: validity.noIllicitExtreme
        ? !hasNegativePremise
          ? 'Both premises are affirmative, so the conclusion will be affirmative (where the Major predicate is undistributed). Illicit Major is impossible!'
          : `The Major term ("${terms.major}") is distributed in Premise 1, so it can legitimately be distributed in the negative conclusion.`
        : `The Major term ("${terms.major}") is undistributed in Premise 1, but there is a negative premise. A negative premise forces a negative conclusion, which would illicitly distribute the Major term (Illicit Major fallacy).`,
    },
  ];
}

/**
 * Returns human-readable explanations of all failed conditions for a spurious syllogism.
 */
export function getFailedConditionExplanations(
  problem: Pick<SyllogismProblem, 'majorPremise' | 'minorPremise' | 'terms' | 'validity'>
): string[] {
  const details = getConditionDetails(problem);
  return details.filter((d) => !d.passed).map((d) => d.explanation);
}

/**
 * Given a Figure (1-4), if we swap which premise is treated as Major and which as Minor:
 * - In Fig 1 (M-P, S-M), swapping gives Major' = S-M (i.e. P'-M) and Minor' = M-P (i.e. M-S'), which is Figure 4!
 * - In Fig 2 (P-M, S-M), swapping gives Major' = P'-M and Minor' = S'-M, which is still Figure 2!
 * - In Fig 3 (M-P, M-S), swapping gives Major' = M-P' and Minor' = M-S', which is still Figure 3!
 * - In Fig 4 (P-M, M-S), swapping gives Major' = M-P' and Minor' = S'-M, which is Figure 1!
 */
export function getSwitchedFigure(figure: Figure): Figure {
  if (figure === 1) return 4;
  if (figure === 4) return 1;
  return figure;
}

export function createSyllogismProblem(
  majorType: PropType,
  minorType: PropType,
  figure: Figure,
  termTriple?: TermTriple
): SyllogismProblem {
  const chosenTerms =
    termTriple ?? TERM_BANK[Math.floor(Math.random() * TERM_BANK.length)];

  const roles = getFigureRoles(figure);
  const termMap: Record<TermRole, string> = {
    major: chosenTerms.major,
    minor: chosenTerms.minor,
    middle: chosenTerms.middle,
  };

  const majorPremise = buildProposition(
    majorType,
    termMap[roles.majorSubject],
    termMap[roles.majorPredicate],
    roles.majorSubject,
    roles.majorPredicate
  );

  const minorPremise = buildProposition(
    minorType,
    termMap[roles.minorSubject],
    termMap[roles.minorPredicate],
    roles.minorSubject,
    roles.minorPredicate
  );

  const { validity, conclusion, medievalName } = evaluatePremises(
    majorPremise,
    minorPremise,
    figure,
    chosenTerms
  );

  // Also check if switching the major and minor terms yields a valid conclusion
  const switchedFigure = getSwitchedFigure(figure);
  const switchedRoles = getFigureRoles(switchedFigure);
  const switchedTerms = {
    major: chosenTerms.minor,
    minor: chosenTerms.major,
    middle: chosenTerms.middle,
  };
  const switchedMajorPremise = buildProposition(
    minorType,
    switchedTerms[switchedRoles.majorSubject],
    switchedTerms[switchedRoles.majorPredicate],
    switchedRoles.majorSubject,
    switchedRoles.majorPredicate
  );
  const switchedMinorPremise = buildProposition(
    majorType,
    switchedTerms[switchedRoles.minorSubject],
    switchedTerms[switchedRoles.minorPredicate],
    switchedRoles.minorSubject,
    switchedRoles.minorPredicate
  );

  const switchedEval = evaluatePremises(
    switchedMajorPremise,
    switchedMinorPremise,
    switchedFigure,
    switchedTerms
  );

  return {
    id: `${majorType}${minorType}-${figure}-${Math.random().toString(36).slice(2, 8)}`,
    figure,
    majorPremise,
    minorPremise,
    terms: chosenTerms,
    validity,
    conclusion,
    medievalName,
    switchingTermsStillValid: switchedEval.validity.isValid,
    switchedConclusion: switchedEval.conclusion,
    switchedMedievalName: switchedEval.medievalName,
  };
}

const ALL_PROP_TYPES: PropType[] = ['A', 'E', 'I', 'O'];
const ALL_FIGURES: Figure[] = [1, 2, 3, 4];

export interface MoodFigureSpec {
  majorType: PropType;
  minorType: PropType;
  figure: Figure;
}

/**
 * Precomputes all 64 (mood1, mood2, figure) specifications partitioned into
 * the 19 valid moods and the 45 invalid traps by failure type.
 */
export function getAll64Specs(): {
  validSpecs: MoodFigureSpec[];
  invalidByFailure: Record<
    'atMostOneNegative' | 'atMostOneParticular' | 'middleDistributed' | 'noIllicitExtreme',
    MoodFigureSpec[]
  >;
} {
  const validSpecs: MoodFigureSpec[] = [];
  const invalidByFailure: Record<
    'atMostOneNegative' | 'atMostOneParticular' | 'middleDistributed' | 'noIllicitExtreme',
    MoodFigureSpec[]
  > = {
    atMostOneNegative: [],
    atMostOneParticular: [],
    middleDistributed: [],
    noIllicitExtreme: [],
  };

  for (const majorType of ALL_PROP_TYPES) {
    for (const minorType of ALL_PROP_TYPES) {
      for (const figure of ALL_FIGURES) {
        const problem = createSyllogismProblem(majorType, minorType, figure, TERM_BANK[0]);
        const spec = { majorType, minorType, figure };
        if (problem.validity.isValid) {
          validSpecs.push(spec);
        } else {
          for (const reason of problem.validity.failedConditions) {
            invalidByFailure[reason].push(spec);
          }
        }
      }
    }
  }

  return { validSpecs, invalidByFailure };
}

const CACHED_SPECS = getAll64Specs();

/**
 * Generates a balanced random syllogism problem:
 * - ~55% valid syllogisms (sampled uniformly from all 19 valid Aristotelian moods)
 * - ~45% invalid "traps" (sampled evenly across the 4 failure conditions in Step 2,
 *   with emphasis on single-failure traps like Undistributed Middle and Illicit Major)
 */
export function generateRandomProblem(
  previousCategory?: string,
  filter?: 'all' | 'valid-only' | 'traps-only'
): SyllogismProblem {
  const candidateTerms = TERM_BANK.filter((t) => t.category !== previousCategory);
  const termTriple =
    candidateTerms[Math.floor(Math.random() * candidateTerms.length)] ?? TERM_BANK[0];

  const shouldGenerateValid =
    filter === 'valid-only'
      ? true
      : filter === 'traps-only'
      ? false
      : Math.random() < 0.55;

  if (shouldGenerateValid) {
    const spec =
      CACHED_SPECS.validSpecs[Math.floor(Math.random() * CACHED_SPECS.validSpecs.length)];
    return createSyllogismProblem(spec.majorType, spec.minorType, spec.figure, termTriple);
  } else {
    const failureBuckets: ('atMostOneNegative' | 'atMostOneParticular' | 'middleDistributed' | 'noIllicitExtreme')[] = [
      'middleDistributed',
      'noIllicitExtreme',
      'middleDistributed',
      'noIllicitExtreme',
      'atMostOneNegative',
      'atMostOneParticular',
    ];
    const chosenBucket =
      failureBuckets[Math.floor(Math.random() * failureBuckets.length)];
    const pool = CACHED_SPECS.invalidByFailure[chosenBucket];
    const spec = pool[Math.floor(Math.random() * pool.length)];
    return createSyllogismProblem(spec.majorType, spec.minorType, spec.figure, termTriple);
  }
}
