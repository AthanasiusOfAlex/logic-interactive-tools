/**
 * Indirect reduction, ad absurdum (course notes 4.5 §5):
 *
 *  1. suppose the conclusion false: take its contradictory;
 *  2. join it with one of the premises, granted as true, in a syllogism of
 *     the first figure;
 *  3. its conclusion is the contradictory of the other premise, which had
 *     been granted too: absurd.
 *
 * The roles are found, not written out: both premises are tried as the one to
 * refute, and the supposition is tried as major and as minor.
 */

import type { Premise } from './reduction';
import {
	contradictoryOf,
	perfectOf,
	sameProposition,
	sharedTerm,
	type Categorical,
	type Mood,
	type Syllogism,
	type TermId
} from './syllogism';

export interface Absurdum {
	original: Syllogism;
	/** The contradictory of the original conclusion. */
	supposition: Categorical;
	/** The original premise that the new syllogism contradicts. */
	refuted: Premise;
	/** The original premise that is kept as true. */
	kept: Premise;
	/** The place the supposition takes in the new syllogism. */
	suppositionAs: Premise;
	/** The perfect mood of the new syllogism: Barbara, for Baroco and Bocardo. */
	mood: Mood;
	/** The new syllogism; its conclusion is the contradictory of the refuted premise. */
	syllogism: Syllogism;
	/** Its middle term: the term that the refuted premise lacks. */
	middle: TermId;
}

const other = (premise: Premise): Premise => (premise === 'major' ? 'minor' : 'major');

/**
 * The reduction ad absurdum of a syllogism, or null when no arrangement ends
 * in the contradictory of a premise.
 */
export function absurdumOf(original: Syllogism): Absurdum | null {
	const supposition = contradictoryOf(original.conclusion);
	const premises: readonly Premise[] = ['major', 'minor'];

	for (const refuted of premises) {
		const kept = other(refuted);
		const target = contradictoryOf(original[refuted]);
		for (const suppositionAs of premises) {
			const major = suppositionAs === 'major' ? supposition : original[kept];
			const minor = suppositionAs === 'minor' ? supposition : original[kept];
			const perfect = perfectOf(major, minor);
			const middle = sharedTerm(major, minor);
			if (perfect === null || middle === null) continue;
			if (!sameProposition(perfect.conclusion, target)) continue;
			return {
				original,
				supposition,
				refuted,
				kept,
				suppositionAs,
				mood: perfect.mood,
				syllogism: { major, minor, conclusion: perfect.conclusion },
				middle
			};
		}
	}
	return null;
}
