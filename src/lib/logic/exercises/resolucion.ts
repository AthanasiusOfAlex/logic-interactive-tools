/**
 * Exercise generation for the resolution of syllogisms: two premises, to be
 * taken to their conclusion or found to have none.
 *
 * An exercise is one of the sixty-four pairs of premises, set with concrete
 * terms: the nouns of a triple of the bank, in whichever roles make both
 * premises true (and the conclusion, where there is one). The case key of an
 * exercise is the id of its pair (`AE-1`).
 */

import {
	CONDITIONS,
	PAIRS,
	premisesOf,
	resolve,
	type ConditionId,
	type PremisePair,
	type Resolution
} from '../resolution';
import type { Categorical } from '../syllogism';
import { CASTS, recast, suitsEach, type TermTriple } from '../triples';
import { pick, pickWeighted, type Rng } from './random';

export type ResolutionKind = 'guiada' | 'resolver';

/** The key under which the stats of a pair are kept. */
export function caseKeyOf(pair: PremisePair): string {
	return pair.id;
}

export const CASE_KEYS: readonly string[] = PAIRS.map(caseKeyOf);

// ----- the groups the pairs are drawn from ----------------------------------------------

/**
 * A pair either concludes or is counted under the first condition it breaks,
 * in the order of the notes: two negatives, two particulars, the middle
 * never universal, the major amplified.
 */
export type PairGroup = 'concludes' | ConditionId;

const RESOLUTIONS: ReadonlyMap<string, Resolution> = new Map(
	PAIRS.map((pair) => {
		const { major, minor } = premisesOf(pair);
		return [pair.id, resolve(major, minor)];
	})
);

function resolutionOf(pair: PremisePair): Resolution {
	const found = RESOLUTIONS.get(pair.id);
	if (found === undefined) throw new Error(`Unknown pair of premises ${pair.id}`);
	return found;
}

export function groupOf(pair: PremisePair): PairGroup {
	return resolutionOf(pair).failed[0] ?? 'concludes';
}

export function pairsOf(group: PairGroup): PremisePair[] {
	return PAIRS.filter((pair) => groupOf(pair) === group);
}

/** How often an exercise has a conclusion. */
export const CONCLUDING_SHARE = 0.55;

/**
 * How often each fault is met among the pairs that do not conclude. Two
 * negatives and two particulars are seen at a glance; the middle and the
 * major take thought, and come up twice as often.
 */
export const FAULT_WEIGHTS: Readonly<Record<ConditionId, number>> = {
	negatives: 1,
	particulars: 1,
	middle: 2,
	extremes: 2
};

/**
 * The pairs where the algorithm is most easily misread weigh double within
 * their group: the major amplified under a universal affirmative major
 * (AE-1, AO-1, AE-3, AO-3), and the conclusions that are particular because
 * the minor term is the predicate of a universal affirmative (Darapti,
 * Felapton, Bamalip, Fesapo).
 */
export function emphasisOf(pair: PremisePair): number {
	const resolution = resolutionOf(pair);
	if (resolution.conclusion !== null) {
		const { particulars } = resolution.conditions;
		return resolution.quantity.disguised && particulars.count === 0 ? 2 : 1;
	}
	return groupOf(pair) === 'extremes' &&
		resolution.conditions.extremes.trap === 'predicate-of-universal'
		? 2
		: 1;
}

// ----- the terms ------------------------------------------------------------------------

/** The nouns of a triple of the bank, cast in the roles of an exercise. */
export interface Setting {
	/** The triple as the exercise uses it: its S, M and P are those of the premises. */
	triple: TermTriple;
	/** The id of the triple of the bank it was cast from. */
	source: string;
}

/** The propositions that must be true of the terms of an exercise. */
function statedBy(pair: PremisePair): Categorical[] {
	const { major, minor, conclusion } = resolutionOf(pair);
	return conclusion === null ? [major, minor] : [major, minor, conclusion];
}

/** Every casting of every triple of a bank with which a pair can be proposed. */
export function settingsFor(pair: PremisePair, bank: readonly TermTriple[]): Setting[] {
	const stated = statedBy(pair);
	return bank.flatMap((source) =>
		CASTS.map((cast) => recast(source, cast))
			.filter((triple) => suitsEach(stated, triple))
			.map((triple) => ({ triple, source: source.id }))
	);
}

/** A setting for the pair, from another triple than the one just used when there is a choice. */
export function drawSetting(
	pair: PremisePair,
	bank: readonly TermTriple[],
	rng: Rng,
	previous?: string
): Setting {
	const settings = settingsFor(pair, bank);
	if (settings.length === 0) throw new Error(`No triple of the bank suits ${pair.id}`);
	const fresh = settings.filter((setting) => setting.source !== previous);
	return pick(fresh.length > 0 ? fresh : settings, rng);
}

// ----- the exercise ---------------------------------------------------------------------

export interface ResolutionExercise {
	pair: PremisePair;
	/** The premises written with S, M and P, and all that the algorithm finds in them. */
	resolution: Resolution;
	/** The concrete terms that stand for S, M and P. */
	triple: TermTriple;
	/** The id of the triple of the bank the terms come from. */
	source: string;
}

export function exerciseFor(pair: PremisePair, setting: Setting): ResolutionExercise {
	return { pair, resolution: resolutionOf(pair), triple: setting.triple, source: setting.source };
}

export interface GenerateResolutionOptions {
	rng: Rng;
	bank: readonly TermTriple[];
	/** Relative weight of each case key; missing keys count as 1. */
	weights?: Readonly<Record<string, number>>;
	/** The previous exercise, so the next one differs from it in pair and in terms. */
	previous?: { pair?: string; source?: string };
}

export function generateResolution(options: GenerateResolutionOptions): ResolutionExercise {
	const { rng, bank, weights = {}, previous } = options;
	const group: PairGroup =
		rng() < CONCLUDING_SHARE
			? 'concludes'
			: pickWeighted(CONDITIONS, (fault) => FAULT_WEIGHTS[fault], rng);
	const pairs = pairsOf(group).filter((pair) => pair.id !== previous?.pair);
	const pair = pickWeighted(
		pairs,
		(candidate) => (weights[caseKeyOf(candidate)] ?? 1) * emphasisOf(candidate),
		rng
	);
	return exerciseFor(pair, drawSetting(pair, bank, rng, previous?.source));
}
